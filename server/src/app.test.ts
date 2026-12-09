import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from './app';
import { openDb } from './db';
import { verifyPagePayNotify } from './payment/pagepay';
import type { Config } from './config';
import { QUESTIONS } from '../../frontend/src/data/questions';
import { score } from '../../frontend/src/lib/scoring';

const config: Config = {
  env: 'test', port: 0, publicUrl: 'http://127.0.0.1:0', dataDir: './data', dbPath: ':memory:', price: '6.88',
  productName: '守护神兽 2027 · 专属数字收藏卡', orderTtlMinutes: 30, payment: 'mock', paymentMode: 'mock', emailMode: 'log',
  alipay: { appId: 'app_1', privateKey: '', alipayPublicKey: '', gateway: '', sellerId: '2088', keyType: 'PKCS1' },
  nowpay: { productId: '', skuId: '' }, adminToken: 'test-admin-token', smtpUrl: '', emailFrom: '守护神兽 2027 <no-reply@example.com>', frontendDist: './no-dist',
};

let base = '';
let server: ReturnType<ReturnType<typeof createApp>['app']['listen']>;
let ctx: ReturnType<typeof createApp>;

before(async () => {
  ctx = createApp(config, openDb(':memory:'));
  await new Promise<void>((resolve) => { server = ctx.app.listen(0, '127.0.0.1', () => resolve()); });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.close(); });

const post = (path: string, body: unknown) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const get = (path: string) => fetch(base + path);
const state: Record<string, string> = {};
const answers = (picks: number[]) => picks.map((choice, index) => ({ seq: index + 1, option_id: QUESTIONS[index].options[choice].id }));

test('健康检查如实报告：模拟支付，不是真实收款', async () => {
  const health = await (await get('/api/health')).json();
  assert.equal(health.status, 'ok');
  assert.equal(health.payment_mode, 'mock');
  assert.equal(health.is_real_money, false);
});

test('测评结果由服务端计分，且与正式计分规则一致', async () => {
  const picks = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2];
  const expected = score(picks);
  const response = await post('/api/attempt', { answers: answers(picks) });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.result_code, expected.code);
  assert.deepEqual(data.scores, expected.scores);
  state.__attempt = data.attempt_id;
});

test('缺题或非法选项会被拒绝', async () => {
  const short = await post('/api/attempt', { answers: answers([0, 1, 2]).slice(0, 2) });
  assert.equal(short.status, 400);
  const bad = await post('/api/attempt', { answers: answers([0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]).map((item, i) => (i === 3 ? { seq: 4, option_id: 'zzz' } : item)) });
  assert.equal(bad.status, 400);
});

test('同一测评结果重复下单返回同一笔订单（幂等）', async () => {
  const first = await (await post('/api/order', { attempt_id: state.__attempt })).json();
  const second = await (await post('/api/order', { attempt_id: state.__attempt })).json();
  assert.equal(first.out_trade_no, second.out_trade_no);
  assert.match(first.pay_url, /^http:\/\/127\.0\.0\.1:\d+\/mock-pay\/[A-Z0-9]+$/);
  state.__order = first.out_trade_no;
});

test('未付款时订单保持待支付，不会发放收藏链接', async () => {
  const order = await (await get(`/api/order/${state.__order}`)).json();
  assert.equal(order.status, 'pending');
  assert.equal(order.token, undefined);
  const random = await get(`/api/card/${'a'.repeat(32)}`);
  assert.equal(random.status, 404);
});

test('付款确认后只发放一次权益，重复确认不重复发卡', async () => {
  const confirmed = await fetch(`${base}/mock-pay/${state.__order}`, { method: 'POST', redirect: 'manual' });
  assert.equal(confirmed.status, 302);
  const first = await (await get(`/api/order/${state.__order}`)).json();
  const second = await (await get(`/api/order/${state.__order}`)).json();
  assert.equal(first.status, 'paid');
  assert.equal(first.token, second.token);
  assert.match(first.token, /^[a-z2-9]{32}$/);
  state.__token = first.token;
  const again = await post('/api/order', { attempt_id: state.__attempt });
  assert.equal(again.status, 409);
});

test('收藏卡携带独立编号与分享码；已解锁的测评不能再下单', async () => {
  const card = await (await get(`/api/card/${state.__token}`)).json();
  assert.equal(card.status, 'ready');
  assert.equal(card.card.token, state.__token);
  assert.match(card.card.serial_no, /^GB2027-[A-Z]+-\d{5}$/);
  const role = await (await get(`/api/role/${card.card.share_code}`)).json();
  assert.equal(role.code, card.card.code);
  assert.equal((await get('/api/role/aaaaaaaa')).status, 404);
});

test('邮箱校验、受理与幂等', async () => {
  assert.equal((await post('/api/email', { token: state.__token, email: 'not-an-email' })).status, 400);
  assert.equal((await post('/api/email', { token: 'a'.repeat(32), email: 'a@b.com' })).status, 404);
  const first = await post('/api/email', { token: state.__token, email: 'Someone@Example.com ' });
  assert.equal((await first.json()).status, 'accepted');
  const card = await (await get(`/api/card/${state.__token}`)).json();
  assert.equal(card.card.email, 'someone@example.com');
  assert.equal(card.card.email_status, 'accepted');
});

test('异步通知：验签失败或字段不符一律拒绝，不发放权益', async () => {
  const attempt = (await (await post('/api/attempt', { answers: answers([2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]) })).json()).attempt_id;
  const order = (await (await post('/api/order', { attempt_id: attempt })).json()).out_trade_no;
  const good = { app_id: 'app_1', seller_id: '2088', out_trade_no: order, total_amount: '6.88', trade_status: 'TRADE_SUCCESS' };
  const verify = (signed: boolean) => (body: Record<string, string>) => verifyPagePayNotify(config, { checkNotifySign: () => signed }, body);
  assert.equal(await ctx.store.handleNotify(good, verify(false)), 'failure');
  assert.equal(await ctx.store.handleNotify({ ...good, total_amount: '0.01' }, verify(true)), 'failure');
  assert.equal(await ctx.store.handleNotify({ ...good, app_id: 'other' }, verify(true)), 'failure');
  assert.equal(await ctx.store.handleNotify({ ...good, trade_status: 'WAIT_BUYER_PAY' }, verify(true)), 'failure');
  assert.equal(ctx.store.orderRow(order)!.token, null);
  assert.equal(await ctx.store.handleNotify(good, verify(true)), 'success');
  assert.equal(await ctx.store.handleNotify(good, verify(true)), 'success');
  const events = ctx.db.prepare("SELECT COUNT(*) AS n FROM payment_events WHERE order_no = ? AND outcome = 'paid'").get(order) as { n: number };
  assert.equal(events.n, 1);
});

test('未知订单与非法参数返回明确错误', async () => {
  assert.equal((await get('/api/order/not%20an%20order')).status, 400);
  assert.equal((await post('/api/order', { attempt_id: 'missing' })).status, 400);
  const broken = await fetch(`${base}/api/attempt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
  assert.equal(broken.status, 400);
});

test('退款与关单必须有后台口令，且退款金额不得超过实付', async () => {
  const order = state.__order;
  const noToken = await fetch(`${base}/api/order/${order}/refund`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: '6.88' }) });
  assert.equal(noToken.status, 401);
  const wrongToken = await fetch(`${base}/api/order/${order}/refund`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-token': 'guess' }, body: JSON.stringify({ amount: '6.88' }) });
  assert.equal(wrongToken.status, 401);

  const over = await fetch(`${base}/api/order/${order}/refund`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-token': config.adminToken }, body: JSON.stringify({ amount: '7.00' }) });
  assert.equal(over.status, 409);

  const ok = await fetch(`${base}/api/order/${order}/refund`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-token': config.adminToken }, body: JSON.stringify({ amount: '6.88', out_request_no: 'r_test_1' }) });
  assert.equal(ok.status, 200);
  const refunded = await ok.json();
  assert.equal(refunded.status, 'refunded');
  assert.equal((await (await get(`/api/order/${order}`)).json()).status, 'refunded');

  // 同一 out_request_no 重试走退款查询，不重复退款
  const retry = await fetch(`${base}/api/order/${order}/refund`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-token': config.adminToken }, body: JSON.stringify({ amount: '6.88', out_request_no: 'r_test_1' }) });
  assert.equal((await retry.json()).status, 'refunded');
  const rows = ctx.db.prepare('SELECT COUNT(*) AS n FROM refunds WHERE order_no = ?').get(order) as { n: number };
  assert.equal(rows.n, 1);
});

test('待支付订单可关单，已支付订单不会被关单', async () => {
  const attempt = await (await post('/api/attempt', { answers: answers([2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0]) })).json();
  const created = await (await post('/api/order', { attempt_id: attempt.attempt_id })).json();
  const closed = await fetch(`${base}/api/order/${created.out_trade_no}/close`, { method: 'POST', headers: { 'x-admin-token': config.adminToken } });
  assert.equal(closed.status, 200);
  assert.equal((await closed.json()).status, 'closed');
  assert.equal((await (await get(`/api/order/${created.out_trade_no}`)).json()).status, 'closed');

  const paid = await fetch(`${base}/api/order/${state.__order}/close`, { method: 'POST', headers: { 'x-admin-token': config.adminToken } });
  assert.equal((await paid.json()).status, 'refunded');
});
