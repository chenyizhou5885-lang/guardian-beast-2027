import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.resetModules(); });

describe('真实 API 适配层', () => {
  it('严格使用开发计划的单数接口与字段', async () => {
    vi.stubEnv('VITE_API_MODE', 'real');
    vi.resetModules();
    const payloads = [
      { attempt_id: 'att-1', result_code: 'wealth', scores: { wealth: 36 } },
      { out_trade_no: 'order-1', pay_url: 'https://example.com/pay' },
      { status: 'paid', token: 'token-1' },
      { status: 'ready', code: 'wealth', share_code: 'share-1', card_image_url: '/api/c/token-1.png' },
      { status: 'accepted' },
    ];
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => new Response(JSON.stringify(payloads.shift()), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);
    const { api } = await import('./client');

    await api.submitAttempt(Array(12).fill(0));
    await api.createOrder('att-1');
    await api.getOrder('order-1');
    const card = await api.getCard('token-1');
    const email = await api.submitEmail('token-1', 'test@example.com');

    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual(['/api/attempt', '/api/order', '/api/order/order-1', '/api/card/token-1', '/api/email']);
    expect(card.card?.code).toBe('wealth');
    expect(card.imageUrl).toBe('/api/c/token-1.png');
    expect(email.emailStatus).toBe('accepted');
    expect(JSON.parse(String(fetchMock.mock.calls.at(4)?.[1]?.body))).toEqual({ token: 'token-1', email: 'test@example.com' });
  });
});
