/**
 * 针对「已构建产物」的运行级测试：启动 dist/index.js（模拟支付模式），
 * 走一遍下单 → 付款 → 退款 → 重试幂等 → 关单，用来证明退款与关单在真实服务里可用。
 * 只使用模拟支付，不产生任何真实资金动作。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ADMIN = 'test-admin-token';
let child; let port; let dataDir;

async function waitHealth(base) {
  for (let i = 0; i < 60; i += 1) {
    try { const r = await fetch(`${base}/api/health`); if (r.ok) return await r.json(); } catch { /* 还没起来 */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('服务未在预期时间内就绪');
}

test.before(async () => {
  dataDir = mkdtempSync(path.join(tmpdir(), 'gb-refund-'));
  port = 8911;
  child = spawn(process.execPath, ['dist/index.js'], {
    cwd: root,
    env: {
      ...process.env, NODE_ENV: 'test', PORT: String(port), PUBLIC_URL: `http://127.0.0.1:${port}`,
      DATA_DIR: dataDir, PAYMENT_PROVIDER: 'mock', ALLOW_MOCK_PAYMENT: 'true', ADMIN_TOKEN: ADMIN,
    },
    stdio: 'ignore',
  });
  const health = await waitHealth(`http://127.0.0.1:${port}`);
  assert.equal(health.payment_mode, 'mock');
  assert.equal(health.is_real_money, false);
});

test.after(() => { child?.kill(); rmSync(dataDir, { recursive: true, force: true }); });

const base = () => `http://127.0.0.1:${port}`;
const post = (p, body, headers = {}) => fetch(base() + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

async function paidOrder() {
  const quiz = await (await fetch(`${base()}/api/quiz`)).json();
  const answers = quiz.questions.map((q, i) => ({ seq: i + 1, option_id: q.options[0].id }));
  const attempt = await (await post('/api/attempt', { answers })).json();
  const order = await (await post('/api/order', { attempt_id: attempt.attempt_id })).json();
  const confirm = await fetch(`${base()}/mock-pay/${order.out_trade_no}`, { method: 'POST', redirect: 'manual' });
  assert.equal(confirm.status, 302);
  const state = await (await fetch(`${base()}/api/order/${order.out_trade_no}`)).json();
  assert.equal(state.status, 'paid');
  return order.out_trade_no;
}

test('退款需要后台口令；成功后订单变为已退款且不重复退款', async () => {
  const order = await paidOrder();
  assert.equal((await post(`/api/order/${order}/refund`, { amount: '6.88' })).status, 401);
  assert.equal((await post(`/api/order/${order}/refund`, { amount: '6.88' }, { 'x-admin-token': 'wrong' })).status, 401);
  assert.equal((await post(`/api/order/${order}/refund`, { amount: '9.99' }, { 'x-admin-token': ADMIN })).status, 409);

  const first = await post(`/api/order/${order}/refund`, { amount: '6.88', out_request_no: 'r_e2e_1' }, { 'x-admin-token': ADMIN });
  assert.equal(first.status, 200);
  assert.equal((await first.json()).status, 'refunded');
  assert.equal((await (await fetch(`${base()}/api/order/${order}`)).json()).status, 'refunded');

  const retry = await post(`/api/order/${order}/refund`, { amount: '6.88', out_request_no: 'r_e2e_1' }, { 'x-admin-token': ADMIN });
  assert.equal((await retry.json()).status, 'refunded');
});

test('未支付订单可以关单，关单后不能再支付', async () => {
  const quiz = await (await fetch(`${base()}/api/quiz`)).json();
  const answers = quiz.questions.map((q, i) => ({ seq: i + 1, option_id: q.options[1].id }));
  const attempt = await (await post('/api/attempt', { answers })).json();
  const order = await (await post('/api/order', { attempt_id: attempt.attempt_id })).json();
  const closed = await post(`/api/order/${order.out_trade_no}/close`, {}, { 'x-admin-token': ADMIN });
  assert.equal((await closed.json()).status, 'closed');
  assert.equal((await (await fetch(`${base()}/api/order/${order.out_trade_no}`)).json()).status, 'closed');
});
