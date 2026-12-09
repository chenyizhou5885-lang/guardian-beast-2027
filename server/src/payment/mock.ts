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
    // 测试模式下的退款/关闭只做本地状态演示，绝不代表真实资金动作。
    async refund({ outTradeNo, outRequestNo, amount }) {
      if (!paid.has(outTradeNo)) return { status: 'failed' as const, refundNo: outRequestNo, amount };
      paid.delete(outTradeNo);
      return { status: 'refunded' as const, refundNo: outRequestNo, amount };
    },
    async refundQuery({ outRequestNo }: { outTradeNo: string; outRequestNo: string }) {
      return { status: 'refunded' as const, refundNo: outRequestNo };
    },
    async close({ outTradeNo }) {
      paid.delete(outTradeNo);
      return { closed: true };
    },
  };
}
