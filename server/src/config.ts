import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * 运行配置。所有密钥只从环境变量读取，缺失时在启动阶段直接报错，不使用示例值兜底。
 */
export type PaymentProviderName = 'pagepay' | 'nowpay' | 'mock';

export interface Config {
  env: 'development' | 'test' | 'production';
  port: number;
  publicUrl: string;
  dataDir: string;
  dbPath: string;
  price: string;
  productName: string;
  orderTtlMinutes: number;
  payment: PaymentProviderName;
  /** 对用户展示的支付环境：production 才代表真实收款。 */
  paymentMode: 'mock' | 'sandbox' | 'production';
  emailMode: 'smtp' | 'log';
  alipay: { appId: string; privateKey: string; alipayPublicKey: string; gateway: string; sellerId: string; keyType: 'PKCS1' | 'PKCS8' };
  nowpay: { productId: string; skuId: string };
  smtpUrl: string;
  adminToken: string;
  emailFrom: string;
  frontendDist: string;
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`缺少环境变量 ${name}`);
  return value;
}

function cleanUrl(value: string): string {
  return value.replace(/\/+$/, '');
}

/** 沙箱凭据文件（支付宝官方 Skill 生成），从项目实际路径读取，不依赖 cwd。 */
function findSandboxFile(env: NodeJS.ProcessEnv): string | null {
  const explicit = env.ALIPAY_SANDBOX_FILE?.trim();
  if (explicit) return existsSync(explicit) ? explicit : null;
  // 只用模块自身位置定位，不依赖启动目录（cwd 可能随部署方式变化）。
  const roots = [path.resolve(import.meta.dirname, '..'), path.resolve(import.meta.dirname, '../..')];
  for (const root of roots) {
    const candidate = path.join(root, '.alipay-sandbox.json');
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

type SandboxApp = { appId: string; appPrivatePkcsKey: string; alipayPublicKey: string; pid?: string };

/** 只取沙箱配置里的应用凭据，不做任何格式转换；缺失即失败，不回退示例值。 */
function loadSandboxCredentials(file: string): { appId: string; privateKey: string; alipayPublicKey: string; sellerId: string } {
  const raw = JSON.parse(readFileSync(file, 'utf8')) as { appIds?: SandboxApp[] };
  const app = raw.appIds?.[0];
  if (!app?.appId || !app.appPrivatePkcsKey || !app.alipayPublicKey) {
    throw new Error(`沙箱配置缺少必需字段：${file}`);
  }
  return { appId: app.appId, privateKey: app.appPrivatePkcsKey, alipayPublicKey: app.alipayPublicKey, sellerId: app.pid ?? '' };
}

/**
 * 查找构建好的页面目录。服务可能从项目根目录或 server/ 目录启动，两个位置都找一遍。
 * 独立构建的页面在 frontend/dist/output，没有时退回 frontend/dist。
 */
function defaultFrontendDist(): string {
  const roots = [process.cwd(), path.resolve(import.meta.dirname, '../..')];
  for (const root of roots) {
    for (const dir of ['frontend/dist/output', 'frontend/dist']) {
      const candidate = path.join(root, dir);
      if (existsSync(path.join(candidate, 'index.html'))) return candidate;
    }
  }
  return path.join(roots[0], 'frontend/dist');
}

export function loadConfig(env = process.env): Config {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const environment = nodeEnv === 'production' ? 'production' : nodeEnv === 'test' ? 'test' : 'development';
  const dataDir = env.DATA_DIR ?? './data';
  const payment = (env.PAYMENT_PROVIDER ?? 'mock') as PaymentProviderName;
  if (!['pagepay', 'nowpay', 'mock'].includes(payment)) throw new Error(`PAYMENT_PROVIDER 不合法：${payment}`);

  const sandbox = payment !== 'mock' && env.ALIPAY_SANDBOX === 'true';
  if (payment === 'mock' && environment === 'production' && env.ALLOW_MOCK_PAYMENT !== 'true') {
    throw new Error('生产环境不允许模拟支付；如需部署测试站，请显式设置 ALLOW_MOCK_PAYMENT=true 并保留测试环境标识');
  }
  if (payment === 'mock' && environment !== 'development' && env.ALLOW_MOCK_PAYMENT !== 'true') {
    throw new Error('非本地环境使用模拟支付需显式设置 ALLOW_MOCK_PAYMENT=true');
  }

  const sandboxFile = sandbox ? findSandboxFile(env) : null;
  if (sandbox && !sandboxFile) throw new Error('已开启沙箱模式，但找不到 .alipay-sandbox.json（可用 ALIPAY_SANDBOX_FILE 指定）');
  const alipay = payment === 'mock'
    ? { appId: '', privateKey: '', alipayPublicKey: '', gateway: '', sellerId: '', keyType: 'PKCS8' as const }
    : sandbox && sandboxFile
      ? { ...loadSandboxCredentials(sandboxFile), gateway: 'https://openapi-sandbox.dl.alipaydev.com/gateway.do', keyType: 'PKCS1' as const }
      : {
        appId: required('ALIPAY_APP_ID'),
        privateKey: required('ALIPAY_PRIVATE_KEY'),
        alipayPublicKey: required('ALIPAY_PUBLIC_KEY'),
        gateway: env.ALIPAY_GATEWAY?.trim() || 'https://openapi.alipay.com/gateway.do',
        sellerId: env.ALIPAY_SELLER_ID?.trim() ?? '',
        // 非 Java 语言使用 PKCS#1 私钥；如密钥工具导出的确实是 PKCS#8，用 ALIPAY_KEY_TYPE=PKCS8 覆盖。
        keyType: (env.ALIPAY_KEY_TYPE?.trim() === 'PKCS8' ? 'PKCS8' : 'PKCS1') as 'PKCS1' | 'PKCS8',
      };
  const smtpUrl = env.SMTP_URL?.trim() ?? '';
  const emailMode = smtpUrl ? 'smtp' : 'log';
  if (environment === 'production' && emailMode === 'log') {
    throw new Error('生产环境必须配置 SMTP_URL，否则邮件不会真实发出');
  }

  return {
    env: environment,
    port: Number(env.PORT ?? 8787),
    publicUrl: cleanUrl(env.PUBLIC_URL ?? `http://localhost:${env.PORT ?? 8787}`),
    dataDir,
    dbPath: env.DB_PATH ?? `${dataDir}/guardian.sqlite`,
    price: env.PRICE ?? '6.88',
    productName: env.PRODUCT_NAME ?? '守护神兽 2027 · 专属数字收藏卡',
    orderTtlMinutes: Number(env.ORDER_TTL_MINUTES ?? 30),
    payment,
    paymentMode: payment === 'mock' ? 'mock' : sandbox ? 'sandbox' : 'production',
    emailMode,
    alipay,
    nowpay: { productId: payment === 'nowpay' ? required('NOWPAY_PRODUCT_ID') : (env.NOWPAY_PRODUCT_ID ?? ''), skuId: env.NOWPAY_SKU_ID?.trim() ?? '' },
    adminToken: env.ADMIN_TOKEN?.trim() ?? '',
    smtpUrl,
    emailFrom: env.EMAIL_FROM?.trim() || '守护神兽 2027 <no-reply@localhost>',
    frontendDist: env.FRONTEND_DIST ?? defaultFrontendDist(),
  };
}

/** 管理后台/接口都不返回密钥，这里仅输出可公开的状态。 */
export function publicStatus(config: Config) {
  return {
    product: config.productName,
    price: config.price,
    payment_provider: config.payment,
    payment_mode: config.paymentMode,
    email_mode: config.emailMode,
    is_real_money: config.paymentMode === 'production',
  };
}
