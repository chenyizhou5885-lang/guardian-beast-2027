import type { PaymentProvider } from './types';

export interface MockProvider extends PaymentProvider { confirm(outTradeNo: string): void; cancel(outTradeNo: string): void }

/**
 * 仅用于本地联调与明确标注的测试站。config.loadConfig 已保证生产环境默认拒绝该实现。
 * 它不会产生任何真实收款，付款页会明确显示「模拟支付」。
 */
export function createMockProvider(publicUrl: string): MockProvider {
  const paid = new Set<string>();
  return {
    name: 'mock',
    async createPayment({ outTradeNo }) {
      return { payUrl: `${publicUrl}/mock-pay/${outTradeNo}` };
    },
    async query({ outTradeNo }) {
      return paid.has(outTradeNo) ? { status: 'paid' } : { status: 'pending' };
    },
    confirm(outTradeNo: string) { paid.add(outTradeNo); },
    cancel(outTradeNo: string) { paid.delete(outTradeNo); },
  };
}
