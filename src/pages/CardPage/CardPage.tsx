import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { LoaderCircle, RefreshCw } from 'lucide-react';
import { api } from '@/api/client';
import type { BeastCard, CardStatus } from '@/api/contracts';
import { ROLES } from '@/data/roles';
import { saveCard } from '@/lib/store';
import RevealCeremony from '@/components/RevealCeremony';
import CollectibleCard from '@/components/CollectibleCard';
import { BrandButton, BrandLink } from '@/components/BrandButton';

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export default function CardPage() {
  const { token = '' } = useParams();
  const [card, setCard] = useState<BeastCard | null>(null);
  const [status, setStatus] = useState<CardStatus | 'loading' | 'error'>('loading');
  const [error, setError] = useState('');
  const [retryNonce, setRetryNonce] = useState(0);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      const startedAt = Date.now();
      while (active) {
        try {
          const response = await api.getCard(token);
          if (!active) return;
          setStatus(response.status);
          if (response.card) setCard(response.card);
          if (response.status !== 'generating') return;
          if (Date.now() - startedAt >= 30000) { setStatus('failed'); setError('生成等待超时，请重试。订单与结果仍然保留。'); return; }
          await wait(1050);
        } catch (reason) { if (active) { setError(reason instanceof Error ? reason.message : '卡片加载失败'); setStatus('error'); } return; }
      }
    };
    void poll();
    return () => { active = false; };
  }, [token, retryNonce]);

  const reveal = () => {
    if (!card) return;
    const revealed = { ...card, revealed: true };
    if (!token.startsWith('demo-')) saveCard(revealed);
    setCard(revealed);
  };
  const retry = async () => {
    if (retrying) return;
    setRetrying(true); setError(''); setStatus('loading');
    try { await api.retryCard(token); setRetryNonce((value) => value + 1); }
    catch (reason) { setError(reason instanceof Error ? reason.message : '重试失败'); setStatus('failed'); }
    finally { setRetrying(false); }
  };

  if (status === 'loading') return <div className="page-safe flex min-h-[70vh] flex-col items-center justify-center text-center"><LoaderCircle size={26} className="animate-spin text-primary" /><p className="display-serif mt-5 text-heading">正在开启守护档案</p></div>;
  if (status === 'generating') return <div className="page-safe flex min-h-[70vh] flex-col items-center justify-center text-center" role="status"><div className="attribute-seal animate-turn" /><p className="display-serif mt-10 text-heading">你的守护神兽正在赶来的路上……</p><p className="mt-3 text-body text-muted-foreground">正在写入编号、祝福与专属解读</p></div>;
  if (status === 'failed') return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">神兽还在路上，请再试一次。</p><p className="mt-3 text-body text-muted-foreground">{error || '图片服务暂时繁忙，订单和结果仍然保留。'}</p><BrandButton onClick={retry} disabled={retrying} className="mt-7"><RefreshCw size={18} />{retrying ? '正在重试' : '再试一次'}</BrandButton></div>;
  if (status === 'revoked') return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">这张收藏卡已退款失效</p><p className="mt-3 text-body text-muted-foreground">订单已退款，收藏卡访问已关闭。如有疑问，请凭订单号联系支持。</p><BrandLink to="/" variant="secondary" className="mt-7">返回首页</BrandLink></div>;
  if (status === 'error') return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">没有找到这张收藏卡</p><p className="mt-3 text-body text-muted-foreground">{error || '请检查链接是否完整，或在我的收藏中恢复。'}</p><BrandLink to="/mine" className="mt-7">前往我的收藏</BrandLink></div>;
  if (!card) return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">收藏卡暂不可用</p><Link to="/mine" className="mt-7 flex min-h-11 items-center text-label text-primary">前往我的收藏</Link></div>;

  return <AnimatePresence mode="wait">{card.revealed ? <CollectibleCard key="collection" card={card} /> : <RevealCeremony key="reveal" role={ROLES[card.code]} onReveal={reveal} />}</AnimatePresence>;
}
