import crypto from 'node:crypto';

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function randomCode(length: number): string {
  const bytes = crypto.randomBytes(Math.ceil(length * 1.3));
  let out = '';
  // 拒绝采样，避免取模造成字符分布不均
  for (const value of bytes) {
    if (value < 248) out += ALPHABET[value % ALPHABET.length];
    if (out.length === length) return out;
  }
  return randomCode(length);
}

/** 收藏链接令牌：32 位不可猜测，是访问专属页面的唯一凭证。 */
export const newToken = () => randomCode(32);
/** 短分享码，仅用于公开分享页。 */
export const newShareCode = () => randomCode(8);

/** 支付宝要求商户订单号只能含数字、字母、下划线。 */
export const newOrderNo = () => `GB${Date.now().toString(36).toUpperCase()}${randomCode(14)}`.toUpperCase();
export const newAttemptId = () => `att_${randomCode(20)}`;

export const isToken = (value: unknown): value is string => typeof value === 'string' && /^[a-z2-9]{32}$/.test(value);
export const isOrderNo = (value: unknown): value is string => typeof value === 'string' && /^[A-Z0-9_]{8,64}$/.test(value);
export const isShareCode = (value: unknown): value is string => typeof value === 'string' && /^[a-z2-9]{8}$/.test(value);

/** 永不抛错的常量时间比较。 */
export function safeEqual(left: string, right: string): boolean {
  const a = crypto.createHash('sha256').update(left).digest();
  const b = crypto.createHash('sha256').update(right).digest();
  return crypto.timingSafeEqual(a, b) && left.length === right.length;
}

export const isValidEmail = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export const isValidUUID = (value: unknown): value is string => typeof value === 'string' && UUID.test(value);
