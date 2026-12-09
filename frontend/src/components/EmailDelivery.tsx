import { useState } from 'react';
import { Mail } from 'lucide-react';
import { api, isMockApi } from '@/api/client';
import type { EmailStatus } from '@/api/contracts';
import { BrandButton } from './BrandButton';

export default function EmailDelivery({ token, initialEmail = '', initialStatus }: { token: string; initialEmail?: string; initialStatus?: EmailStatus }) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<EmailStatus | undefined>(initialStatus);
  const [dismissed, setDismissed] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending'); setError('');
    try { const result = await api.submitEmail(token, email.trim()); setStatus(result.emailStatus); }
    catch (reason) { setStatus('failed'); setError(reason instanceof Error ? reason.message : '提交失败'); }
  };

  if (dismissed) return <BrandButton variant="quiet" onClick={() => setDismissed(false)} className="mt-5 w-full"><Mail size={18} />把这份好运寄给自己</BrandButton>;
  return (
    <section className="mt-5 rounded-[26px] border border-border/75 bg-card/45 p-5">
      <div className="flex items-start gap-3"><Mail size={22} className="mt-1 shrink-0 text-[var(--role-accent)]" /><div><h2 className="display-serif text-heading">把这份好运寄给自己</h2><p className="mt-3 text-body leading-7 text-muted-foreground">留下你的邮箱，我们会将专属守护神兽的收藏链接寄给你，随时都能回来看看它。</p></div></div>
      {status === 'accepted' ? <div className="mt-5 rounded-2xl bg-secondary/70 p-4" role="status"><p className="text-body text-foreground">你的守护神兽链接已寄出，记得查收邮件。</p><p className="mt-2 text-caption text-muted-foreground">{isMockApi ? '体验版仅演示交付状态，不会真实发信。' : ''}邮箱：{email}</p></div> : <form onSubmit={submit} className="mt-5">
        <label htmlFor="delivery-email" className="sr-only">交付邮箱</label>
        <input id="delivery-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="请输入你的邮箱" required disabled={status === 'sending'} className="h-14 w-full rounded-2xl border border-input bg-background/70 px-4 text-body text-foreground placeholder:text-muted-foreground" />
        {status === 'failed' && <div role="alert" className="mt-3 text-label leading-6 text-destructive"><p>邮件暂未寄出，请稍后重试。你的守护神兽已成功领取。</p>{error && <p className="mt-1">{error}</p>}</div>}
        <div className="mt-4 grid grid-cols-[1fr_auto] gap-2"><BrandButton type="submit" disabled={status === 'sending'}>{status === 'sending' ? '正在寄出…' : status === 'failed' ? '重新寄送' : '寄给自己'}</BrandButton><BrandButton variant="quiet" onClick={() => setDismissed(true)} disabled={status === 'sending'}>暂时不用</BrandButton></div>
      </form>}
    </section>
  );
}
