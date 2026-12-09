import type { QuizQuestion } from '@/data/questions';
import type { Role, RoleCode } from '@/data/roles';
import type { BeastCard, CardStatus, EmailStatus, OrderStatus, ScoreMap } from './types';

export type { BeastCard, CardStatus, EmailStatus, OrderStatus, ScoreMap, StoredAttempt } from './types';

export interface QuizResponse { version: string; questions: QuizQuestion[] }
export interface SubmitAttemptResponse { attemptId: string; code: RoleCode; scores: ScoreMap }
export interface CreateOrderResponse { outTradeNo: string; payUrl: string }
export interface OrderResponse { outTradeNo: string; status: OrderStatus; token?: string }
export interface CardResponse { status: CardStatus; card?: BeastCard; imageUrl?: string }
export interface EmailResponse { email: string; emailStatus: EmailStatus }

export interface GuardianApi {
  getRoles(): Promise<Role[]>;
  getQuiz(): Promise<QuizResponse>;
  submitAttempt(answers: number[]): Promise<SubmitAttemptResponse>;
  createOrder(attemptId: string): Promise<CreateOrderResponse>;
  getOrder(outTradeNo: string): Promise<OrderResponse>;
  getCard(token: string): Promise<CardResponse>;
  retryCard(token: string): Promise<CardResponse>;
  submitEmail(token: string, email: string): Promise<EmailResponse>;
  getShareRole(shareCode: string): Promise<Role>;
  confirmMockPayment(outTradeNo: string): Promise<OrderResponse>;
  cancelMockPayment(outTradeNo: string): Promise<OrderResponse>;
}
