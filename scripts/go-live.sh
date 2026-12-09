#!/usr/bin/env bash
# 一条命令切到正式收款（在服务器上以 root 运行）
#   bash /opt/guardian-beast/scripts/go-live.sh
# 它会：备份现有 .env → 让你粘贴一次应用私钥（不回显）→ 自动识别 PKCS#1/PKCS#8
#        → 写入生产配置 → 重启服务 → 打印健康状态
set -euo pipefail
APP_DIR=/opt/guardian-beast
ENVF="$APP_DIR/.env"
PUBF="$APP_DIR/alipayPublicKey.prod.txt"

[ -s "$PUBF" ] || { echo "缺少支付宝公钥文件：$PUBF"; exit 1; }

echo "== 守护神兽 2027 · 切换到正式收款 =="
echo
if [ -t 0 ]; then
  echo "请把「应用私钥」整段粘贴进来后回车。粘贴后屏幕上不显示任何字符，这是正常的。"
  printf '私钥 > '
  IFS= read -r RAW || true
  echo
else
  # 从管道/文件读取整段（可整份私钥文件直接灌进来）
  RAW=$(cat)
  echo "已从标准输入读取私钥内容（长度 ${#RAW} 字符）"
fi
RAW=${RAW:-}
[ -n "$RAW" ] || { echo "没有读到内容，已取消，配置未做任何修改。"; exit 1; }

# 去掉 PEM 头尾、空白，只留 base64 主体
KEY=$(printf '%s' "$RAW" \
  | sed -E 's/-----BEGIN[^-]*-----//g; s/-----END[^-]*-----//g' \
  | tr -d ' \t\r\n')

if ! printf '%s' "$KEY" | grep -Eq '^[A-Za-z0-9+/=]+$' || [ ${#KEY} -lt 800 ]; then
  echo "这段内容不像 RSA 私钥（长度 ${#KEY}）。已取消，配置未修改。"
  exit 1
fi

# 用 node 探测格式（只在本机做一次，不打印内容）
KT=$(KEY="$KEY" node -e '
const c = require("node:crypto");
const k = process.env.KEY;
for (const t of ["pkcs8", "pkcs1"]) {
  const head = t === "pkcs1" ? "RSA PRIVATE KEY" : "PRIVATE KEY";
  try {
    c.createPrivateKey({ key: `-----BEGIN ${head}-----\n${k}\n-----END ${head}-----\n`, format: "pem", type: t });
    process.stdout.write(t === "pkcs1" ? "PKCS1" : "PKCS8");
    process.exit(0);
  } catch {}
}
process.stdout.write("BAD");
')
[ "$KT" != "BAD" ] || { echo "这段私钥解析失败（可能复制时漏了字符）。已取消，配置未修改。"; exit 1; }
echo "私钥格式已识别：$KT"

PUB=$(tr -d ' \r\n' < "$PUBF")

TS=$(date +%s)
cp -a "$ENVF" "$APP_DIR/.env.bak-$TS"
echo "已备份原配置：$APP_DIR/.env.bak-$TS（沙箱版可随时回滚）"

umask 077
cat > "$ENVF" <<EOF
NODE_ENV=test
PORT=80
PUBLIC_URL=http://47.76.108.105
DATA_DIR=$APP_DIR/data
PAYMENT_PROVIDER=pagepay
ALIPAY_SANDBOX=false
ALIPAY_APP_ID=2021007130630648
ALIPAY_PRIVATE_KEY=$KEY
ALIPAY_PUBLIC_KEY=$PUB
ALIPAY_GATEWAY=https://openapi.alipay.com/gateway.do
ALIPAY_KEY_TYPE=$KT
EMAIL_FROM=守护神兽 2027 <no-reply@localhost>
EOF
chmod 600 "$ENVF"
chown root:root "$ENVF" 2>/dev/null || true

echo "正在重启服务…"
systemctl restart guardian-beast
sleep 3
echo
echo "== 健康状态 =="
curl -s --max-time 10 http://127.0.0.1/api/health || echo "（服务没起来，看日志：journalctl -u guardian-beast -n 40 --no-pager）"
echo
echo
echo "如果上面 payment_mode 是 production、is_real_money 是 true，就说明切成功了。"
echo "回到豆包告诉我一句「切好了」即可。"
