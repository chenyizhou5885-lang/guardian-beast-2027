import type { QuizResult } from './scoring';
import type { RoleCode } from '@/data/roles';

const NS = 'guardian-beast-2027';
const KEYS = { result: `${NS}:result`, cards: `${NS}:cards`, orders: `${NS}:orders`, quiz: `${NS}:quiz` };

export interface StoredAttempt extends QuizResult { id: string }
export type OrderStatus = 'pending' | 'paid' | 'closed' | 'refunding' | 'refunded';
export type CardStatus = 'generating' | 'ready' | 'failed' | 'revoked';
export type EmailStatus = 'sending' | 'accepted' | 'failed';
export interface BeastCard {
  token: string; code: RoleCode; createdAt: string; shareCode: string;
  status: CardStatus; readyAt: number; revealed: boolean;
  email?: string; emailStatus?: EmailStatus;
}
export interface StoredOrder { outTradeNo: string; attemptId: string; status: OrderStatus; token?: string }

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 本地演示在隐私模式下仍可继续当前会话 */ }
}

export const readAttempt = () => read<StoredAttempt | null>(KEYS.result, null);
export const saveAttempt = (attempt: StoredAttempt) => write(KEYS.result, attempt);
export const readQuizAnswers = () => read<Array<number | null>>(KEYS.quiz, []);
export const saveQuizAnswers = (answers: Array<number | null>) => write(KEYS.quiz, answers);
export const clearQuizAnswers = () => write(KEYS.quiz, []);

export const listCards = () => read<BeastCard[]>(KEYS.cards, []);
export function saveCard(card: BeastCard): void {
  write(KEYS.cards, [card, ...listCards().filter((item) => item.token !== card.token)]);
}
export const findCard = (token: string) => listCards().find((card) => card.token === token) ?? null;
export function findCardByShareCode(code: string): BeastCard | null {
  return listCards().find((card) => card.shareCode === code) ?? null;
}

export const listOrders = () => read<StoredOrder[]>(KEYS.orders, []);
export function saveOrder(order: StoredOrder): void {
  write(KEYS.orders, [order, ...listOrders().filter((item) => item.outTradeNo !== order.outTradeNo)]);
}
export const findOrder = (outTradeNo: string) => listOrders().find((order) => order.outTradeNo === outTradeNo) ?? null;
export const findPendingOrder = (attemptId: string) => listOrders().find((order) => order.attemptId === attemptId && order.status === 'pending') ?? null;

export function createToken(): string {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
}
export function createId(prefix: string): string {
  return `${prefix}_${createToken().slice(0, 18)}`;
}
