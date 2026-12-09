#!/usr/bin/env bash
# 在服务器上执行：准备运行环境 → 构建前后端 → 注册为开机自启的系统服务。
# 由 scripts/deploy.sh 自动调用，不需要手动运行。
#
# 可用环境变量：
#   APP_DIR       安装目录，默认 /opt/guardian-beast
#   NO_SERVICE    true 时只构建并试启动，不注册系统服务（用于没有 root 权限的预演）
#   NOHUP_PORT    配合 NO_SERVICE=true 时试启动使用的端口，默认 8799
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/guardian-beast}"
NO_SERVICE="${NO_SERVICE:-false}"
NOHUP_PORT="${NOHUP_PORT:-8799}"
NODE_MAJOR_REQUIRED=22
NPM_REGISTRY="https://registry.npmmirror.com"
SERVICE_NAME="guardian-beast"

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

if [ "$(id -u)" -eq 0 ]; then
  NODE_PREFIX="/usr/local"
else
  NODE_PREFIX="$HOME/.local/node"
  NO_SERVICE="true"
  log "当前不是 root：改为只构建并试启动"
fi
export PATH="$NODE_PREFIX/bin:$HOME/.local/node/bin:$PATH"

# ---------- 1. Node.js 22 ----------
node_major() { node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || true; }

install_node() {
  log "安装 Node.js 22"
  local arch tarball url
  case "$(uname -m)" in
    x86_64) arch="x64" ;;
    aarch64 | arm64) arch="arm64" ;;
    *) echo "不支持的 CPU 架构：$(uname -m)" >&2; exit 1 ;;
  esac
  local sums
  sums="$(curl -fsSL --max-time 60 https://npmmirror.com/mirrors/node/latest-v22.x/SHASUMS256.txt 2>/dev/null \
    || curl -fsSL --max-time 60 https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt)" || {
    echo "下载 Node.js 版本列表失败，请检查服务器是否能访问外网" >&2; exit 1; }
  tarball="$(printf '%s\n' "$sums" | grep -oE "node-v22\.[0-9]+\.[0-9]+-linux-$arch\.tar\.xz" | head -1)"
  [ -n "$tarball" ] || { echo "没有找到适配 $arch 的 Node.js 22 安装包" >&2; exit 1; }
  url="https://npmmirror.com/mirrors/node/latest-v22.x/$tarball"
  mkdir -p "$NODE_PREFIX"
  curl -fL --retry 3 --max-time 600 --connect-timeout 20 "$url" -o "/tmp/$tarball" \
    || curl -fL --retry 3 --max-time 600 --connect-timeout 20 "https://nodejs.org/dist/latest-v22.x/$tarball" -o "/tmp/$tarball"
  tar -xJf "/tmp/$tarball" -C "$NODE_PREFIX" --strip-components=1
  rm -f "/tmp/$tarball"
}

CURRENT_MAJOR="$(node_major || true)"
if [ -z "$CURRENT_MAJOR" ] || [ "$CURRENT_MAJOR" -lt "$NODE_MAJOR_REQUIRED" ]; then
  install_node
else
  log "已有 Node.js $(node -v)"
fi
echo "node $(node -v) / npm $(npm -v)"

# ---------- 2. 内存不足时加交换空间（构建需要） ----------
if [ "$(id -u)" -eq 0 ]; then
  mem_mb="$(awk '/MemTotal/ {printf "%d", $2/1024}' /proc/meminfo)"
  swap_mb="$(awk '/SwapTotal/ {printf "%d", $2/1024}' /proc/meminfo)"
  if [ "$mem_mb" -lt 1900 ] && [ "$swap_mb" -lt 1000 ] && [ ! -f /swapfile ]; then
    log "内存 ${mem_mb}MB，添加 2GB 交换空间"
    fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile \
      && echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
fi

# ---------- 3. 构建前端与后端 ----------
cd "$APP_DIR"
[ -f .env ] || { echo "缺少 $APP_DIR/.env" >&2; exit 1; }
APP_PORT="$(sed -n 's/^PORT=//p' .env | head -1)"
APP_PORT="${APP_PORT:-8787}"

log "安装依赖并构建前端（约 2–5 分钟）"
cd frontend
npm ci --no-audit --no-fund --registry="$NPM_REGISTRY"
STANDALONE_BUILD=true VITE_API_MODE=real npm run build

log "安装依赖并构建后端"
cd "$APP_DIR/server"
npm ci --no-audit --no-fund --registry="$NPM_REGISTRY"
npm run build

mkdir -p "$APP_DIR/data"

# ---------- 4. 注册系统服务 ----------
if [ "$NO_SERVICE" = "true" ]; then
  log "预演：临时启动在 $NOHUP_PORT 端口，检查能否正常运行"
  pkill -f "node .*server/dist/index.js" 2>/dev/null || true
  sleep 1
  PORT="$NOHUP_PORT" nohup node --env-file="$APP_DIR/.env" "$APP_DIR/server/dist/index.js" > "$APP_DIR/server/preview.log" 2>&1 &
  for _ in $(seq 1 30); do
    if curl -fsS --max-time 2 "http://127.0.0.1:$NOHUP_PORT/api/health" 2>/dev/null; then echo; exit 0; fi
    sleep 1
  done
  echo "服务没有在 30 秒内启动，日志如下：" >&2
  tail -30 "$APP_DIR/server/preview.log" >&2
  exit 1
fi

log "注册系统服务 $SERVICE_NAME"
NODE_BIN="$(command -v node)"
id guardian >/dev/null 2>&1 || useradd --system --home-dir "$APP_DIR" --shell /usr/sbin/nologin guardian
chown -R guardian:guardian "$APP_DIR/data"

cat > "/etc/systemd/system/$SERVICE_NAME.service" <<EOF
[Unit]
Description=Guardian Beast 2027 web app
After=network.target

[Service]
Type=simple
WorkingDirectory=$APP_DIR
EnvironmentFile=$APP_DIR/.env
ExecStart=$NODE_BIN $APP_DIR/server/dist/index.js
Restart=always
RestartSec=3
User=guardian
AmbientCapabilities=CAP_NET_BIND_SERVICE

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable "$SERVICE_NAME" >/dev/null 2>&1
systemctl restart "$SERVICE_NAME"

log "等待服务启动"
for _ in $(seq 1 30); do
  if curl -fsS --max-time 2 http://127.0.0.1:$APP_PORT/api/health 2>/dev/null; then echo; break; fi
  sleep 1
done
if ! curl -fsS --max-time 2 http://127.0.0.1:$APP_PORT/api/health >/dev/null 2>&1; then
  echo "服务没有正常启动，日志如下：" >&2
  journalctl -u "$SERVICE_NAME" -n 30 --no-pager >&2 || tail -30 "$APP_DIR/server/preview.log" >&2
  exit 1
fi

# 阿里云 Ubuntu 镜像默认未开启系统防火墙；如果开了，放行 8787 端口
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
  ufw allow "$APP_PORT/tcp" >/dev/null
fi

log "部署完成"
