import { QUESTIONS } from '@/data/questions';
import type { Role, RoleCode } from '@/data/roles';
import type { ScoreMap } from '@/lib/scoring';
import { findCard } from '@/lib/store';
import { basePath } from '@/lib/asset';
import { mockApi } from './mock';
import type { BeastCard, CardResponse, CardStatus, CreateOrderResponse, GuardianApi, OrderResponse } from './contracts';

/** 独立部署时默认同源；需要分离域名时用 VITE_API_BASE 指定完整地址。 */
const apiBase = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/+$/, '') ?? `${basePath}api`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await response.json().catch(() => ({})) as { code?: number; message?: string; data?: T } & T;
  if (!response.ok || (typeof body.code === 'number' && body.code !== 0)) throw new Error(body.message || '网络请求失败，请稍后重试');
  return body.data !== undefined ? body.data : body;
}

interface RawCard {
  token?: string; code: RoleCode; created_at?: string; share_code: string;
  email?: string; email_status?: BeastCard['emailStatus'];
}
function mapCard(raw: RawCard, status: CardStatus, requestedToken: string): BeastCard {
  const token = raw.token ?? requestedToken;
  const local = findCard(token);
  return {
    token, code: raw.code, createdAt: raw.created_at ?? local?.createdAt ?? new Date().toISOString(), shareCode: raw.share_code,
    status, readyAt: local?.readyAt ?? 0, revealed: local?.revealed ?? false,
    email: raw.email, emailStatus: raw.email_status,
  };
}

const realApi: GuardianApi = {
  async getRoles() {
    const data = await request<{ roles: Role[] }>('/roles');
    return data.roles;
  },
  async getQuiz() { return request('/quiz'); },
  async submitAttempt(answers) {
    const data = await request<{ attempt_id: string; result_code: RoleCode; scores: ScoreMap }>('/attempt', {
      method: 'POST', body: JSON.stringify({ answers: answers.map((choice, seq) => ({ seq: seq + 1, option_id: QUESTIONS[seq].options[choice].id })) }),
    });
    return { attemptId: data.attempt_id, code: data.result_code, scores: data.scores };
  },
  async createOrder(attemptId): Promise<CreateOrderResponse> {
    const data = await request<{ out_trade_no: string; pay_url: string }>('/order', { method: 'POST', body: JSON.stringify({ attempt_id: attemptId }) });
    return { outTradeNo: data.out_trade_no, payUrl: data.pay_url };
  },
  async getOrder(outTradeNo): Promise<OrderResponse> {
    const data = await request<{ out_trade_no?: string; status: OrderResponse['status']; token?: string }>(`/order/${encodeURIComponent(outTradeNo)}`);
    return { outTradeNo: data.out_trade_no ?? outTradeNo, status: data.status, token: data.token };
  },
  async getCard(token): Promise<CardResponse> {
    const data = await request<{ status: CardStatus; card?: RawCard; code?: RoleCode; created_at?: string; share_code?: string; email?: string; email_status?: BeastCard['emailStatus']; card_image_url?: string }>(`/card/${encodeURIComponent(token)}`);
    const raw = data.card ?? (data.code && data.share_code ? { token, code: data.code, created_at: data.created_at, share_code: data.share_code, email: data.email, email_status: data.email_status } : undefined);
    return { status: data.status, card: raw ? mapCard(raw, data.status, token) : undefined, imageUrl: data.card_image_url };
  },
  async retryCard(token) { return request<CardResponse>(`/card/${encodeURIComponent(token)}/retry`, { method: 'POST' }); },
  async submitEmail(token, email) {
    const data = await request<{ status: 'sending' | 'accepted' | 'failed' }>('/email', { method: 'POST', body: JSON.stringify({ token, email }) });
    return { email, emailStatus: data.status };
  },
  async getShareRole(shareCode) { return request(`/role/${encodeURIComponent(shareCode)}`); },
  async confirmMockPayment() { throw new Error('真实接口模式不提供模拟支付'); },
  async cancelMockPayment() { throw new Error('真实接口模式不提供模拟取消'); },
};

export interface EnvironmentInfo { payment_mode: 'mock' | 'sandbox' | 'production'; email_mode: 'smtp' | 'log'; is_real_money: boolean }

/** 当前运行环境：只有 is_real_money 为 true 才代表真实收款与真实发信。 */
export async function fetchEnvironment(): Promise<EnvironmentInfo> {
  if (import.meta.env.VITE_API_MODE !== 'real') return { payment_mode: 'mock', email_mode: 'log', is_real_money: false };
  return request<EnvironmentInfo>('/config');
}

export const api: GuardianApi = import.meta.env.VITE_API_MODE === 'real' ? realApi : mockApi;
export const isMockApi = api === mockApi;
