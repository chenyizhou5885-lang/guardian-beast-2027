import type { Db, CardRow, OrderRow } from './db';
import { ROLE_ORDER, ROLES, isRoleCode, type RoleCode } from '../../frontend/src/data/roles';
import { QUESTIONS } from '../../frontend/src/data/questions';
import { score } from '../../frontend/src/lib/scoring';
import { newAttemptId, newOrderNo, newShareCode, newToken } from './tokens';
import type { PaymentProvider } from './payment/types';
import type { Config } from './config';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export type OrderStatus = OrderRow['status'];

export class GuardianStore {
  constructor(private db: Db, private config: Config, private provider: PaymentProvider) {}

  private log(orderNo: string, source: string, outcome: string, detail = ''): void {
    this.db.prepare('INSERT INTO payment_events(order_no, source, outcome, detail, created_at) VALUES(?,?,?,?,?)')
      .run(orderNo, source, outcome, detail, new Date().toISOString());
  }

  /** 测评计分在服务端完成，与前端共用同一份题目和计分代码。 */
  submitAttempt(answers: unknown): { attempt_id: string; result_code: RoleCode; scores: Record<string, number> } {
    const list = Array.isArray(answers) ? answers : [];
    const picked: number[] = [];
    for (let index = 0; index < QUESTIONS.length; index += 1) {
      const item = list.find((entry) => entry && Number(entry.seq) === index + 1) as { option_id?: unknown } | undefined;
      const optionId = item?.option_id;
      const optionIndex = QUESTIONS[index].options.findIndex((option) => option.id === optionId);
      if (optionIndex < 0) throw new ApiError(400, '答案不完整或选项不合法');
      picked.push(optionIndex);
    }
    const result = score(picked);
    const id = newAttemptId();
    this.db.prepare('INSERT INTO attempts(id, result_code, scores, answers, created_at) VALUES(?,?,?,?,?)')
      .run(id, result.code, JSON.stringify(result.scores), JSON.stringify(picked), result.finishedAt);
    return { attempt_id: id, result_code: result.code, scores: result.scores };
  }

  orderRow(orderNo: string): OrderRow | undefined {
    return this.db.prepare('SELECT * FROM orders WHERE out_trade_no = ?').get(orderNo) as OrderRow | undefined;
  }

  cardRow(token: string): CardRow | undefined {
    return this.db.prepare('SELECT * FROM cards WHERE token = ?').get(token) as CardRow | undefined;
  }

  /** 同一测评结果同时只保留一笔待支付订单；过期订单关闭后才会创建新订单。 */
  async createOrder(attemptId: unknown): Promise<{ out_trade_no: string; pay_url: string }> {
    if (typeof attemptId !== 'string' || attemptId.length > 64) throw new ApiError(400, '测评结果不存在，请重新完成测评');
    const attempt = this.db.prepare('SELECT id, result_code FROM attempts WHERE id = ?').get(attemptId) as { id: string; result_code: string } | undefined;
    if (!attempt) throw new ApiError(400, '测评结果不存在，请重新完成测评');

    const now = Date.now();
    const ttl = this.config.orderTtlMinutes * 60_000;
    const pending = this.db.prepare("SELECT * FROM orders WHERE attempt_id = ? AND status = 'pending'").get(attemptId) as OrderRow | undefined;
    if (pending) {
      if (now - Date.parse(pending.created_at) < ttl) return await this.paymentResponse(pending);
      this.db.prepare("UPDATE orders SET status = 'closed' WHERE out_trade_no = ?").run(pending.out_trade_no);
      this.log(pending.out_trade_no, 'system', 'expired');
    }
    const paid = this.db.prepare("SELECT token FROM orders WHERE attempt_id = ? AND status = 'paid' ORDER BY paid_at DESC LIMIT 1").get(attemptId) as { token: string } | undefined;
    if (paid) throw new ApiError(409, '该测评结果已解锁，请直接打开收藏链接');

    const orderNo = newOrderNo();
    const buyerId = `gb_${attempt.id}`;
    this.db.prepare("INSERT INTO orders(out_trade_no, attempt_id, status, amount, provider, buyer_id, created_at) VALUES(?,?, 'pending', ?, ?, ?, ?)")
      .run(orderNo, attempt.id, this.config.price, this.provider.name, buyerId, new Date().toISOString());
    try {
      const payment = await this.provider.createPayment({ outTradeNo: orderNo, amount: this.config.price, subject: this.config.productName, buyerId });
      this.log(orderNo, 'order', 'created');
      return { out_trade_no: orderNo, pay_url: payment.payUrl };
    } catch (error) {
      this.db.prepare('DELETE FROM orders WHERE out_trade_no = ? AND status = ?').run(orderNo, 'pending');
      this.log(orderNo, 'order', 'create_failed', error instanceof Error ? error.message : String(error));
      throw new ApiError(502, '暂时无法发起支付宝支付，请稍后重试');
    }
  }

  private async paymentResponse(order: OrderRow): Promise<{ out_trade_no: string; pay_url: string }> {
    if (this.provider.name === 'pagepay') return { out_trade_no: order.out_trade_no, pay_url: `${this.config.publicUrl}/pay/redirect/${order.out_trade_no}` };
    if (this.provider.name === 'mock') return { out_trade_no: order.out_trade_no, pay_url: `${this.config.publicUrl}/mock-pay/${order.out_trade_no}` };
    // 即刻收的购买链接默认 30 分钟有效，与订单有效期一致，过期后由上面的逻辑关闭订单并重新获取。
    const payment = await this.provider.createPayment({ outTradeNo: order.out_trade_no, amount: order.amount, subject: this.config.productName, buyerId: order.buyer_id });
    return { out_trade_no: order.out_trade_no, pay_url: payment.payUrl };
  }

  /**
   * 确认到账的唯一入口。条件更新保证一笔订单只会发放一次权益，重复通知、轮询与回跳同时到达也不会重复发卡。
   */
  markPaid(orderNo: string, source: string, tradeNo = ''): CardRow | undefined {
    const order = this.orderRow(orderNo);
    if (!order) return undefined;
    if (order.token) return this.cardRow(order.token);
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const changed = this.db.prepare("UPDATE orders SET status = 'paid', paid_at = ? WHERE out_trade_no = ? AND status = 'pending'")
        .run(new Date().toISOString(), orderNo).changes;
      if (changed !== 1) { this.db.exec('COMMIT'); return this.cardByOrder(orderNo); }
      const code = this.db.prepare('SELECT result_code FROM attempts WHERE id = ?').get(order.attempt_id) as { result_code: string } | undefined;
      if (!code || !isRoleCode(code.result_code)) throw new Error(`订单 ${orderNo} 关联的测评结果不合法`);
      const token = newToken();
      let serialNo = '';
      let shareCode = '';
      for (;;) {
        serialNo = `GB2027-${code.result_code.toUpperCase()}-${this.nextSerial(code.result_code)}`;
        shareCode = newShareCode();
        try {
          this.db.prepare('INSERT INTO cards(token, order_no, code, serial_no, share_code, created_at) VALUES(?,?,?,?,?,?)')
            .run(token, orderNo, code.result_code, serialNo, shareCode, new Date().toISOString());
          break;
        } catch (error) {
          if (String((error as Error).message).includes('share_code')) continue; // 分享码极小概率重复，重新生成
          throw error;
        }
      }
      this.db.prepare("UPDATE orders SET token = ? WHERE out_trade_no = ?").run(token, orderNo);
      this.db.prepare('INSERT INTO payment_events(order_no, source, outcome, detail, created_at) VALUES(?,?,?,?,?)')
        .run(orderNo, source, 'paid', tradeNo, new Date().toISOString());
      this.db.exec('COMMIT');
      return this.cardRow(token);
    } catch (error) {
      this.db.exec('ROLLBACK');
      this.log(orderNo, source, 'grant_failed', error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  private nextSerial(code: string): string {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM cards WHERE code = ?').get(code) as { n: number };
    return String(row.n + 1).padStart(5, '0');
  }

  private cardByOrder(orderNo: string): CardRow | undefined {
    const row = this.db.prepare('SELECT token FROM cards WHERE order_no = ?').get(orderNo) as { token: string } | undefined;
    return row ? this.cardRow(row.token) : undefined;
  }

  private close(orderNo: string): void {
    this.db.prepare("UPDATE orders SET status = 'closed' WHERE out_trade_no = ? AND status = 'pending'").run(orderNo);
    this.db.prepare("UPDATE cards SET email_status = 'failed', email_error = '订单已关闭' WHERE order_no = ? AND email_status = 'pending'").run(orderNo);
  }

  /** 查询订单；待支付订单会向支付宝核对一次，防止通知丢失导致已付款未到账。 */
  async getOrder(orderNo: string, source = 'query'): Promise<{ out_trade_no: string; status: OrderStatus; token?: string }> {
    const order = this.orderRow(orderNo);
    if (!order) throw new ApiError(404, '订单不存在');
    if (order.status === 'pending') {
      if (Date.parse(order.created_at) + this.config.orderTtlMinutes * 60_000 < Date.now()) {
        // 过期前仍向支付宝核对一次：用户可能已在收银台完成付款。
        await this.reconcile(order, source);
        if (this.orderRow(orderNo)!.status === 'pending') this.close(orderNo);
      } else {
        await this.reconcile(order, source);
      }
    }
    const fresh = this.orderRow(orderNo)!;
    return { out_trade_no: fresh.out_trade_no, status: fresh.status, token: fresh.token ?? undefined };
  }

  private async reconcile(order: OrderRow, source: string): Promise<void> {
    try {
      const snapshot = await this.provider.query({ outTradeNo: order.out_trade_no, buyerId: order.buyer_id });
      if (snapshot.status === 'paid') this.markPaid(order.out_trade_no, source, snapshot.tradeNo);
      else if (snapshot.status === 'closed') this.close(order.out_trade_no);
    } catch (error) {
      // 查询失败不改变订单状态，保留待支付，由后续轮询或异步通知恢复。
      this.log(order.out_trade_no, source, 'query_failed', error instanceof Error ? error.message : String(error));
    }
  }

  /** 支付宝异步通知：验签与字段核对通过后才确认到账。 */
  async handleNotify(body: Record<string, string>, verify: (body: Record<string, string>) => { ok: boolean; outTradeNo?: string; reason?: string }): Promise<string> {
    const verdict = verify(body ?? {});
    if (!verdict.ok || !verdict.outTradeNo || !this.orderRow(verdict.outTradeNo)) {
      if (verdict.outTradeNo) this.log(verdict.outTradeNo, 'notify', 'rejected', verdict.reason ?? '');
      return 'failure';
    }
    this.markPaid(verdict.outTradeNo, 'notify');
    return 'success';
  }

  setEmailState(token: string, email: string, status: CardRow['email_status'], attempts?: number, error: string | null = null): void {
    this.db.prepare('UPDATE cards SET email = ?, email_status = ?, email_attempts = COALESCE(?, email_attempts), email_error = ? WHERE token = ?')
      .run(email, status, attempts ?? null, error, token);
  }

  roleSummary() {
    return ROLE_ORDER.map((code) => ({ code, name: ROLES[code].name }));
  }
}
