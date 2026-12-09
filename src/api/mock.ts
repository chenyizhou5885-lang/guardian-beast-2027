import { QUESTIONS, QUIZ_VERSION } from '@/data/questions';
import { ROLES, isRoleCode, type Role } from '@/data/roles';
import { score } from '@/lib/scoring';
import { beastImage } from '@/lib/asset';
import {
  createId, createToken, findCard, findCardByShareCode, findOrder, findPendingOrder,
  listOrders, readAttempt, saveAttempt, saveCard, saveOrder,
  type BeastCard,
} from './mock-store';
import type { CardResponse, CreateOrderResponse, EmailResponse, GuardianApi, OrderResponse, QuizResponse, SubmitAttemptResponse } from './contracts';

const wait = (ms = 360) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const fail = (message: string): never => { throw new Error(message); };

function demoCard(token: string): BeastCard | null {
  const isRevealDemo = token.startsWith('demo-reveal-');
  const code = token.replace(/^demo-(reveal-)?/, '');
  if (!token.startsWith('demo-') || !isRoleCode(code)) return null;
  return { token, code, createdAt: '2027-01-01T00:00:00.000Z', shareCode: code, status: 'ready', readyAt: 0, revealed: !isRevealDemo };
}

function toOrder(outTradeNo: string): OrderResponse {
  const order = findOrder(outTradeNo);
  if (!order) return fail('订单不存在或已失效');
  return { outTradeNo, status: order.status, token: order.token };
}

export const mockApi: GuardianApi = {
  async getRoles() { await wait(120); return Object.values(ROLES); },
  async getQuiz(): Promise<QuizResponse> { await wait(220); return { version: QUIZ_VERSION, questions: QUESTIONS }; },
  async submitAttempt(answers): Promise<SubmitAttemptResponse> {
    await wait(850);
    const result = score(answers);
    const attempt = { ...result, id: createId('attempt') };
    saveAttempt(attempt);
    return { attemptId: attempt.id, code: result.code, scores: result.scores };
  },
  async createOrder(attemptId): Promise<CreateOrderResponse> {
    await wait(520);
    const attempt = readAttempt();
    if (!attempt || attempt.id !== attemptId) return fail('本次测评已失效，请重新测评');
    const paid = listOrders().find((order) => order.attemptId === attemptId && order.status === 'paid');
    if (paid) return { outTradeNo: paid.outTradeNo, payUrl: 'mock://paid' };
    const existing = findPendingOrder(attemptId);
    const outTradeNo = existing?.outTradeNo ?? createId('order');
    if (!existing) saveOrder({ outTradeNo, attemptId, status: 'pending' });
    return { outTradeNo, payUrl: `mock://pay/${outTradeNo}` };
  },
  async getOrder(outTradeNo) { await wait(420); return toOrder(outTradeNo); },
  async confirmMockPayment(outTradeNo) {
    await wait(900);
    const order = findOrder(outTradeNo);
    if (!order || order.status !== 'pending') return fail('订单已关闭，请重新创建');
    const attempt = readAttempt();
    if (!attempt || attempt.id !== order.attemptId) return fail('找不到本次测评结果');
    const token = createToken();
    const card: BeastCard = {
      token, code: attempt.code, createdAt: new Date().toISOString(),
      shareCode: `${attempt.code}-${token.slice(0, 8)}`, status: 'generating',
      readyAt: Date.now() + 2400, revealed: false,
    };
    saveCard(card);
    saveOrder({ ...order, status: 'paid', token });
    return { outTradeNo, status: 'paid', token };
  },
  async cancelMockPayment(outTradeNo) {
    await wait(180);
    const order = findOrder(outTradeNo);
    if (!order) return fail('订单不存在');
    if (order.status === 'pending') saveOrder({ ...order, status: 'closed' });
    return toOrder(outTradeNo);
  },
  async getCard(token): Promise<CardResponse> {
    await wait(420);
    const demo = demoCard(token);
    if (demo) return { status: 'ready', card: demo, imageUrl: beastImage(demo.code) };
    const card = findCard(token);
    if (!card) return fail('没有找到这张收藏卡，请检查链接是否完整');
    if (card.status === 'generating' && Date.now() >= card.readyAt) {
      const ready = { ...card, status: 'ready' as const };
      saveCard(ready);
      return { status: 'ready', card: ready, imageUrl: beastImage(ready.code) };
    }
    return { status: card.status, card, imageUrl: card.status === 'ready' ? beastImage(card.code) : undefined };
  },
  async retryCard(token) {
    await wait(450);
    const card = findCard(token);
    if (!card) return fail('收藏卡不存在');
    saveCard({ ...card, status: 'generating', readyAt: Date.now() + 1600 });
    return { status: 'generating' };
  },
  async submitEmail(token, email): Promise<EmailResponse> {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('请输入有效的邮箱地址');
    const card = findCard(token) ?? demoCard(token);
    if (!card) return fail('收藏卡不存在');
    if (!token.startsWith('demo-')) saveCard({ ...card, email, emailStatus: 'sending' });
    await wait(900);
    const emailStatus = email.toLowerCase().includes('fail') ? 'failed' as const : 'accepted' as const;
    if (!token.startsWith('demo-')) saveCard({ ...card, email, emailStatus });
    if (emailStatus === 'failed') return fail('模拟邮件发送失败，请稍后重试或复制专属链接');
    return { email, emailStatus };
  },
  async getShareRole(shareCode): Promise<Role> {
    await wait(260);
    const local = findCardByShareCode(shareCode);
    const code = local?.code ?? shareCode.split('-')[0];
    if (!isRoleCode(code)) return fail('这张分享卡不存在或已失效');
    return ROLES[code];
  },
};
