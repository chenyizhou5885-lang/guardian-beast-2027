import nodemailer from 'nodemailer';
import { ROLES } from '../../frontend/src/data/roles';
import type { Config } from './config';
import { ApiError, type GuardianStore } from './store';

const MAX_ATTEMPTS = 3;

export interface CardEmailInput { token: string; code: keyof typeof ROLES; serialNo: string; shareCode: string }

/**
 * 邮件交付：SMTP 由第三方邮件服务提供。发送失败会记录原因并允许重试，
 * 只有邮件服务明确受理后才返回 accepted。
 */
export class Mailer {
  private transport: nodemailer.Transporter | null = null;
  private failed: Array<{ token: string; email: string }> = [];

  constructor(private config: Config, private store: GuardianStore) {
    if (config.emailMode === 'smtp') this.transport = nodemailer.createTransport(config.smtpUrl);
  }

  /** 用户提交邮箱，或为已受理的同一地址重复提交（幂等）。 */
  async sendCardEmail(token: string, email: string): Promise<{ status: 'accepted' | 'failed'; email: string }> {
    const card = this.store.cardRow(token);
    if (!card) throw new ApiError(404, '收藏卡不存在');
    const target = email.trim().toLowerCase();
    if (card.email_status === 'accepted' && card.email === target) return { status: 'accepted', email: target };
    this.store.setEmailState(token, target, 'pending', card.email_attempts + 1);
    const outcome = await this.deliver(card.token, target);
    if (!outcome.ok) {
      this.store.setEmailState(token, target, 'failed', undefined, outcome.reason);
      this.failed.push({ token, email: target });
      throw new ApiError(502, '邮件暂未寄出，请稍后重试');
    }
    this.store.setEmailState(token, target, 'accepted');
    return { status: 'accepted', email: target };
  }

  private async deliver(token: string, email: string): Promise<{ ok: true } | { ok: false; reason: string }> {
    const card = this.store.cardRow(token);
    if (!card) return { ok: false, reason: '收藏卡不存在' };
    const role = ROLES[card.code as keyof typeof ROLES];
    const link = `${this.config.publicUrl}/c/${token}`;
    const subject = `你的 2027 守护神兽「${role.beast}」已寄到`;
    const text = [
      `这是属于你的 2027 年度守护神兽：${role.beast} · ${role.name}（编号 ${card.serial_no}）。`,
      '', '专属收藏页面：', link, '',
      '请妥善保存这封邮件，链接随时可以重新打开。',
      '', `—— ${this.config.productName}`,
    ].join('\n');
    const html = `<div style="font-family:-apple-system,'PingFang SC','Noto Sans SC',sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#272923;background:#f3f0e9;border-radius:24px">
      <p style="margin:0;font-size:14px;color:#6b6f66">2027 年度守护神兽</p>
      <h1 style="margin:8px 0 4px;font-size:26px">${role.beast} · ${role.name}</h1>
      <p style="margin:0;font-size:13px;color:#6b6f66">编号 ${card.serial_no}</p>
      <p style="margin:24px 0;font-size:15px;line-height:1.8">你的专属收藏页面已生成，点击下方按钮随时回来看看它。</p>
      <a href="${link}" style="display:inline-block;padding:14px 28px;border-radius:999px;background:#465147;color:#fff;text-decoration:none;font-size:15px">查看我的守护神兽</a>
      <p style="margin:24px 0 0;font-size:12px;color:#6b6f66;word-break:break-all">若按钮无法点击，请复制此链接到浏览器打开：<br>${link}</p>
    </div>`;
    if (!this.transport) {
      console.log(`[email:log] to=${email} subject=${subject} link=${link}`);
      return { ok: true };
    }
    try {
      await this.transport.sendMail({ from: this.config.emailFrom, to: email, subject, text, html });
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message.slice(0, 300) : String(error) };
    }
  }

  /** 失败重试：每分钟一次，最多 3 次，超过后保留失败状态等待用户手动重试。 */
  startRetryLoop(): () => void {
    const timer = setInterval(() => {
      void this.retryFailed();
    }, 60_000);
    return () => clearInterval(timer);
  }

  private async retryFailed(): Promise<void> {
    const queue = this.failed.splice(0);
    for (const item of queue) {
      const card = this.store.cardRow(item.token);
      if (!card || card.email_status !== 'failed' || card.email_attempts >= MAX_ATTEMPTS) continue;
      const outcome = await this.deliver(item.token, item.email);
      if (outcome.ok) this.store.setEmailState(item.token, item.email, 'accepted');
      else {
        this.store.setEmailState(item.token, item.email, 'failed', undefined, outcome.reason);
        this.failed.push(item);
      }
    }
  }
}
