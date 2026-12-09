import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { ROLES, ROLE_ORDER } from '@/data/roles';
import { isMockApi } from '@/api/client';
import { beastImage } from '@/lib/asset';
import { roleVars } from '@/lib/theme';
import { findOrder, listCards } from '@/lib/store';
import { BrandButton, BrandLink } from '@/components/BrandButton';

export default function MinePage() {
  const navigate = useNavigate();
  const [cards] = useState(() => listCards());
  const [restore, setRestore] = useState('');
  const [error, setError] = useState('');
  const recover = (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    const value = restore.trim();
    const order = value.startsWith('order_') ? findOrder(value) : null;
    const token = order?.token ?? value.match(/\/c\/([a-z0-9-]+)/i)?.[1] ?? (/^[a-z0-9-]{6,}$/i.test(value) ? value : '');
    if (token) navigate(`/c/${token}`); else setError('请输入完整专属链接或本机模拟订单号');
  };

  return (
    <div className="page-safe mx-auto w-full max-w-4xl pb-12 pt-8">
      <h1 className="display-serif text-title">我的收藏</h1><p className="mt-3 text-body text-muted-foreground">每一只神兽，都对应一次认真的选择。</p>
      {cards.length === 0 ? <div className="jade-panel mt-8 rounded-[26px] px-6 py-12 text-center"><p className="display-serif text-heading">收藏柜还空着</p><p className="mt-3 text-body text-muted-foreground">完成测评并解锁后，神兽会在这里等你。</p><BrandLink to="/quiz" className="mt-6">寻找我的神兽</BrandLink></div> : <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">{cards.map((card) => { const role = ROLES[card.code]; return <Link key={card.token} to={`/c/${card.token}`} style={roleVars(card.code)} className="jade-panel group overflow-hidden rounded-[24px] p-2 transition-transform hover:-translate-y-1"><img src={beastImage(card.code)} alt={role.beast} className="beast-stage aspect-[4/5] w-full rounded-[999px_999px_16px_16px] object-contain p-2" /><div className="px-2 pb-3 pt-4"><div className="flex items-center justify-between gap-1"><p className="display-serif text-body group-hover:text-primary">{role.beast}</p><span className="text-caption text-muted-foreground">NO.{role.serial}</span></div><p className="mt-1 text-caption text-muted-foreground">{role.name} · {card.status === 'ready' ? '已收藏' : '生成中'}</p></div></Link>; })}</div>}

      <section className="mt-8 rounded-[24px] border border-border/70 p-5"><h2 className="display-serif text-heading">找回收藏</h2><p className="mt-2 text-body leading-7 text-muted-foreground">{isMockApi ? '输入付款后的专属链接；体验版也支持本机模拟订单号。' : '输入付款后收到的专属链接，可随时重新打开你的收藏卡。'}</p><form onSubmit={recover} className="mt-4 flex gap-2"><label htmlFor="restore-card" className="sr-only">专属链接或订单号</label><input id="restore-card" value={restore} onChange={(event) => setRestore(event.target.value)} placeholder="粘贴专属链接或订单号" className="h-14 min-w-0 flex-1 rounded-2xl border border-input bg-background/50 px-4 text-body" /><button type="submit" aria-label="找回收藏" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Search size={20} /></button></form>{error && <p role="alert" className="mt-2 text-label text-destructive">{error}</p>}</section>

      {isMockApi && <details className="mt-5 rounded-[24px] border border-border/60 p-5"><summary className="min-h-11 cursor-pointer content-center text-label text-muted-foreground">体验版导览 · 查看九款付费结果页</summary><div className="mt-4 grid grid-cols-2 gap-2 min-[375px]:grid-cols-3">{ROLE_ORDER.map((code) => <Link key={code} to={`/c/demo-${code}`} className="flex min-h-11 items-center justify-between rounded-xl bg-secondary/60 px-3 py-3 text-label text-secondary-foreground"><span>{ROLES[code].beast}</span><ArrowRight size={16} /></Link>)}</div></details>}
      <BrandButton variant="quiet" onClick={() => navigate('/')} className="mt-5 w-full">返回首页</BrandButton>
    </div>
  );
}
