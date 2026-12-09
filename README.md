# 守护神兽 2027

年度守护测评与专属数字收藏卡。用户完成 12 道题得到免费属性结果，支付 6.88 元后揭晓守护神兽并获得专属收藏页面与邮件交付。

## 目录

| 路径 | 内容 |
| --- | --- |
| `frontend/` | React 19 + Vite + TypeScript 前端（已验收版本，`main` 分支保存原始状态） |
| `server/` | Node.js 22 后端：测评计分、订单、支付宝支付、收藏卡、邮件 |
| `docs/DEPLOY.md` | 部署架构、环境变量、域名与备案、支付宝开通条件 |
| `docs/ACCEPTANCE.md` | 测试记录、已验证与未验证事项 |

## 本地运行

要求 Node.js ≥ 22.18。

```bash
cd frontend && npm ci && STANDALONE_BUILD=true VITE_API_MODE=real npm run build
cd ../server && npm ci && npm run build
# 复制 server/.env.example 为 server/.env 并填写；本地联调可用 PAYMENT_PROVIDER=mock
npm start            # http://localhost:8787
```

## 测试

```bash
cd server && npm test     # 后端接口与支付签名测试
cd frontend && npm test   # 前端计分与接口测试
```

## 支付方式

后端通过 `PAYMENT_PROVIDER` 切换，均为支付宝 AI 付（Vibe Pay）提供的产品：

| 取值 | 产品 | 到账确认方式 |
| --- | --- | --- |
| `pagepay` | 基础收款能力：电脑网站支付 | 异步通知（验签）+ 主动查询 |
| `nowpay` | 智能收款套件「即刻收」直连模式 | 用户返回后查询访问决策 |
| `mock` | 模拟支付，仅测试站 | 手动确认，页面标注不扣款 |

生产环境默认拒绝 `mock`；只有显式设置 `ALLOW_MOCK_PAYMENT=true` 才能部署为测试站，且页面会保留「测试环境」标识。

## 分支

- `release-2027`：唯一的开发基准分支，包含已验收的前端、后端接入、独立部署配置与品牌化。
- 标签 `frontend-accepted`：指向已验收前端版本对应的提交，仅作留档。
- 旧的 `main`、`backend-integration` 分支不再使用。
