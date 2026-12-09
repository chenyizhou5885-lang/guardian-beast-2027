#!/usr/bin/env bash
# 给已部署的站点加上 https 域名访问（在 Mac 的项目文件夹里运行）
#   bash scripts/enable-https.sh 你的域名
# 需要：域名已解析到服务器公网 IP、服务器 80/443 已在防火墙放行、你已能在服务器上 ssh 免密登录
# 做三件事：1) 应用退到 127.0.0.1:8080  2) nginx 反向代理 + 跳转  3) certbot 申请免费证书
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "用法：bash scripts/enable-https.sh 你的域名（例如 beast.example.com）" >&2
  exit 1
fi

DOMAIN="$1"
TARGET="${TARGET:-root@47.76.108.105}"
KEY="$HOME/.ssh/guardian2027"
APP_DIR="/opt/guardian-beast"
SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)
[ -f "$KEY" ] && SSH_OPTS+=(-i "$KEY")
SSH="ssh ${SSH_OPTS[*]}"
REMOTE="root@${TARGET#*@}"

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

log "1/5 检查域名是否已解析到本机"
SERVER_IP="$($SSH "$REMOTE" "curl -s ifconfig.me || true")"
RESOLVED="$(dig +short "$DOMAIN" A | tail -1)"
echo "服务器 IP: ${SERVER_IP:-未知}   域名解析: ${RESOLVED:-未解析}"
if [ -n "$SERVER_IP" ] && [ -n "$RESOLVED" ] && [ "$SERVER_IP" != "$RESOLVED" ]; then
  echo "域名解析与服务器 IP 不一致，先改 DNS 再重跑本脚本。" >&2
  exit 1
fi

log "2/5 应用先退到 127.0.0.1:8080 + 公网地址改成 https 域名（必须先做，否则 nginx 抢不到 80 端口）"
$SSH "$REMOTE" "test -f $APP_DIR/.env && \
  sed -i -E 's#^PORT=.*#PORT=8080#; s#^PUBLIC_URL=.*#PUBLIC_URL=https://$DOMAIN#' $APP_DIR/.env && \
  sed -i -E 's#^PUBLIC_URL=.*#PUBLIC_URL=https://$DOMAIN#' $APP_DIR/.env && \
  systemctl restart guardian-beast && sleep 2 && curl -fsS http://127.0.0.1:8080/api/health"

log "3/5 安装 nginx 与 certbot"
$SSH "$REMOTE" "apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nginx certbot python3-certbot-nginx >/dev/null && nginx -v"

log "4/5 配置 nginx 反向代理"
$SSH "$REMOTE" "cat > /etc/nginx/sites-available/guardian-beast <<'NGINX'
server {
  listen 80;
  server_name $DOMAIN;
  client_max_body_size 8m;
  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 120s;
  }
}
NGINX
ln -sf /etc/nginx/sites-available/guardian-beast /etc/nginx/sites-enabled/guardian-beast
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx"

log "5/5 申请并启用免费证书（Let's Encrypt）"
$SSH "$REMOTE" "certbot --nginx -d $DOMAIN --agree-tos --register-unsafely-without-email --redirect -n --keep-until-expiring >/dev/null && nginx -t && systemctl reload nginx"

echo
echo "完成。访问地址：https://$DOMAIN"
curl -fsS --max-time 15 "https://$DOMAIN/api/health" && echo
echo "支付宝回跳与异步通知地址已随 PUBLIC_URL 自动改为：https://$DOMAIN/api/pay/return 与 https://$DOMAIN/api/notify"
