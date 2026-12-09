import { AlipaySdk } from 'alipay-sdk';
import type { Config } from '../config';

/** 订单在本系统与支付宝之间的对账结果。 */
export interface PaymentSnapshot { status: 'paid' | 'pending' | 'closed'; tradeNo?: string }

export interface PaymentProvider {
  readonly name: string;
  /** 返回用户应前往的付款地址。 */
  createPayment(input: { outTradeNo: string; amount: string; subject: string; buyerId: string }): Promise<{ payUrl: string }>;
  /** 主动向支付宝查询，用于回跳轮询、补单与通知丢失后的恢复。 */
  query(input: { outTradeNo: string; buyerId: string }): Promise<PaymentSnapshot>;
}

export function createAlipayClient(config: Config): AlipaySdk {
  return new AlipaySdk({
    appId: config.alipay.appId,
    privateKey: config.alipay.privateKey,
    alipayPublicKey: config.alipay.alipayPublicKey,
    gateway: config.alipay.gateway,
    signType: 'RSA2',
    keyType: 'PKCS8',
  });
}

/** 兼容普通公钥模式与证书模式两种响应结构，SDK 已在 exec 内完成响应验签。 */
export function responseBody(result: { [key: string]: unknown }): Record<string, unknown> {
  const key = Object.keys(result).find((name) => name.endsWith('_response'));
  const body = key ? result[key] : undefined;
  if (!body || typeof body !== 'object') throw new Error('支付宝响应格式异常');
  const data = body as Record<string, unknown>;
  if (String(data.code) !== '10000') throw new Error(`支付宝接口返回失败：${String(data.sub_code ?? data.code ?? '')}`);
  return data;
}
