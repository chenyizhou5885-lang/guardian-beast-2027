#!/usr/bin/env bash
# 一条命令完成部署：在 Mac 的项目文件夹里运行
#   bash scripts/deploy.sh root@服务器公网IP test     测试模式上线（不会扣款，页面上有「测试环境」标识）
#   bash scripts/deploy.sh root@服务器公网IP sandbox  支付宝沙箱收款（真实接口、假钱，用来验证付款链路）
#   bash scripts/deploy.sh root@服务器公网IP real     真实收款上线（使用项目根目录 .env 里填好的密钥）
# 可选：在命令末尾追加域名，例如  bash scripts/deploy.sh root@1.2.3.4 test guanian.example.top
set -euo pipefail

if [ "$#" -lt 2 ] || [ "$#" -gt 3 ]; then
  echo "用法：bash scripts/deploy.sh root@服务器IP test|real [域名]" >&2
  exit 1
fi

TARGET="$1"
MODE="$2"
DOMAIN="${3:-}"
KEY="$HOME/.ssh/guardian2027"
APP_DIR="/opt/guardian-beast"
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)
[ -f "$KEY" ] && SSH_OPTS+=(-i "$KEY")
SSH="ssh ${SSH_OPTS[*]}"
REMOTE="root@${TARGET#*@}"

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

if [ "$MODE" != "test" ] && [ "$MODE" != "sandbox" ] && [ "$MODE" != "real" ]; then
  echo "第二个参数只能是 test、sandbox 或 real" >&2
  exit 1
fi

if [ -n "$DOMAIN" ]; then
  PUBLIC_URL="https://$DOMAIN"
else
  PUBLIC_URL="http://${TARGET#*@}"
fi

if [ "$MODE" = "sandbox" ] && [ ! -f "$REPO_DIR/server/.alipay-sandbox.json" ]; then
  echo "沙箱模式需要 server/.alipay-sandbox.json（用支付宝 AI 付 Skill 的 sandbox ensure 生成）" >&2
  exit 1
fi

if [ "$MODE" = "real" ]; then
  for name in ALIPAY_APP_ID ALIPAY_PRIVATE_KEY ALIPAY_PUBLIC_KEY SMTP_URL; do
    if ! grep -qE "^$name=.+" "$REPO_DIR/.env" 2>/dev/null; then
      echo "真实收款模式需要先在项目根目录的 .env 里填写 $name" >&2
      exit 1
    fi
  done
  if [[ "$PUBLIC_URL" != https://* ]]; then
    echo "真实收款模式必须提供域名（第三个参数），支付宝要求使用 https 地址" >&2
    exit 1
  fi
fi

log "1/4 检查能否登录服务器"
$SSH "$REMOTE" 'echo 登录成功'

log "2/4 上传代码（不含密钥与依赖包）"
rsync -az --delete \
  --exclude '.git' --exclude 'node_modules' --exclude 'dist' --exclude '.env' \
  --exclude '/data' --exclude '*.sqlite*' --exclude 'frontend/_backup' --exclude 'frontend/qa' \
  -e "ssh ${SSH_OPTS[*]}" "$REPO_DIR/" "$REMOTE:$APP_DIR/"
rsync -az -e "ssh ${SSH_OPTS[*]}" "$REPO_DIR/scripts/server-setup.sh" "$REMOTE:$APP_DIR/scripts/server-setup.sh"

log "3/4 写入服务器配置（$MODE 模式）"
if [ "$MODE" = "test" ]; then
  $SSH "$REMOTE" "cat > $APP_DIR/.env && chmod 600 $APP_DIR/.env" <<EOF
NODE_ENV=test
PORT=80
PUBLIC_URL=$PUBLIC_URL
DATA_DIR=$APP_DIR/data
PAYMENT_PROVIDER=mock
ALLOW_MOCK_PAYMENT=true
ALIPAY_SANDBOX=false
EMAIL_FROM=守护神兽 2027 <no-reply@localhost>
EOF
elif [ "$MODE" = "sandbox" ]; then
  $SSH "$REMOTE" "cat > $APP_DIR/.env && chmod 600 $APP_DIR/.env && chmod 600 $APP_DIR/server/.alipay-sandbox.json && chown guardian:guardian $APP_DIR/server/.alipay-sandbox.json" <<EOF
NODE_ENV=test
PORT=80
PUBLIC_URL=$PUBLIC_URL
DATA_DIR=$APP_DIR/data
PAYMENT_PROVIDER=pagepay
ALIPAY_SANDBOX=true
ALIPAY_SANDBOX_FILE=$APP_DIR/server/.alipay-sandbox.json
EMAIL_FROM=守护神兽 2027 <no-reply@localhost>
EOF
else
  # 真实模式：沿用本地 .env 的密钥，只把地址与数据目录改成服务器的
  rsync -az -e "ssh ${SSH_OPTS[*]}" "$REPO_DIR/.env" "$REMOTE:$APP_DIR/.env"
  $SSH "$REMOTE" "chmod 600 $APP_DIR/.env && sed -i -E 's#^PUBLIC_URL=.*#PUBLIC_URL=$PUBLIC_URL#; s#^DATA_DIR=.*#DATA_DIR=$APP_DIR/data#; s#^NODE_ENV=.*#NODE_ENV=production#; /^NODE_ENV=/!a NODE_ENV=production' $APP_DIR/.env"
fi

log "4/4 在服务器上安装环境、构建并启动"
$SSH "$REMOTE" "bash $APP_DIR/scripts/server-setup.sh"

log "完成"
echo "访问地址：$PUBLIC_URL"
echo "健康检查："
curl -fsS --max-time 10 "$PUBLIC_URL/api/health" || echo "（公网暂时访问不到：请在阿里云控制台的防火墙/安全组里放行 8787 端口）"
echo
