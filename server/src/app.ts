import express from 'express';
import fs from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { AlipaySdk } from 'alipay-sdk';
import { ApiError, GuardianStore } from './store';
import { Mailer } from './mailer';
import { publicStatus, type Config } from './config';
import { openDb, type Db } from './db';
import { gzipResponses } from './gzip';
import { createMockProvider } from './payment/mock';
import { buildPayForm, createPagePayProvider, verifyPagePayNotify } from './payment/pagepay';
import { createNowPayProvider } from './payment/nowpay';
import { createAlipayClient, type PaymentProvider } from './payment/types';
import { QUESTIONS, QUIZ_VERSION } from '../../frontend/src/data/questions';
import { ROLES, isRoleCode } from '../../frontend/src/data/roles';
import { isOrderNo, isShareCode, isToken, isValidEmail } from './tokens';

export interface AppContext { config: Config; db: Db; store: GuardianStore; mailer: Mailer; provider: PaymentProvider; app: express.Express }

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
};

/** 极简限流：单进程内存计数，按 IP 限制写操作频率。 */
function rateLimit(windowMs: number, max: number) {
  const hits = new Map<string, { count: number; reset: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.reset < now) { hits.set(key, { count: 1, reset: now + windowMs }); next(); return; }
    entry.count += 1;
    if (entry.count > max) { res.status(429).json({ code: 429, message: '操作太频繁，请稍后再试' }); return; }
    next();
  };
}

const asyncRoute = (handler: (req: express.Request, res: express.Response) => Promise<unknown>) =>
  (req: express.Request, res: express.Response, next: express.NextFunction) => { handler(req, res).catch(next); };

/** 定长比较后台口令，避免按字符提前返回带来的时序侧信道。 */
function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function createProvider(config: Config): PaymentProvider {
  if (config.payment === 'pagepay') return createPagePayProvider(config);
  if (config.payment === 'nowpay') return createNowPayProvider(config);
  return createMockProvider(config.publicUrl);
}

export function createApp(config: Config, db = openDb(config.dbPath), provider = createProvider(config)): AppContext {
  const app = express();
  const store = new GuardianStore(db, config, provider);
  const mailer = new Mailer(config, store);
  app.disable('x-powered-by');
  app.set('trust proxy', config.env === 'production' ? 1 : false);
  app.use((req, res, next) => { res.set(SECURITY_HEADERS); next(); });
  app.use(gzipResponses());

  const json = express.json({ limit: '32kb' });
  const writeLimit = rateLimit(60_000, 30);
  const page = (title: string, body: string) => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f0e9;color:#272923;font-family:-apple-system,'PingFang SC','Noto Sans SC',sans-serif;padding:24px;text-align:center}main{max-width:420px}h1{font-size:22px;margin:0 0 12px}p{line-height:1.7;color:#5d6158}a,button{display:inline-block;margin-top:20px;padding:14px 28px;border:0;border-radius:999px;background:#465147;color:#fff;font-size:16px;text-decoration:none;cursor:pointer}</style></head><body><main>${body}</main></body></html>`;

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', ...publicStatus(config) }));
  app.get('/api/config', (_req, res) => res.json(publicStatus(config)));
  app.get('/api/quiz', (_req, res) => res.json({ version: QUIZ_VERSION, questions: QUESTIONS.map(({ id, title, options }) => ({ id, title, options: options.map(({ id: oid, text }) => ({ id: oid, text })) })) }));
  app.get('/api/roles', (_req, res) => res.json({ roles: store.roleSummary() }));

  app.post('/api/attempt', json, writeLimit, (req, res) => res.json(store.submitAttempt(req.body?.answers)));
  app.post('/api/order', json, writeLimit, asyncRoute(async (req, res) => { res.json(await store.createOrder(req.body?.attempt_id)); }));
  app.get('/api/order/:out_trade_no', asyncRoute(async (req, res) => {
    const orderNo = req.params.out_trade_no;
    if (!isOrderNo(orderNo)) throw new ApiError(400, '订单号不合法');
    res.json(await store.getOrder(orderNo));
  }));

  // 支付宝异步通知：表单编码，必须原样交给验签
  app.post('/api/notify', express.urlencoded({ extended: false, limit: '64kb' }), asyncRoute(async (req, res) => {
    if (provider.name !== 'pagepay') { res.send('failure'); return; }
    const sdk: AlipaySdk = createAlipayClient(config);
    const result = await store.handleNotify(req.body as Record<string, string>, (body) => verifyPagePayNotify(config, sdk, body));
    res.type('text/plain').send(result);
  }));
  app.get('/api/pay/return', (req, res) => {
    const orderNo = String(req.query.out_trade_no ?? '');
    res.redirect(302, isOrderNo(orderNo) ? `/pay?out_trade_no=${encodeURIComponent(orderNo)}` : '/pay');
  });
  app.get('/api/pay/return/:out_trade_no', (req, res) => {
    const orderNo = req.params.out_trade_no;
    res.redirect(302, isOrderNo(orderNo) ? `/pay?out_trade_no=${encodeURIComponent(orderNo)}` : '/pay');
  });

  // 电脑网站支付：到达此页时生成已签名的自动提交表单
  app.get('/pay/redirect/:out_trade_no', (req, res) => {
    const orderNo = req.params.out_trade_no;
    const order = isOrderNo(orderNo) ? store.orderRow(orderNo) : undefined;
    if (!order || order.status !== 'pending' || provider.name !== 'pagepay') { res.status(404).send(page('订单不可支付', '<h1>这笔订单已无法支付</h1><p>请回到测评页面重新发起。</p><a href="/pay">返回</a>')); return; }
    const expire = new Date(Date.parse(order.created_at) + config.orderTtlMinutes * 60_000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const timeoutExpress = `${expire.getFullYear()}-${pad(expire.getMonth() + 1)}-${pad(expire.getDate())} ${pad(expire.getHours())}:${pad(expire.getMinutes())}:${pad(expire.getSeconds())}`;
    res.type('html').send(buildPayForm(config, {
      outTradeNo: orderNo, amount: order.amount, subject: config.productName, timeoutExpress,
      returnUrl: `${config.publicUrl}/api/pay/return?out_trade_no=${encodeURIComponent(orderNo)}`,
      notifyUrl: `${config.publicUrl}/api/notify`,
    }));
  });

  // 退款与关单属于资金动作，必须有运维口令；未配置口令时一律拒绝（不允许匿名调用）。
  const requireAdmin = (req: express.Request): void => {
    const expected = config.adminToken;
    if (!expected) throw new ApiError(503, '未配置后台口令，退款与关单已停用');
    const given = String(req.get('x-admin-token') ?? '');
    if (!timingSafeEqualStr(given, expected)) throw new ApiError(401, '无权执行该操作');
  };
  app.post('/api/order/:out_trade_no/refund', json, asyncRoute(async (req, res) => {
    requireAdmin(req);
    const orderNo = req.params.out_trade_no;
    if (!isOrderNo(orderNo)) throw new ApiError(400, '订单号不合法');
    res.json(await store.refund(orderNo, req.body?.amount ?? null, req.body?.out_request_no ?? null));
  }));
  app.post('/api/order/:out_trade_no/close', asyncRoute(async (req, res) => {
    requireAdmin(req);
    const orderNo = req.params.out_trade_no;
    if (!isOrderNo(orderNo)) throw new ApiError(400, '订单号不合法');
    res.json(await store.closeOrder(orderNo));
  }));

  // 模拟支付仅在 mock 提供方下存在，页面明确标注不会扣款
  if (provider.name === 'mock') {
    const mock = provider as ReturnType<typeof createMockProvider>;
    app.get('/mock-pay/:out_trade_no', (req, res) => {
      const order = isOrderNo(req.params.out_trade_no) ? store.orderRow(req.params.out_trade_no) : undefined;
      if (!order || order.status !== 'pending') { res.status(404).send(page('订单不可支付', '<h1>这笔订单已无法支付</h1><a href="/pay">返回</a>')); return; }
      res.send(page('模拟支付 · 不会扣款', `<h1>模拟支付 · 不会扣款</h1><p>这是测试环境的付款页，不会跳转支付宝，也不会产生真实收款。订单号 ${order.out_trade_no}</p><form method="post" action="/mock-pay/${order.out_trade_no}"><button type="submit">确认模拟付款 ¥${order.amount}</button></form><form method="post" action="/mock-pay/${order.out_trade_no}/cancel"><button type="submit" style="background:#e6e2d8;color:#272923">取消</button></form>`));
    });
    app.post('/mock-pay/:out_trade_no', (req, res) => {
      const orderNo = req.params.out_trade_no;
      if (!isOrderNo(orderNo) || store.orderRow(orderNo)?.status !== 'pending') { res.status(404).send(page('订单不可支付', '<h1>这笔订单已无法支付</h1><a href="/pay">返回</a>')); return; }
      (provider as ReturnType<typeof createMockProvider>).confirm(orderNo);
      res.redirect(302, `/pay?out_trade_no=${encodeURIComponent(orderNo)}`);
    });
    app.post('/mock-pay/:out_trade_no/cancel', (req, res) => { res.redirect(302, '/pay'); });
  }

  app.get('/api/card/:token', (req, res) => {
    const token = req.params.token;
    const card = isToken(token) ? store.cardRow(token) : undefined;
    if (!card) throw new ApiError(404, '收藏卡不存在或链接有误');
    res.json({
      status: 'ready',
      card: {
        token: card.token, code: card.code, created_at: card.created_at, serial_no: card.serial_no, share_code: card.share_code,
        email: card.email ?? undefined,
        email_status: card.email_status === 'pending' ? undefined : card.email_status,
      },
    });
  });
  app.post('/api/card/:token/retry', writeLimit, (req, res) => {
    const token = req.params.token;
    const card = isToken(token) ? store.cardRow(token) : undefined;
    if (!card) throw new ApiError(404, '收藏卡不存在或链接有误');
    res.json({ status: 'ready', card: { token: card.token, code: card.code, created_at: card.created_at, serial_no: card.serial_no, share_code: card.share_code, email: card.email ?? undefined, email_status: card.email_status === 'pending' ? undefined : card.email_status } });
  });
  app.post('/api/email', json, writeLimit, asyncRoute(async (req, res) => {
    const token = String(req.body?.token ?? '');
    if (!isToken(token)) throw new ApiError(404, '收藏卡不存在或链接有误');
    if (!isValidEmail(req.body?.email)) throw new ApiError(400, '邮箱格式不正确');
    res.json(await mailer.sendCardEmail(token, req.body.email));
  }));
  app.get('/api/role/:shareCode', (req, res) => {
    const card = isShareCode(req.params.shareCode) ? db.prepare('SELECT code FROM cards WHERE share_code = ?').get(req.params.shareCode) as { code: string } | undefined : undefined;
    if (!card || !isRoleCode(card.code)) throw new ApiError(404, '分享内容不存在');
    res.json(ROLES[card.code]);
  });

  // 前端静态资源与单页应用回退
  const dist = path.resolve(config.frontendDist);
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { index: 'index.html', maxAge: '1h', immutable: false, setHeaders: (res, file) => { if (/[\\/]assets[\\/]/.test(file)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); } }));
    app.get(/^(?!\/api\/|\/pay\/|\/mock-pay\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use((req, res) => { res.status(404).json({ code: 404, message: '接口不存在' }); });
  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (error instanceof ApiError) { res.status(error.status).json({ code: error.status, message: error.message }); return; }
    if (error instanceof SyntaxError && 'body' in error) { res.status(400).json({ code: 400, message: '请求内容不是合法的 JSON' }); return; }
    console.error('[server]', error);
    res.status(500).json({ code: 500, message: '服务暂时不可用，请稍后重试' });
  });
  return { config, db, store, mailer, provider, app };
}
