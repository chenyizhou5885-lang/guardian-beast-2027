import { createAlipayClient, responseBody, type PaymentProvider, type PaymentSnapshot } from './types';
import { ApiError } from '../store';
import type { Config } from '../config';

/**
 * Vibe Pay｜智能收款套件（即刻收）直连模式。
 * 用户在支付宝托管购买页付款，返回后以 purchase.consult 的访问决策为准，不依赖异步通知。
 * 每个测评结果对应一个独立的外部买家标识，因此一次购买只解锁该次测评的神兽。
 */
export function createNowPayProvider(config: Config): PaymentProvider {
  const sdk = createAlipayClient(config);
  const outProductId = config.nowpay.productId;

  return {
    name: 'nowpay',
    async createPayment({ outTradeNo, buyerId }) {
      const result = await sdk.exec('alipay.aipay.nowpaydirect.purchase.create', {
        bizContent: {
          out_request_no: `p_${outTradeNo}`,
          out_product_id: outProductId,
          external_buyer_id: buyerId,
          ...(config.nowpay.skuId ? { sku_id: config.nowpay.skuId } : {}),
          callback_url: `${config.publicUrl}/api/pay/return?out_trade_no=${encodeURIComponent(outTradeNo)}`,
        },
      });
      const data = responseBody(result);
      const purchaseUrl = data.purchase_url;
      if (typeof purchaseUrl !== 'string' || !/^https:\/\//.test(purchaseUrl)) throw new Error('支付宝未返回购买链接');
      return { payUrl: purchaseUrl };
    },
    async query({ outTradeNo, buyerId }) {
      const result = await sdk.exec('alipay.aipay.nowpaydirect.purchase.consult', {
        bizContent: { out_product_id: outProductId, external_buyer_id: buyerId },
      });
      const data = responseBody(result);
      const decision = String(data.decision ?? '');
      if (decision === 'ALLOW') return { status: 'paid', tradeNo: outTradeNo };
      // PURCHASE_REQUIRED / DENY 都不改变本地订单，DENY 期间保持待支付，由订单有效期兜底关闭。
      return { status: 'pending' };
    },
    // 即刻收直连模式的商品为一口价买断，退款与关单走支付宝商家后台人工处理，代码中不伪造成功。
    async refund() {
      throw new ApiError(501, '即刻收直连模式的订单请在支付宝商家后台发起退款');
    },
    async refundQuery() {
      throw new ApiError(501, '即刻收直连模式的退款请到支付宝商家后台查询');
    },
    async close() {
      throw new ApiError(501, '即刻收直连模式的订单由支付宝托管页管理，不支持服务端关单');
    },
  };
}
