# 部署说明

> 最后更新：2026-12-09（与线上正式版本一致）

## 1. 架构

单个 Node.js 22 服务同时提供接口和前端静态页面，数据保存在服务器本地 SQLite 文件中。

```
浏览器 ──HTTPS──▶ Nginx（443，Let's Encrypt）
                     └─▶ Node 服务（127.0.0.1:8080，systemd 托管）
                          ├─ /api/*            测评、订单、收藏卡、邮件、退款
                          ├─ /api/notify       支付宝异步通知（验签、幂等发卡）
                          ├─ /pay/redirect/:no 生成已签名的支付宝付款表单
                          └─ 其他路径          前端页面（frontend/dist/output）
                                │
                                ├─▶ 支付宝网关（下单、查询、验签）
                                ├─▶ SMTP（可选，未配置时降级为演示模式）
                                └─▶ SQLite（DATA_DIR/guardian.sqlite，需持久化）
```

- 前端独立构建：`STANDALONE_BUILD=true VITE_API_MODE=real npm run build`，产物是完整站点。
- 密钥只通过环境变量注入，仓库内不含任何密钥。
- Docker 方案仍然保留（`Dockerfile`、`docker-compose.yml`），但当前线上使用 systemd + Nginx，两者不要混用。

## 2. 线上环境实况

| 项 | 值 |
| --- | --- |
| 服务器 | 阿里云轻量应用服务器，Ubuntu 24.04，2C2G，地域 cn-hongkong |
| 访问地址 | <https://guardian2027.online>（IP 兜底 `http://47.76.108.105`） |
| 代码目录 | `/opt/guardian-beast` |
| 数据文件 | `/opt/guardian-beast/data/guardian.sqlite` |
| 环境变量 | `/opt/guardian-beast/.env`（600，不在 Git 内） |
| 服务管理 | `systemctl {status,restart} guardian-beast` |
| 反向代理 | `/etc/nginx/sites-available/guardian-beast`（域名 + 443）、`guardian-ip`（IP 80 兜底） |
| 证书 | Let's Encrypt，`CN=guardian2027.online`，2026-12-09 → 2027-03-09，certbot 定时续期 |
| 支付 | 支付宝「电脑网站支付」，正式网关 `https://openapi.alipay.com/gateway.do`，appId `2021007130630648` |

## 3. 必要环境变量

| 变量 | 说明 |
| --- | --- |
| `PUBLIC_URL` | 正式访问地址，必须 `https://`；支付宝回跳与邮件链接都用它 |
| `PORT` | 应用监听端口（当前 8080，由 Nginx 反代） |
| `NODE_ENV` | 生产部署刻意设为 `test`，避免在未配置 SMTP 时被强制要求邮件配置；真实收款能力由 `PAYMENT_PROVIDER` + `ALIPAY_SANDBOX` 决定 |
| `PAYMENT_PROVIDER` | `pagepay`（当前生产）、`nowpay`（即刻收）、`mock`（仅测试站） |
| `ALIPAY_SANDBOX` | `false` 走正式网关；`true` 走沙箱网关（仅 pagepay/nowpay 生效） |
| `ALIPAY_APP_ID` | 正式应用编号，当前 `2021007130630648` |
| `ALIPAY_PRIVATE_KEY` | 应用私钥（PKCS#1 或 PKCS#8 均可，脚本会自动探测） |
| `ALIPAY_PUBLIC_KEY` | **支付宝公钥**（不是应用公钥），用于验签异步通知 |
| `ALIPAY_GATEWAY` | 正式网关地址；沙箱时改为 `https://openapi-sandbox.dl.alipaydev.com/gateway.do` |
| `ALIPAY_KEY_TYPE` | 私钥格式（`PKCS1` / `PKCS8`），`go-live.sh` 自动写入 |
| `DATA_DIR` | 数据文件目录，必须放在持久化磁盘上 |
| `SMTP_URL` / `EMAIL_FROM` | 邮件服务；为空时 `email_mode=log`，页面如实提示不会真的收到邮件 |
| `ADMIN_TOKEN` | 退款 / 关单接口的后台口令，未设置时相关接口直接停用 |

配置缺失时服务会在启动时直接报错，不会带着错误配置对外服务。

## 4. 部署流程（当前线上使用的脚本）

```bash
# 0) 首次准备（装 Node、systemd 单元、目录权限）
bash scripts/server-setup.sh root@47.76.108.105

# 1) 构建并同步代码（sandbox|test|real 三种模式）
bash scripts/deploy.sh root@47.76.108.105 real

# 2) 域名 + HTTPS
#    - 先让应用退到 8080，再装 nginx/certbot，避免抢 80 端口
#    - 自动申请证书、配置 443 反代与 IP 兜底
bash scripts/enable-https.sh

# 3) 从沙箱切换正式支付宝（在服务器上执行）
#    从 stdin 或交互读取私钥 → 剥离 PEM 头尾 → 探测 PKCS 类型 → 备份 .env → 写入生产配置 → 重启 → 打印 health
cat ~/Documents/支付宝开放平台密钥工具/.../应用私钥RSA2048.txt \
  | ssh -i ~/.ssh/guardian2027 root@47.76.108.105 'bash /opt/guardian-beast/scripts/go-live.sh'
```

切换后自检：

```bash
curl -s https://guardian2027.online/api/health   # 期望 payment_mode=production、is_real_money=true
curl -s https://guardian2027.online/api/config   # 查看 email_mode、价格等
curl -s https://guardian2027.online/api/roles    # 九只神兽清单
```

## 5. 支付宝配置要点

1. 开放平台：应用 `2021007130630648`（网页/移动应用，状态已上线），产品为「电脑网站支付」（产品码 `I1080300001000041203`），签约状态 `SIGNED_EFFECTIVE`。
2. 密钥：应用私钥只放在服务器 `.env`；把**支付宝公钥**写入 `ALIPAY_PUBLIC_KEY`（在开放平台「接口加签方式」页导出）。
3. 异步通知地址：`https://guardian2027.online/api/notify`（必须公网可达、支持 POST 表单）。
4. 回跳地址：`https://guardian2027.online/api/pay/return`。
5. 生产必须 `ALIPAY_SANDBOX=false`；沙箱调试时用独立 appId 与沙箱网关，切勿混用密钥。
6. 额度：当前电脑网站支付单笔 50 元 / 日 1,000 元；商家平台有「支付产品资质补全通知」，30 天内需在「额度管理 → 提升额度」补材料，否则可能影响收款。

## 6. 邮件配置要点（阿里云邮件推送）

1. 在阿里云「邮件推送」控制台添加发信域名并完成 DNS 验证（SPF/MX）。
2. 创建发信地址，取得 SMTP 用户名与密码。
3. 写入 `.env`：

```bash
SMTP_URL=smtps://<发信地址>:<密码>@smtpdm.aliyun.com:465
EMAIL_FROM=守护神兽 2027 <<发信地址>>
```

4. 重启服务后 `curl /api/config` 应返回 `email_mode=smtp`；此时卡片页不再显示「演示环境」提示，邮件会真实投递。
5. 投递失败时接口返回 502 并标记 `failed`，约 60 秒后自动重试补发；连续 3 次失败后需用户在卡片页手动重试。

## 7. 域名与备案

| 项 | 现状 |
| --- | --- |
| 域名 | `guardian2027.online`，阿里云（万网）注册，NS `dns7/dns8.hichina.com`，A 记录指向 `47.76.108.105` |
| HTTPS | Let's Encrypt 免费证书，certbot 自动续期 |
| ICP 备案 | **未备案，且当前无法备案**：服务器在中国香港，境外主机不在备案受理范围 |
| 影响 | 比赛演示不受影响（可正常访问与收款）；若长期在中国内地正式运营，需迁到内地服务器并使用企业/个体工商户主体完成备案（性质上属经营性备案） |

## 8. 回滚

```bash
# 回到沙箱/测试配置
ls /opt/guardian-beast/.env.bak-*        # go-live.sh 每次切换前自动备份
cp /opt/guardian-beast/.env.bak-<ts> /opt/guardian-beast/.env && systemctl restart guardian-beast

# 回滚前端产物
ls /opt/gb-backup/                       # 部署脚本保留 dist 备份 tar
```

## 9. 常见问题

- **部署后首页 404**：确认 `FRONTEND_DIST` 指向 `frontend/dist/output`，且 nginx 没有额外改写路径。
- **支付跳转报 400**：多为 `PUBLIC_URL` 与 `notify_url` 不匹配（必须 https 且与后台配置一致）。
- **通知未到**：检查 `ALIPAY_PUBLIC_KEY` 是否为**支付宝公钥**、`ALIPAY_APP_ID` 是否与下单一致；验签失败一律拒绝并记录 `payment_events`。
- **退款报 `ACQ.SELLER_BALANCE_NOT_ENOUGH`**：货款尚在结算、可用余额不足；等结算后重试即可（线上已有 `scripts/retry-refund.sh` 定时重试）。
- **服务器无 `sqlite3` 命令**：用 `node -e` + `node:sqlite` 读库，例如 `node -e "const{DatabaseSync}=require('node:sqlite');…"`。
