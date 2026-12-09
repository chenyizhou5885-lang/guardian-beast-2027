import { createAlipayClient, responseBody, type PaymentProvider, type PaymentSnapshot } from './types';

/** SDK 新版把业务字段展开成驼峰（tradeStatus / fundChange），旧文档是下划线；两种都读。 */
function pick(data: Record<string, unknown>, name: string): unknown {
  const camel = name.replace(/_([a-z])/g, (_m, c: string) => c.toUpperCase());
  return data[name] !== undefined ? data[name] : data[camel];
}
import type { Config } from '../config';

/**
 * Vibe Pay｜基础收款能力：alipay.trade.page.pay（统一收单下单并支付页面接口）。
 * 付款页由 sdk.pageExec 生成表单，异步通知必须验签后再核对订单。
 */
export function createPagePayProvider(config: Config): PaymentProvider {
  const sdk = createAlipayClient(config);

  return {
    name: 'pagepay',
    async createPayment({ outTradeNo }) {
      // 这里只生成跳转地址；签名表单在用户到达时由 buildPayForm 即时生成。
      return { payUrl: `${config.publicUrl}/pay/redirect/${outTradeNo}` };
    },
    async query({ outTradeNo }) {
      const result = await sdk.exec('alipay.trade.query', { bizContent: { out_trade_no: outTradeNo } });
      const data = responseBody(result);
      const tradeStatus = String(pick(data, 'trade_status') ?? '');
      const rawTradeNo = pick(data, 'trade_no');
      const tradeNo = rawTradeNo === undefined ? undefined : String(rawTradeNo);
      if (tradeStatus === 'TRADE_SUCCESS' || tradeStatus === 'TRADE_FINISHED') return { status: 'paid', tradeNo };
      if (tradeStatus === 'TRADE_CLOSED') return { status: 'closed' };
      return { status: 'pending', tradeNo };
    },
    async refund({ outTradeNo, outRequestNo, amount, reason }) {
      const result = await sdk.exec('alipay.trade.refund', {
        bizContent: {
          out_trade_no: outTradeNo,
          refund_amount: amount,
          out_request_no: outRequestNo,
          ...(reason ? { refund_reason: reason } : {}),
        },
      });
      const data = responseBody(result);
      // fund_change=Y 才通常代表发生资金变化；N 或缺失时必须用同一 out_request_no 走退款查询确认。
      if (String(pick(data, 'fund_change') ?? '') === 'Y') return { status: 'refunded', refundNo: String(pick(data, 'trade_no') ?? '') || undefined, amount };
      return { status: 'pending', refundNo: outRequestNo, amount };
    },
    async refundQuery({ outTradeNo, outRequestNo }) {
      const result = await sdk.exec('alipay.trade.fastpay.refund.query', {
        bizContent: { out_trade_no: outTradeNo, out_request_no: outRequestNo },
      });
      const data = responseBody(result);
      const refundStatus = String(pick(data, 'refund_status') ?? '');
      const rawAmount = pick(data, 'refund_amount');
      const amount = rawAmount === undefined ? undefined : String(rawAmount);
      if (refundStatus === 'REFUND_SUCCESS') return { status: 'refunded', refundNo: outRequestNo, amount };
      if (refundStatus) return { status: 'pending', refundNo: outRequestNo, amount };
      return { status: 'failed', refundNo: outRequestNo, amount };
    },
    async close({ outTradeNo }) {
      const result = await sdk.exec('alipay.trade.close', { bizContent: { out_trade_no: outTradeNo } });
      responseBody(result);
      return { closed: true };
    },
  };
}

export type PayFormInput = {
  outTradeNo: string; amount: string; subject: string; returnUrl: string; notifyUrl: string; timeoutExpress: string;
};

/** 页面跳转类接口必须使用 pageExec，返回自动提交的表单 HTML。 */
export function buildPayForm(config: Config, input: PayFormInput): string {
  return createAlipayClient(config).pageExec('alipay.trade.page.pay', 'POST', {
    bizContent: {
      out_trade_no: input.outTradeNo,
      total_amount: input.amount,
      subject: input.subject,
      product_code: 'FAST_INSTANT_TRADE_PAY',
      time_expire: input.timeoutExpress,
    },
    returnUrl: input.returnUrl,
    notifyUrl: input.notifyUrl,
  });
}

export type NotifyVerdict = { ok: true; outTradeNo: string } | { ok: false; reason: string };

/** 异步通知：先验签，再核对 app_id、金额、收款方与订单号。 */
export function verifyPagePayNotify(config: Config, sdk: AlipaySdkLike, body: Record<string, string>): NotifyVerdict {
  let signed: boolean;
  try { signed = sdk.checkNotifySign(body); } catch { signed = false; }
  if (!signed) return { ok: false, reason: '验签失败' };
  if (body.app_id !== config.alipay.appId) return { ok: false, reason: 'app_id 不匹配' };
  if (config.alipay.sellerId && body.seller_id !== config.alipay.sellerId) return { ok: false, reason: '收款方不匹配' };
  if (Number(body.total_amount) !== Number(config.price)) return { ok: false, reason: '金额不匹配' };
  if (body.trade_status !== 'TRADE_SUCCESS' && body.trade_status !== 'TRADE_FINISHED') return { ok: false, reason: `交易状态为 ${body.trade_status}` };
  return { ok: true, outTradeNo: body.out_trade_no };
}

interface AlipaySdkLike { checkNotifySign(postData: Record<string, string>): boolean }
