# 守护神兽 2027 · 专属数字收藏卡

十二道日常选择题，换算成九只神话神兽中的一只。免费看到自己的年度守护属性，6.88 元一次性解锁完整神兽形象、专属编号与可保存的高清收藏卡。

- **正式产品地址**：<https://guardian2027.online>
- **参赛**：PAYATHON 2026 · Vibe Pay 赛道
- **正式交付分支**：`release-2027`（标签 `v1.0.0-payathon`）
- **单价**：¥6.88，一次性购买，非订阅

<p align="center">
  <img src="docs/screenshots/home.jpg" width="240" alt="首页">
  <img src="docs/screenshots/pay.jpg" width="240" alt="支付确认页">
  <img src="docs/screenshots/card.jpg" width="240" alt="收藏卡页">
</p>

## 产品是什么

1. **12 道题，约 2 分钟**：每题三选一，取自日常处境（早下班的两小时、最近哪种变化让你有成就感），没有正确答案。
2. **免费拿结果**：属性名、三行专属解读、一句年度祝福，以及一只被雾化的神兽剪影。
3. **6.88 元解锁**：支付宝正式收银台付款，异步通知验签通过后发卡——完整神兽形象、独立编号、角色小传、「为什么是它」的解读、收藏卡 / 分享海报 / 手机与锁屏壁纸。
4. **带走的方式不止一种**：保存收藏卡、复制专属链接、填写邮箱收链接；`/c/<token>` 随时可再访问，不依赖登录态。
5. **九种属性即一套图鉴**：财富、休憩、缘分、智慧、勇气、行动力、自在、机遇、平安，各有独立形象、主色与文案。

<table>
<tr>
<td><img src="docs/screenshots/card-face.jpg" alt="卡面"></td>
<td><img src="docs/screenshots/collection.jpg" alt="我的收藏"></td>
</tr>
</table>

## 九只神兽

| 编号 | 属性 | 神兽 · 原型 | 年度祝福 |
| --- | --- | --- | --- |
| 01 | 财富 | 招财兽 · 貔貅 | 愿你所爱皆有所得，所长皆有所值。 |
| 02 | 休憩 | 寻梦兽 · 食梦貘 | 愿你有奔赴远方的自由，也有虚度时光的底气。 |
| 03 | 缘分 | 桃缘兽 · 九尾狐 | 愿你遇见有趣的灵魂，也被人认真地喜欢。 |
| 04 | 智慧 | 玲珑兽 · 白泽 | 愿你所学皆有所用，所惑终有答案。 |
| 05 | 勇气 | 无畏兽 · 白虎 | 愿你敢赴未知，也敢成为自己。 |
| 06 | 行动力 | 逐风兽 · 飞廉 | 愿你所想皆有行动，所行皆有回响。 |
| 07 | 自在 | 浮云兽 · 鲲 | 愿你自有天地，自有去处。 |
| 08 | 机遇 | 逢吉兽 · 青鸟 | 愿你在寻常日子里，撞见意料之外的好运。 |
| 09 | 平安 | 长宁兽 · 白鹿 | 愿你岁岁安稳，所念之人皆安好。 |

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | React 19 + TypeScript + Vite + Tailwind（设计令牌驱动），移动优先，桌面等比适配；主包 gzip 后约 149KB |
| 后端 | Node.js 22 + Express + `node:sqlite`（单文件数据库），无外部中间件依赖 |
| 支付 | 支付宝「电脑网站支付」（`alipay.trade.page.pay` + 异步通知验签），另有 mock / 沙箱模式用于联调 |
| 邮件 | 标准 SMTP（`SMTP_URL`），失败自动重试；未配置时如实降级为「演示环境」并给出可复制链接 |
| 部署 | Nginx + Let's Encrypt（certbot 自动续期）+ systemd，脚本化部署与切生产 |

## 项目结构

```
.
├── frontend/                  # React 前端
│   ├── src/data/questions.ts  # 12 道题库与权重
│   ├── src/data/roles.ts      # 九只神兽的设定与文案
│   ├── src/lib/scoring.ts     # 计分与并列判定
│   └── public/beasts|silhouettes|og-cover.png
├── server/                    # Node 后端
│   ├── src/app.ts             # 路由：测评、订单、支付、卡片、邮件、退款
│   ├── src/store.ts           # 订单 / 发卡 / 退款 / 邮件状态机（幂等）
│   ├── src/payment/           # pagepay（正式）、nowpay、mock
│   └── src/mailer.ts          # SMTP 投递与重试
├── scripts/                   # deploy / enable-https / go-live / server-setup
├── docs/                      # 部署、验收、上线状态、演示脚本、截图
└── .env.example               # 环境变量样例（无真实密钥）
```

## 本地运行

要求 Node.js ≥ 22.18。

```bash
# 前端
cd frontend && npm ci && STANDALONE_BUILD=true VITE_API_MODE=real npm run build

# 后端
cd server && npm ci && npm run build
cp ../.env.example .env      # 本地可设 PAYMENT_PROVIDER=mock、ALLOW_MOCK_PAYMENT=true
npm start                    # 默认 http://localhost:8787
```

测试：

```bash
cd server   && npm test      # 后端：测评、订单幂等、支付签名、通知验签、退款关单
cd frontend && npm test      # 前端：计分与接口契约
```

## 部署

完整步骤见 [`docs/DEPLOY.md`](docs/DEPLOY.md)。生产环境（阿里云香港轻量 2C2G / Ubuntu 24.04）已在使用中的流程：

```bash
# 1) 部署代码与依赖（构建后用 systemd 托管）
bash scripts/deploy.sh root@<服务器 IP> real

# 2) 域名 + HTTPS（应用先退到 8080，再由 nginx 终止 TLS）
bash scripts/enable-https.sh

# 3) 从沙箱切到正式支付宝（读私钥、探测 PKCS 类型、备份 .env、重启、打印 health）
cat ~/Documents/.../应用私钥RSA2048.txt | ssh root@<服务器 IP> 'bash /opt/guardian-beast/scripts/go-live.sh'
```

## 验收状态（截至 2026-12-09）

| 项目 | 状态 |
| --- | --- |
| 域名 + HTTPS | 已上线，Let's Encrypt 证书 2026-12-09 → 2027-03-09，自动续期 |
| 支付宝正式收款 | **已跑通真实收款一笔**：`GBMXFZOE8CRI3CUVHFH2MTHP`，¥6.88，异步通知验签置为 paid |
| 发卡与收藏页 | 已通过：`GB2027-WISDOM-00002`，`/c/<token>` 返回 200 |
| 九种属性映射 | 九只神兽均走通「测评 → 支付 → 揭晓 → 卡面」并逐张核对 |
| 重复支付 / 重复交付 | 同一测评仅保留一笔待支付订单；通知幂等；退款按 `out_request_no` 幂等 |
| 邮箱真实送达 | 未接通（线上 `email_mode=log`）；代码侧投递 / 失败重试已用真实 SMTP 实测通过 |
| ICP 备案 | 服务器在境外，无法备案；内地长期正式运营需主体备案 |

细节与证据见 [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md)、[`docs/LAUNCH-STATUS.md`](docs/LAUNCH-STATUS.md)。

## 支付方式

后端通过 `PAYMENT_PROVIDER` 切换，均为支付宝 AI 付（Vibe Pay）提供的产品：

| 取值 | 产品 | 到账确认方式 |
| --- | --- | --- |
| `pagepay` | 基础收款能力：电脑网站支付（当前生产使用） | 异步通知（验签）+ 主动查询 |
| `nowpay` | 智能收款套件「即刻收」直连模式 | 用户返回后查询访问决策 |
| `mock` | 模拟支付，仅测试站 | 手动确认，页面标注不扣款 |

生产环境默认拒绝 `mock`；只有显式设置 `ALLOW_MOCK_PAYMENT=true` 才能部署为测试站，且页面会保留「测试环境」标识。

## 分支说明

| 分支 | 用途 |
| --- | --- |
| `release-2027` | **正式交付分支**，与线上部署版本一致，标签 `v1.0.0-payathon` |
| `main` | 早期版本，保存原始状态，不再更新 |
| 标签 `frontend-accepted` | 已验收的前端版本，仅作留档 |

## 安全与隐私

- 仓库内不含任何真实密钥：应用私钥、支付宝公钥、`ADMIN_TOKEN`、SMTP 凭据均只通过环境变量注入；
- 生产数据库（SQLite）与 `.env` 均在 `.gitignore` 内，从未提交；
- 文档中的订单号用于验收留痕，支付宝交易号已做掩码处理。

## 声明

本产品为比赛演示作品。九只神兽形象、文案与卡面设计均为本项目原创；结果仅供娱乐，不构成任何形式的预测或承诺。
