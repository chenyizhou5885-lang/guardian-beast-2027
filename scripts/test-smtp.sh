#!/usr/bin/env bash
# 在服务器上自检邮件通道：用当前 .env 的 SMTP_URL 真实发一封测试邮件
#   bash scripts/test-smtp.sh 收件邮箱
# 需要 /opt/guardian-beast/.env 里 SMTP_URL 已填好（阿里云邮件推送格式见 docs/GO-LIVE.md）
set -euo pipefail

TO="${1:-}"
if [ -z "$TO" ]; then
  echo "用法：bash scripts/test-smtp.sh 收件邮箱" >&2
  exit 1
fi

APP_DIR="${APP_DIR:-/opt/guardian-beast}"
SSH_KEY="$HOME/.ssh/guardian2027"
SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)
[ -f "$SSH_KEY" ] && SSH_OPTS+=(-i "$SSH_KEY")

ssh "${SSH_OPTS[@]}" "root@47.76.108.105" "cd $APP_DIR/server && TO='$TO' node --input-type=module -e '
import fs from \"node:fs\";
import nodemailer from \"nodemailer\";
const env = Object.fromEntries(fs.readFileSync(\"$APP_DIR/.env\", \"utf8\")
  .split(\"\n\").filter((l) => /^[A-Z_]+=/.test(l))
  .map((l) => [l.slice(0, l.indexOf(\"=\")), l.slice(l.indexOf(\"=\") + 1)]));
const url = env.SMTP_URL;
if (!url) { console.log(\"NO_SMTP_URL：.env 里还没有 SMTP_URL\"); process.exit(1); }
const transport = nodemailer.createTransport(url);
const info = await transport.sendMail({
  from: env.EMAIL_FROM || \"守护神兽 2027 <no-reply@example.com>\",
  to: process.env.TO,
  subject: \"守护神兽 2027 · 邮件通道自检\",
  text: \"这是一封发送通道自检邮件。收到即代表 SMTP 配置可用，专属链接邮件可以正常寄出。\",
});
console.log(\"SENT\", info.messageId, info.response);
'"
