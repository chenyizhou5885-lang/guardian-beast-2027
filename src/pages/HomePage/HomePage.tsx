import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import MysteryCard from '@/components/MysteryCard';
import { BrandButton } from '@/components/BrandButton';

const glows = ['#b99a56', '#8b7fb0', '#c98f9b', '#82a9b2', '#b66d61', '#78a087', '#c7c0ae', '#c88b55', '#82798f'];

function HeroCards({ leaving }: { leaving: boolean }) {
  const reduceMotion = useReducedMotion();
  const transition = { duration: leaving ? 0.42 : 5.8, ease: 'easeInOut' as const };
  return (
    <div className="relative mx-auto h-[252px] w-full max-w-[330px]" aria-label="九张尚未揭晓的神秘守护卡牌">
      <div className="animate-quiet-glow absolute left-1/2 top-20 h-36 w-64 -translate-x-1/2 rounded-full bg-[#9aab8f]/20 blur-3xl" />
      <motion.div className="absolute left-[4px] top-[48px] w-[116px]" initial={{ opacity: 0, x: -20, rotate: -16 }} animate={leaving ? { opacity: 0, x: 74, y: -30, rotate: 0, scale: 0.8 } : { opacity: 0.72, x: 0, y: reduceMotion ? 0 : [0, -6, 0], rotate: -12 }} transition={leaving ? transition : { ...transition, repeat: Infinity, delay: 0.4 }}>
        <MysteryCard glow="#b99a56" />
      </motion.div>
      <motion.div className="absolute right-[4px] top-[48px] w-[116px]" initial={{ opacity: 0, x: 20, rotate: 16 }} animate={leaving ? { opacity: 0, x: -74, y: -30, rotate: 0, scale: 0.8 } : { opacity: 0.72, x: 0, y: reduceMotion ? 0 : [0, -7, 0], rotate: 12 }} transition={leaving ? transition : { ...transition, repeat: Infinity, delay: 1.1 }}>
        <MysteryCard glow="#8b7fb0" />
      </motion.div>
      <motion.div className="absolute left-[calc(50%-71px)] top-0 w-[142px]" initial={{ opacity: 0, y: 20 }} animate={leaving ? { opacity: 0, y: -20, scale: 0.82 } : { opacity: 1, y: reduceMotion ? 0 : [0, -9, 0] }} transition={leaving ? transition : { ...transition, repeat: Infinity }}>
        <MysteryCard glow="#9db497" />
      </motion.div>
      <p className="absolute bottom-0 left-0 right-0 text-center text-caption tracking-[0.12em] text-muted-foreground">九种守护可能，答案尚未揭晓</p>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (leaving) return;
    if (reduceMotion) { navigate('/quiz'); return; }
    setLeaving(true);
    timer.current = window.setTimeout(() => navigate('/quiz'), 430);
  };

  return (
    <div className="page-safe mx-auto max-w-[1180px]">
      <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center py-6 text-center lg:grid lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:text-left">
        <div className="contents lg:block">
          <motion.p className="order-1 text-label tracking-[0.16em] text-primary" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>守护神兽 · 2027 年度限定</motion.p>
          <motion.h1 className="display-serif text-balance order-2 mt-4 text-display font-semibold tracking-[0.015em] lg:mt-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            2027年，<br />哪只神兽会守护你？
          </motion.h1>
          <motion.p className="order-3 mt-4 max-w-[360px] text-body text-muted-foreground lg:mx-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            十二道日常选择，寻找与你同频的年度祝愿。<br />在答案揭晓前，谁都不知道它会是什么模样。
          </motion.p>
          <div className="order-4 mt-5 w-full lg:order-none lg:mt-10"><HeroCards leaving={leaving} /></div>
          <div className="order-5 mt-4 w-full max-w-[350px] lg:mx-0 lg:mt-8">
            <BrandButton onClick={start} disabled={leaving} className="w-full">{leaving ? '正在开启…' : '开启我的测评'}<ArrowRight size={19} /></BrandButton>
            <p className="mt-3 text-caption leading-5 text-muted-foreground">约 2 分钟 · 免费看守护属性 · 无需注册<br />完整数字收藏卡 6.88 元，一次性购买</p>
          </div>
        </div>
      </section>

      <section className="border-t border-border/60 py-12 text-center sm:py-16">
        <p className="display-serif text-heading">九种祝愿，静静等候。</p>
        <p className="mx-auto mt-3 max-w-[420px] text-body text-muted-foreground">它们有不同的颜色、性格与故事。<br />但在此刻，你只需要凭直觉回答自己。</p>
        <div className="mt-7 flex justify-center gap-3" aria-label="九种未知守护可能">{glows.map((glow) => <span key={glow} className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: glow, boxShadow: `0 0 16px ${glow}66` }} />)}</div>
        <BrandButton onClick={start} variant="secondary" className="mt-8">测测我的 2027</BrandButton>
      </section>
    </div>
  );
}
