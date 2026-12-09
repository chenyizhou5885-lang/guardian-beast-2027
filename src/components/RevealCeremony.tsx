import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Role } from '@/data/roles';
import { beastImage } from '@/lib/asset';
import { roleVars } from '@/lib/theme';
import MysteryCard from './MysteryCard';
import { BrandButton } from './BrandButton';

export default function RevealCeremony({ role, onReveal }: { role: Role; onReveal: () => void }) {
  const [revealing, setRevealing] = useState(false);
  const reduceMotion = useReducedMotion();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const begin = () => {
    if (revealing) return;
    if (reduceMotion) { onReveal(); return; }
    setRevealing(true);
    timer.current = window.setTimeout(onReveal, 2500);
  };

  return (
    <motion.section className="page-safe mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[520px] flex-col items-center justify-center py-8 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.02 }} style={roleVars(role.code)}>
      <p className="text-label tracking-[0.12em] text-[var(--role-accent)]">2027 · 本命守护系列</p>
      <h1 className="display-serif mt-3 text-title">{revealing ? '你的2027专属守护神兽' : <>十二道选择，<br />化作一次相遇。</>}</h1>
      <div className="relative mt-7 h-[390px] w-full max-w-[330px]" style={{ perspective: 1200 }}>
        <div className="reveal-halo animate-breathe absolute inset-0 rounded-full" />
        {!revealing ? <motion.button type="button" onClick={begin} aria-label="揭晓我的守护神兽" className="absolute left-1/2 top-2 w-[206px] -translate-x-1/2" initial={{ rotateY: 55, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.65 }}>
          <MysteryCard glow={role.accent} />
        </motion.button> : <motion.div className="beast-stage absolute inset-0 overflow-hidden rounded-[999px_999px_28px_28px] border border-white/70 shadow-2xl" initial={{ rotateY: 85, opacity: 0, scale: 0.94 }} animate={{ rotateY: 0, opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <motion.img src={beastImage(role.code)} alt={`${role.beast}完整形象`} className="h-full w-full object-contain p-4" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35, duration: 0.8 }} />
        </motion.div>}
      </div>
      {revealing ? <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} role="status"><p className="display-serif mt-2 text-title text-[var(--role-accent)]">{role.beast}</p><p className="mt-2 text-body text-muted-foreground">{role.name} · {role.proto}</p></motion.div> : <><BrandButton onClick={begin} className="mt-5 w-full max-w-[330px]">轻触揭晓</BrandButton><p className="mt-3 text-caption text-muted-foreground">柔光散去，迎接你的年度守护</p></>}
    </motion.section>
  );
}
