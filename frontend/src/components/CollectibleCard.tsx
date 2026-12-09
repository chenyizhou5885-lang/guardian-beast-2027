import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Image as ImageIcon, Share2 } from 'lucide-react';
import type { BeastCard } from '@/api/contracts';
import { ROLES, ROLE_THEMES } from '@/data/roles';
import { basePath, beastImage } from '@/lib/asset';
import { roleVars } from '@/lib/theme';
import { renderBeastCard, renderBeastLockscreen, renderBeastWallpaper, renderSharePoster } from '@/lib/poster';
import ArtworkDialog, { type Artwork } from './ArtworkDialog';
import EmailDelivery from './EmailDelivery';
import { BrandButton, BrandLink } from './BrandButton';

type Kind = 'card' | 'wallpaper' | 'lockscreen' | 'poster';

export default function CollectibleCard({ card }: { card: BeastCard }) {
  const role = ROLES[card.code];
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [busy, setBusy] = useState<Kind | null>(null);
  const [copied, setCopied] = useState<'own' | 'share' | null>(null);
  const [error, setError] = useState('');
  const ownUrl = `${window.location.origin}${basePath}c/${card.token}`;
  const shareUrl = `${window.location.origin}${basePath}s/${card.shareCode}`;

  const make = async (kind: Kind) => {
    if (busy) return;
    setBusy(kind); setError('');
    try {
      const url = kind === 'card' ? await renderBeastCard(card.code) : kind === 'wallpaper' ? await renderBeastWallpaper(card.code) : kind === 'lockscreen' ? await renderBeastLockscreen(card.code) : await renderSharePoster(card.code, shareUrl);
      setArtwork({ kind, url });
    } catch { setError('图片生成失败，请稍后重试'); }
    finally { setBusy(null); }
  };
  const copy = async (kind: 'own' | 'share') => {
    try { await navigator.clipboard.writeText(kind === 'own' ? ownUrl : shareUrl); setCopied(kind); window.setTimeout(() => setCopied(null), 1600); }
    catch { setError('复制失败，请长按链接手动复制'); }
  };

  return (
    <motion.article className="page-safe mx-auto w-full max-w-[560px] pb-12 pt-7" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} style={roleVars(role.code)}>
      <header className="flex items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div><p className="display-serif text-body">2027 · 本命守护系列</p><p className="mt-1 text-caption text-muted-foreground">{ROLE_THEMES[role.code].label}主题 · 数字潮玩收藏</p></div>
        <p className="display-serif shrink-0 text-label text-[var(--role-accent)]">NO.{role.serial} / 09</p>
      </header>

      <section className="jade-panel mt-5 overflow-hidden rounded-[30px] p-3 sm:p-4">
        <div className="beast-stage relative overflow-hidden rounded-[999px_999px_24px_24px] border border-white/65">
          <div className="reveal-halo absolute inset-10 rounded-full" />
          <img src={beastImage(card.code)} alt={`${role.beast}完整形象`} className="relative aspect-[4/5] w-full object-contain p-5" />
        </div>
        <div className="px-2 pb-4 pt-6 text-center">
          <p className="text-label text-[var(--role-accent)]">守护属性 · {role.name}</p>
          <h1 className="display-serif mt-2 text-title font-semibold tracking-[0.08em]">{role.beast}</h1>
          <p className="mt-3 text-body text-muted-foreground">神话原型 · {role.proto}</p>
          <blockquote className="display-serif text-balance mx-auto mt-6 max-w-[390px] text-heading leading-9 text-[var(--role-accent)]">「{role.blessing}」</blockquote>
          <div className="mt-6 flex flex-wrap justify-center gap-2"><span className="rounded-full border border-[var(--role-accent)]/35 px-3 py-1.5 text-caption text-[var(--role-accent)]">本命守护兽</span><span className="rounded-full border border-border px-3 py-1.5 text-caption text-muted-foreground">2027年度限定</span></div>
        </div>
      </section>

      <section className="mt-8"><h2 className="display-serif text-heading">为什么是它</h2><p className="mt-4 text-body leading-8 text-foreground">{role.why}</p></section>
      <section className="mt-8 border-t border-border/65 pt-7"><h2 className="display-serif text-heading">神兽小传</h2><p className="mt-4 text-body leading-8 text-muted-foreground">{role.lore}</p><div className="mt-5 flex flex-wrap gap-2">{role.keywords.map((keyword) => <span key={keyword} className="rounded-full bg-secondary/75 px-3 py-1.5 text-caption text-secondary-foreground">{keyword}</span>)}</div></section>

      <section className="mt-8 rounded-[26px] border border-border/70 bg-card/45 p-4">
        <h2 className="display-serif px-1 text-heading">把这只神兽带在身边</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <BrandButton onClick={() => make('card')} disabled={busy !== null} className="px-2"><Download size={18} />{busy === 'card' ? '生成中' : '保存神兽卡片'}</BrandButton>
          <BrandButton variant="secondary" onClick={() => make('poster')} disabled={busy !== null} className="px-2"><Share2 size={18} />{busy === 'poster' ? '生成中' : '分享我的神兽'}</BrandButton>
          <BrandButton variant="secondary" onClick={() => make('wallpaper')} disabled={busy !== null} className="px-2"><ImageIcon size={18} />{busy === 'wallpaper' ? '生成中' : '手机壁纸'}</BrandButton>
          <BrandButton variant="secondary" onClick={() => make('lockscreen')} disabled={busy !== null} className="px-2"><ImageIcon size={18} />{busy === 'lockscreen' ? '生成中' : '锁屏壁纸'}</BrandButton>
        </div>
        {error && <p role="alert" className="mt-3 text-center text-label text-destructive">{error}</p>}
      </section>

      <section className="mt-5 rounded-[24px] border border-border/75 p-5">
        <h2 className="display-serif text-heading">我的专属链接</h2><p className="mt-2 text-caption text-muted-foreground">链接即收藏凭证，请复制保存。</p>
        <p className="mt-4 break-all rounded-xl bg-secondary/60 p-3 text-caption leading-6 text-foreground">{ownUrl}</p>
        <BrandButton variant="secondary" onClick={() => copy('own')} className="mt-4 w-full">{copied === 'own' ? <Check size={18} /> : <Copy size={18} />}{copied === 'own' ? '专属链接已复制' : '复制专属链接'}</BrandButton>
        <BrandButton variant="quiet" onClick={() => copy('share')} className="mt-2 w-full">{copied === 'share' ? <Check size={17} /> : <Share2 size={17} />}{copied === 'share' ? '分享链接已复制' : '复制公开分享链接'}</BrandButton>
      </section>

      <EmailDelivery token={card.token} initialEmail={card.email} initialStatus={card.emailStatus} />
      <BrandLink to="/mine" variant="secondary" className="mt-5 w-full">回到我的收藏</BrandLink>
      <ArtworkDialog artwork={artwork} onClose={() => setArtwork(null)} />
    </motion.article>
  );
}
