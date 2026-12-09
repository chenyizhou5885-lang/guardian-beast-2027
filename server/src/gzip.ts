import zlib from 'node:zlib';
import type express from 'express';

/** 只有文本类响应值得压缩；图片/字体本身已是压缩格式，再压反而变大。 */
const COMPRESSIBLE = /^(?:text\/|application\/(?:javascript|json|xml|xhtml\+xml|manifest\+json)|image\/svg\+xml)/i;
const MIN_BYTES = 1024;

interface CacheEntry { gzip: Buffer; sourceLength: number }
const cache = new Map<string, CacheEntry>();
const CACHE_LIMIT = 60;

function cacheKey(req: express.Request, length: number): string {
  // 静态资源文件名带内容哈希，可长期复用；index.html 等内容变化会改变长度，因此把长度纳入键。
  return `${req.originalUrl}|${length}`;
}

/**
 * 极简 gzip 中间件：不引入额外依赖，缓冲整个响应后一次性压缩。
 * 本项目的静态资源都很小（最大约 460KB），缓冲成本可忽略，换来移动网络下数倍的加载提升。
 */
export function gzipResponses(): express.RequestHandler {
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { next(); return; }
    if (!/\bgzip\b/i.test(String(req.headers['accept-encoding'] ?? ''))) { next(); return; }

    const chunks: Buffer[] = [];
    let ended = false;
    const origEnd = res.end.bind(res);

    // 先接管写操作，等响应完整后再决定是否压缩；未压缩时也走同一条出口，避免丢数据。
    (res as unknown as { write: Function }).write = ((chunk: unknown, encoding?: unknown): boolean => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string, typeof encoding === 'string' ? encoding as BufferEncoding : 'utf8'));
      return true;
    }) as express.Response['write'];

    res.end = ((chunk?: unknown, encoding?: unknown, callback?: unknown): express.Response => {
      if (ended) return res;
      ended = true;
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string, typeof encoding === 'string' ? encoding as BufferEncoding : 'utf8'));
      }
      const finish = typeof chunk === 'function' ? chunk as () => void : typeof encoding === 'function' ? encoding as () => void : typeof callback === 'function' ? callback as () => void : undefined;
      const payload = Buffer.concat(chunks);
      const type = String(res.getHeader('Content-Type') ?? '');
      const compressible = res.statusCode === 200 && payload.length >= MIN_BYTES && COMPRESSIBLE.test(type);

      if (!compressible) {
        res.setHeader('Content-Length', String(payload.length));
        origEnd(payload, finish);
        return res;
      }

      const key = cacheKey(req, payload.length);
      let entry = cache.get(key);
      if (!entry) {
        entry = { gzip: zlib.gzipSync(payload, { level: 6 }), sourceLength: payload.length };
        if (cache.size >= CACHE_LIMIT) cache.clear();
        cache.set(key, entry);
      }
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(entry.gzip.length));
      origEnd(entry.gzip, finish);
      return res;
    }) as express.Response['end'];

    next();
  };
}
