import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { AlipaySdk } from 'alipay-sdk';
import { buildPayForm, verifyPagePayNotify } from './pagepay';
import type { Config } from '../config';

/** 用临时生成的密钥验证签名与验签逻辑；不代表任何真实商户配置。 */
function fixture() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  const config: Config = {
    env: 'test', port: 0, publicUrl: 'https://example.test', dataDir: './data', dbPath: ':memory:', price: '6.88',
    productName: '守护神兽 2027 · 专属数字收藏卡', orderTtlMinutes: 30, payment: 'pagepay', paymentMode: 'sandbox', emailMode: 'log',
    alipay: { appId: '2021000000000001', privateKey, alipayPublicKey: publicKey, gateway: 'https://openapi-sandbox.dl.alipaydev.com/gateway.do', sellerId: '2088000000000001', keyType: 'PKCS8' },
    nowpay: { productId: '', skuId: '' }, adminToken: '', smtpUrl: '', emailFrom: '', frontendDist: './no-dist',
  };
  return config;
}

function formParams(html: string): Record<string, string> {
  const params: Record<string, string> = {};
  // method 等公共参数位于表单 action 的查询串中，其余为隐藏域
  for (const [key, value] of new URL(html.match(/action="([^"]+)"/)![1].replace(/&amp;/g, '&')).searchParams) params[key] = value;
  for (const [, name, value] of html.matchAll(/name="([^"]+)" value="([^"]*)"/g)) params[name] = value.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  return params;
}

test('付款表单由 pageExec 生成，签名可被支付宝公钥规则验证', () => {
  const config = fixture();
  const html = buildPayForm(config, {
    outTradeNo: 'GBTEST0001', amount: '6.88', subject: config.productName, timeoutExpress: '2026-12-31 10:00:00',
    returnUrl: 'https://example.test/api/pay/return', notifyUrl: 'https://example.test/api/notify',
  });
  assert.match(html, /action="https:\/\/openapi-sandbox\.dl\.alipaydev\.com\/gateway\.do\?/);
  const params = formParams(html);
  assert.equal(params.method, 'alipay.trade.page.pay');
  assert.equal(params.app_id, config.alipay.appId);
  assert.equal(params.notify_url, 'https://example.test/api/notify');
  const { sign, ...rest } = params;
  assert.equal(params.sign_type, 'RSA2');

  const content = Object.keys(rest).sort().map((key) => `${key}=${rest[key]}`).join('&');
  const verifier = crypto.createVerify('RSA-SHA256').update(content, 'utf8');
  const ok = verifier.verify({ key: config.alipay.alipayPublicKey, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(sign, 'base64'));
  assert.equal(ok, true);
  const biz = JSON.parse(params.biz_content);
  assert.equal(biz.total_amount, '6.88');
  assert.equal(biz.product_code, 'FAST_INSTANT_TRADE_PAY');
});

test('异步通知只接受签名正确且业务字段一致的请求', () => {
  const config = fixture();
  const sdk = new AlipaySdk({ appId: config.alipay.appId, privateKey: config.alipay.privateKey, alipayPublicKey: config.alipay.alipayPublicKey, gateway: config.alipay.gateway });
  const base = { app_id: config.alipay.appId, seller_id: config.alipay.sellerId, out_trade_no: 'GBTEST0001', total_amount: '6.88', trade_status: 'TRADE_SUCCESS', trade_no: '2026120922001', charset: 'utf-8' };
  const signBody = (body: Record<string, string>) => {
    const content = Object.keys(body).sort().map((key) => `${key}=${body[key]}`).join('&');
    return crypto.sign('RSA-SHA256', Buffer.from(content, 'utf8'), config.alipay.privateKey).toString('base64');
  };
  const signed = { ...base, sign_type: 'RSA2', sign: signBody(base) };
  assert.deepEqual(verifyPagePayNotify(config, sdk, signed), { ok: true, outTradeNo: 'GBTEST0001' });
  assert.equal(verifyPagePayNotify(config, sdk, { ...signed, total_amount: '0.68' }).ok, false);
  assert.equal(verifyPagePayNotify(config, sdk, { ...signed, sign: signBody({ ...base, total_amount: '0.01' }) }).ok, false);
  assert.equal(verifyPagePayNotify(config, sdk, { ...signed, sign: 'invalid' }).ok, false);
  assert.equal(verifyPagePayNotify(config, sdk, { ...base }).ok, false);
});
