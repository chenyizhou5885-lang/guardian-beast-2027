import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, RefreshCw, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { isMockApi } from '@/api/client';
import { ROLES } from '@/data/roles';
import { basePath, silhouetteImage } from '@/lib/asset';
import { roleVars } from '@/lib/theme';
import { renderPreviewPoster } from '@/lib/poster';
import { readAttempt } from '@/lib/store';
import ArtworkDialog, { type Artwork } from '@/components/ArtworkDialog';
import { BrandButton, BrandLink } from '@/components/BrandButton';

export default function ResultPage() {
  const navigate = useNavigate();
  const [attempt] = useState(() => readAttempt());
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!attempt) return (
    <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">你的守护还在等你</p><p className="mt-3 text-body text-muted-foreground">完成十二道选择，才能找到与你同频的年度祝愿。</p><BrandLink to="/quiz" className="mt-7">开始测评</BrandLink></div>
  );

  const role = ROLES[attempt.code];
  const makePreview = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try { setArtwork({ kind: 'preview', url: await renderPreviewPoster(role.code, `${window.location.origin}${basePath}`) }); }
    catch { setError('分享图生成失败，请稍后重试'); }
    finally { setBusy(false); }
  };

  return (
    <div className="page-safe mx-auto w-full max-w-[560px] pb-12 pt-8" style={roleVars(role.code)}>
      <section className="text-center">
        <p className="text-label tracking-[0.12em] text-muted-foreground">你的 2027 年度守护属性</p>
        <motion.h1 className="display-serif mt-3 text-title font-semibold tracking-[0.14em] text-[var(--role-accent)]" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}>{role.name}</motion.h1>
        <div className="beast-stage relative mx-auto mt-6 h-[310px] w-full max-w-[350px] overflow-hidden rounded-[999px_999px_28px_28px] border border-white/60 shadow-xl">
          <div className="reveal-halo animate-breathe absolute inset-5 rounded-full" />
          <div className="absolute inset-x-8 top-10 h-56 rounded-full border border-[var(--role-accent)]/20" />
          <motion.img src={silhouetteImage(role.code)} alt="尚未揭晓的神兽剪影" className="absolute inset-0 h-full w-full object-contain p-8 opacity-75" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 0.75, scale: 1, y: [0, -4, 0] }} transition={{ opacity: { duration: 0.7 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }} />
          <div className="absolute bottom-6 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--role-accent)]/30 bg-card/90 text-[var(--role-accent)] shadow-lg" aria-label="完整形象待解锁">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
          </div>
        </div>
        <h2 className="display-serif mt-7 text-heading">有一只神兽，与你同频。</h2>
        <p className="mt-3 text-body leading-7 text-muted-foreground">「{role.blessing}」</p>
      </section>

      <section className="mt-8 border-y border-border/70 py-7">
        <p className="text-label font-medium text-[var(--role-accent)]">属于你的 2027</p>
        <div className="mt-4 space-y-3">{role.reading.map((line) => <p key={line} className="text-body leading-7 text-foreground">{line}</p>)}</div>
      </section>

      <section className="jade-panel mt-7 rounded-[28px] p-5 text-center sm:p-6">
        <p className="text-label text-muted-foreground">2027 · 本命守护系列</p>
        <h2 className="display-serif mt-3 text-heading">迎接你的专属守护神兽</h2>
        <p className="mt-3 text-body text-muted-foreground">完整神兽形象、年度祝福、专属解读与数字收藏卡。</p>
        <div className="mt-6 grid grid-cols-3 gap-2 border-y border-border/65 py-5 text-label text-foreground">
          <div><span className="display-serif mx-auto block text-heading text-[var(--role-accent)]">形</span><span className="mt-2 block">完整形象</span></div>
          <div className="border-x border-border/65"><span className="display-serif mx-auto block text-heading text-[var(--role-accent)]">祝</span><span className="mt-2 block">专属解读</span></div>
          <div><span className="display-serif mx-auto block text-heading text-[var(--role-accent)]">藏</span><span className="mt-2 block">数字收藏卡</span></div>
        </div>
        <BrandButton onClick={() => navigate('/pay')} className="mt-6 w-full px-3">6.88元 · 收下我的守护神兽<ArrowRight size={18} /></BrandButton>
        <p className="mt-3 text-caption text-muted-foreground">{isMockApi ? '一次性购买 · 非订阅 · 体验版为模拟支付，不会扣款' : '一次性购买 · 非订阅 · 支付宝收款，支付成功后立即揭晓'}</p>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <BrandButton variant="secondary" onClick={makePreview} disabled={busy}><Share2 size={17} />{busy ? '正在生成' : '分享我的属性'}</BrandButton>
        <BrandLink to="/quiz" variant="secondary"><RefreshCw size={17} />重新测一次</BrandLink>
      </div>
      {error && <p role="alert" className="mt-3 text-center text-label text-destructive">{error}</p>}
      <ArtworkDialog artwork={artwork} onClose={() => setArtwork(null)} />
    </div>
  );
}
