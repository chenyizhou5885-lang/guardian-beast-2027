import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from './mock';

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

async function settle<T>(promise: Promise<T>): Promise<T> {
  await vi.runAllTimersAsync();
  return promise;
}

describe('订单与收藏卡 Mock 状态机', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal('localStorage', new MemoryStorage());
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('完成创建订单、模拟确认、发卡及生成完成全过程', async () => {
    const attempt = await settle(mockApi.submitAttempt(Array(12).fill(0)));
    const created = await settle(mockApi.createOrder(attempt.attemptId));
    expect(created.payUrl).toContain('mock://pay/');
    expect((await settle(mockApi.getOrder(created.outTradeNo))).status).toBe('pending');
    const paid = await settle(mockApi.confirmMockPayment(created.outTradeNo));
    expect(paid.status).toBe('paid'); expect(paid.token).toBeTruthy();
    const generating = await settle(mockApi.getCard(paid.token!));
    expect(generating.status).toBe('generating');
    await vi.advanceTimersByTimeAsync(2600);
    const ready = await settle(mockApi.getCard(paid.token!));
    expect(ready.status).toBe('ready'); expect(ready.card?.code).toBe('wealth'); expect(ready.card?.revealed).toBe(false);
  });

  it('取消后关闭订单，并拒绝继续确认', async () => {
    const attempt = await settle(mockApi.submitAttempt(Array(12).fill(0)));
    const created = await settle(mockApi.createOrder(attempt.attemptId));
    expect((await settle(mockApi.cancelMockPayment(created.outTradeNo))).status).toBe('closed');
    const confirmation = mockApi.confirmMockPayment(created.outTradeNo);
    const assertion = expect(confirmation).rejects.toThrow('订单已关闭');
    await vi.runAllTimersAsync();
    await assertion;
  });
});
