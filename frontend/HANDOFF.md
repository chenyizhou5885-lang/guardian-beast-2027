# 守护神兽 2027 · 后端接手说明

## 1. 当前交付边界

这是 React 19 + Vite + TypeScript + Tailwind v4 的完整前端 Demo。默认 `VITE_API_MODE=mock`，已打通首页悬念、十二题、服务端算分语义、6.88 元模拟支付、订单恢复、神兽揭晓、收藏、四类 Canvas 图片、免费／付费分享、选填邮箱和异常状态。

角色正式素材与固定文案来自策划案；题目与计分位于独立配置，不调用大模型。设计系统见 `DESIGN_SYSTEM.md`，实际测试与未完成浏览器验收见 `TEST_RESULTS.md`。

生产上线仍需后端实现服务端算分、订单／权益／token 持久化、真实支付宝、邮件和图片权限控制。完整付费素材及专属文案不能只靠前端 CSS 或路由保护；上线前还应关闭 `/c/demo-*` 演示入口，并将付费角色配置从公开前端包迁到受控接口。

## 2. 本地运行与构建

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

开发端口为 5173；发布目录为 `dist/output`。`.env.example` 提供 API 模式开关；接入真实后端后使用 `VITE_API_MODE=real`。

## 3. 前端分层

- `src/data/questions.ts`：正式十二题及选项权重。
- `src/lib/scoring.ts`：主属性 +2、次属性 +1、总分 36、从第 12 题向前处理并列。
- `src/data/roles.ts`：九兽名称、编号、固定文案、主题与素材映射。
- `src/lib/theme.ts`：角色主题到 CSS 变量的统一转换。
- `src/api/types.ts`：前后端 DTO。
- `src/api/client.ts`：真实／Mock 切换、字段适配和统一请求。
- `src/api/mock.ts`：与真实 DTO 同构的演示状态机。
- `src/components/`：统一按钮、神秘卡牌、收藏卡、揭晓、邮箱、出图弹层和页面状态。
- `src/pages/`：首页、答题、支付、免费结果、收藏、分享、收藏夹、恢复、协议及异常路由。
- `src/lib/poster.ts`：收藏卡、手机／锁屏壁纸、付费分享图与免费属性图。

## 4. Mock 与真实接口对应

真实请求支持开发计划的原始成功 JSON，也支持 `{ code: 0, data, message }` envelope；只有数值型业务 `code` 才作为错误码，角色字符串 `code` 原样保留。

| 前端方法 | Mock | 真实接口 | 关键字段／说明 |
| --- | --- | --- | --- |
| `getQuiz()` | 本地正式题库 | `GET /api/quiz` | 12 题、4 个选项；生产权重由服务端掌握 |
| `submitAttempt(answers)` | 本地 score + 本地保存 | `POST /api/attempt` | 提交一次 `{ answers }`，以 `result_code` 为准；生产必须服务端算分 |
| `createOrder(attemptId)` | 创建 pending 订单 | `POST /api/order` | `{ attempt_id }` → `out_trade_no`、`pay_url`；服务端固定 6.88 元 |
| `getOrder(outTradeNo)` | pending → paid | `GET /api/order/:out_trade_no` | 每 1.5 秒一次，最多 20 次；上下文代次防止旧轮询覆盖新订单 |
| `getCard(token)` | generating → ready | `GET /api/card/:token` | 支持扁平 `{ status, code, share_code, card_image_url }`；最多等待 30 秒 |
| `retryCard(token)` | failed → generating | `POST /api/card/:token/retry` | 前端为失败恢复保留的补充约定；开发计划未单列此路径，后端需确认或改为管理后台任务 |
| `submitEmail(token,email)` | 校验 + accepted／failed | `POST /api/email` | `{ token, email }`；选填，不作为领取前置条件 |
| `getShareRole(shareCode)` | 本地分享码 → Role | `GET /api/role/:shareCode` | 完整角色只在已付费分享场景返回 |
| 收藏卡 PNG | 前端 Canvas | `GET /api/c/:token.png` | 生产由后端生成并校验权益，可作为下载与 og:image |
| 无前端直接调用 | — | `POST /api/notify` | 服务端支付宝回调，验签、幂等和金额校验 |
| 无前端直接调用 | — | `POST /api/refund` | 服务端退款，失败人工对账 |

首页为保持悬念不调用 `getRoles()`。生产环境的公开角色列表不应返回完整付费原图 URL 或专属付费文案。

## 5. 状态与恢复

- 免费页：`loading → result → ready → error`；未答题访问会返回首页。
- 支付：`idle → creating → pending → confirming → paid`，支持取消、失败、重新支付和微信外跳提示。
- 揭晓：`loading → ready → revealing → done`；已揭晓卡保存 `revealed`，重复访问不强制重播。
- 卡片：`generating / ready / failed / revoked`，失败可重试，失效有明确下一步。
- 邮箱：`sending / accepted / failed`，失败不阻断保存卡片和复制链接。
- 公开分享：`/s/:code`；本机收藏 `/mine`；订单恢复 `/order/:out_trade_no`；失效恢复 `/c/:token`。
- Mock 业务数据保存在 localStorage，真实后端接入后由 token 和服务端记录恢复，不能把 Mock 本地数据当权益凭证。

## 6. 素材与出图

- `public/beasts/`：九张正式 RGBA 原图；前端 contain 显示，不改比例。
- `public/silhouettes/`：由原图 alpha 通道生成的九张独立免费剪影。
- 收藏卡 1080×1620、手机壁纸 1080×1920、锁屏壁纸 1080×2160、付费分享图 1080×1440；免费分享图不含完整神兽。
- Canvas 走 `getBlob()`，打开弹层即显示加载态；失败可重试或关闭；Escape 关闭并恢复触发按钮焦点。

## 7. 演示与验收

- `/c/demo-{role}`：九款付费页快速验收。
- `/c/demo-reveal-rest`：完整揭晓动效演示。
- `/mine`：本机收藏与九款演示导航。
- 测试入口含 `fail@example.com` 的邮箱可触发模拟失败。

自动化当前为 4 文件、10 项测试，详见 `TEST_RESULTS.md`。本轮浏览器控制桥中断，多尺寸、新版截图和录屏没有完成，不能用历史截图替代；恢复浏览器后应优先检查 390×844，再检查 320／375／430，并逐页验证十二题、支付、揭晓、九兽、Canvas、邮箱和 reduced-motion。
