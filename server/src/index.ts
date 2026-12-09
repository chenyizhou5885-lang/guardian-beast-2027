import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { createApp } from './app';
import { loadConfig } from './config';

export function startServer() {
  const config = loadConfig();
  const context = createApp(config);
  const server = context.app.listen(config.port, () => {
    console.log(`守护神兽 2027 已启动：${config.publicUrl}（支付：${config.payment}/${config.paymentMode}，邮件：${config.emailMode}）`);
  });
  const stopRetry = context.mailer.startRetryLoop();
  const shutdown = () => { stopRetry(); server.close(() => process.exit(0)); };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
  return { ...context, server, stopRetry };
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';
if (entry === import.meta.url) startServer();
