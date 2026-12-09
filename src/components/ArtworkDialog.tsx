import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Download, X } from 'lucide-react';

export interface Artwork { kind: 'card' | 'wallpaper' | 'lockscreen' | 'poster' | 'preview'; url: string }
const titles = { card: '神兽收藏卡', wallpaper: '手机壁纸', lockscreen: '锁屏壁纸', poster: '分享海报', preview: '免费分享图' };

export default function ArtworkDialog({ artwork, onClose }: { artwork: Artwork | null; onClose: () => void }) {
  const [downloading, setDownloading] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => { setDownloading(false); onClose(); };
  useEffect(() => {
    if (!artwork) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 0);
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setDownloading(false); onClose(); } };
    document.addEventListener('keydown', escape);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', escape); previous?.focus(); };
  }, [artwork, onClose]);

  return (
    <AnimatePresence>
      {artwork && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-md sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div role="dialog" aria-modal="true" aria-label={titles[artwork.kind]} className="max-h-[92svh] w-full overflow-auto rounded-t-[28px] bg-popover p-5 sm:max-w-[430px] sm:rounded-[28px]" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div><h2 className="display-serif text-heading">{titles[artwork.kind]}</h2><p className="mt-1 text-caption text-muted-foreground">手机长按图片保存，电脑可下载</p></div>
              <button ref={closeRef} type="button" onClick={close} aria-label="关闭图片预览" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary"><X size={19} /></button>
            </div>
            <p className="mb-3 flex items-center gap-2 text-label text-primary" role="status"><Check size={17} />图片已生成，可以保存</p>
            <img src={artwork.url} alt={titles[artwork.kind]} className="mx-auto max-h-[60svh] w-auto max-w-full rounded-xl border border-border" />
            <a href={artwork.url} download={`守护神兽2027-${titles[artwork.kind]}.png`} onClick={() => setDownloading(true)} className="brand-button brand-button-primary mt-4 flex w-full"><Download size={18} />{downloading ? '下载已开始' : '下载图片'}</a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
