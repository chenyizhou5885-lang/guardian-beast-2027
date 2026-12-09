import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Copy, LoaderCircle, X } from 'lucide-react';
import { api, fetchEnvironment, isMockApi } from '@/api/client';
import { ROLES } from '@/data/roles';
import { roleVars } from '@/lib/theme';
import { readAttempt, readLastOrder, saveLastOrder, clearLastOrder } from '@/lib/store';
import { BrandButton, BrandLink } from '@/components/BrandButton';
import MysteryCard from '@/components/MysteryCard';

type Stage = 'idle' | 'creating' | 'sheet' | 'confirming';
/** 真实接口模式下向服务端确认是否为真实收款；模拟接口模式固定为否。 */
const loadRealMoneyFlag = isMockApi ? null : async () => (await fetchEnvironment()).is_real_money;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export default function PayPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [attempt] = useState(() => readAttempt());
  const [stage, setStage] = useState<Stage>('idle');
  const [orderNo, setOrderNo] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const actionLock = useRef(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  const payButton = useRef<HTMLButtonElement>(null);
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
  const [realMoney, setRealMoney] = useState(!isMockApi);
  useEffect(() => {
    let active = true;
    loadRealMoneyFlag?.().then((value) => { if (active) setRealMoney(value); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => () => { mounted.current = false; generation.current += 1; }, []);

  const followOrder = async (outTradeNo: string) => {
    const ownGeneration = ++generation.current;
    setOrderNo(outTradeNo); setStage('confirming'); setError('');
    try {
      // 支付宝回跳往往早于异步通知（实测约 1 分钟内到达），这段窗口要一直守住，避免用户以为没付成功而重复付款。
      for (let count = 0; count < 40; count += 1) {
        const order = await api.getOrder(outTradeNo);
        if (!mounted.current || ownGeneration !== generation.current) return;
        if (order.status === 'paid' && order.token) { clearLastOrder(); navigate(`/c/${order.token}`, { replace: true }); return; }
        if (order.status === 'closed' || order.status === 'refunded') { clearLastOrder(); throw new Error('订单已关闭，请重新创建'); }
        if (count < 39) await wait(2000);
      }
      if (!mounted.current || ownGeneration !== generation.current) return;
      setStage('idle'); setError('支付结果仍在确认中，可点击按钮继续查询');
    } catch (reason) {
      if (!mounted.current || ownGeneration !== generation.current) return;
      setStage('idle'); setError(reason instanceof Error ? reason.message : '订单查询失败');
    }
  };

  useEffect(() => {
    // 回跳参数可能被支付宝去掉，或页面从浏览器缓存里恢复，因此用本地记下的最近订单兜底续查。
    const returningOrder = params.get('out_trade_no') || params.get('order_no') || params.get('trade_no') || readLastOrder();
    if (!returningOrder) return;
    const timer = window.setTimeout(() => { void followOrder(returningOrder); }, 0);
    // 浏览器「后退」从缓存恢复时不会再触发上面的 effect，需要补一次续查
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) void followOrder(returningOrder); };
    window.addEventListener('pageshow', onShow);
    return () => { window.clearTimeout(timer); window.removeEventListener('pageshow', onShow); };
    // 仅处理支付宝回跳与本地最近订单
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!attempt) return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">还没有可领取的结果</p><BrandLink to="/quiz" className="mt-7">先去测评</BrandLink></div>;
  const role = ROLES[attempt.code];

  const startPay = async () => {
    if (actionLock.current) return;
    if (orderNo && error.includes('确认中')) { actionLock.current = true; await followOrder(orderNo); actionLock.current = false; return; }
    actionLock.current = true; setStage('creating'); setError('');
    try {
      const order = await api.createOrder(attempt.id);
      setOrderNo(order.outTradeNo); saveLastOrder(order.outTradeNo);
      const existing = await api.getOrder(order.outTradeNo);
      if (existing.status === 'paid' && existing.token) { clearLastOrder(); navigate(`/c/${existing.token}`); return; }
      if (!isMockApi) { window.location.assign(order.payUrl); return; }
      setStage('sheet');
    } catch (reason) { setError(reason instanceof Error ? reason.message : '订单创建失败'); setStage('idle'); }
    finally { actionLock.current = false; }
  };

  const confirmMock = async () => {
    if (actionLock.current) return;
    actionLock.current = true; setStage('confirming'); setError('');
    try {
      const order = await api.confirmMockPayment(orderNo);
      if (order.status === 'paid' && order.token) { clearLastOrder(); navigate(`/c/${order.token}`); }
      else await followOrder(orderNo);
    } catch (reason) { setError(reason instanceof Error ? reason.message : '模拟支付失败'); setStage('sheet'); }
    finally { actionLock.current = false; }
  };

  /** 停止等待支付宝确认：只中断本次轮询，订单本身不动，可重新发起支付。 */
  const stopWaiting = () => {
    generation.current += 1; clearLastOrder();
    setStage('idle'); setError('已取消查询，订单未付款。你可以重新发起支付。');
    window.setTimeout(() => payButton.current?.focus(), 0);
  };

  const cancel = async () => {
    generation.current += 1;
    if (orderNo) await api.cancelMockPayment(orderNo).catch(() => undefined);
    if (!mounted.current) return;
    setStage('idle'); setOrderNo(''); setError('已取消模拟支付，订单未付款。你可以重新发起。');
    window.setTimeout(() => payButton.current?.focus(), 0);
  };
  const copyForBrowser = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { setError('复制失败，请长按地址栏复制本页链接'); }
  };

  return (
    <div className="page-safe mx-auto w-full max-w-[560px] pb-12 pt-7" style={roleVars(role.code)}>
      <Link to="/result" className="inline-flex min-h-11 items-center gap-2 text-label text-muted-foreground"><ArrowLeft size={17} />返回属性结果</Link>
      <div className="mt-5 flex items-center gap-5">
        <div className="w-[82px] shrink-0"><MysteryCard glow={role.accent} /></div>
        <div><p className="text-label text-[var(--role-accent)]">{role.name}属性 · 九款之一</p><h1 className="display-serif mt-2 text-title">确认收藏</h1><p className="mt-2 text-caption text-muted-foreground">完整神兽将在支付确认后首次揭晓</p></div>
      </div>

      <section className="jade-panel mt-7 rounded-[26px] p-5">
        <h2 className="display-serif text-heading">一件只属于你的数字藏品</h2>
        <ul className="mt-5 space-y-3">{['完整神兽形象、独立编号与角色小传', '年度祝福与「为什么是它」专属解读', '收藏卡、分享海报及手机／锁屏壁纸', '专属链接与选填邮箱交付'].map((benefit) => <li key={benefit} className="flex items-start gap-3 text-body text-foreground"><Check size={18} className="mt-1 shrink-0 text-[var(--role-accent)]" />{benefit}</li>)}</ul>
        <div className="mt-6 flex items-end justify-between border-t border-border/70 pt-5"><div><p className="text-label text-muted-foreground">单张一次性购买</p><p className="mt-1 text-caption text-muted-foreground">非订阅 · 不自动续费</p></div><p className="display-serif text-display text-[var(--role-accent)]"><span className="mr-1 text-body">¥</span>6.88</p></div>
      </section>

      {isWeChat && <div className="mt-5 rounded-2xl border border-border bg-card/70 p-4"><p className="text-body text-foreground">微信内无法直接唤起支付宝。请复制本页链接，到系统浏览器打开。</p><BrandButton variant="secondary" onClick={copyForBrowser} className="mt-3 w-full"><Copy size={17} />{copied ? '链接已复制' : '复制本页链接'}</BrandButton></div>}
      {error && <p role="alert" className={`mt-4 rounded-xl border p-4 text-label ${error.includes('已取消') || error.includes('确认中') ? 'border-border bg-card/70 text-foreground' : 'border-destructive/30 bg-destructive/10 text-destructive'}`}>{error}</p>}
      {stage === 'confirming' && <div className="mt-4 rounded-xl border border-border bg-card/70 p-4"><p className="text-label text-foreground">已提交支付，正在向支付宝确认结果（通常几秒内完成），请不要重复付款。</p><div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1"><Link to="/mine" className="inline-flex min-h-11 items-center text-label text-[var(--role-accent)] underline">先去「我的收藏」查看</Link><button type="button" onClick={stopWaiting} className="min-h-11 text-label text-muted-foreground">不等了，重新发起</button></div></div>}

      <BrandButton ref={payButton} onClick={startPay} disabled={stage === 'creating' || stage === 'confirming'} className="mt-6 w-full">
        {(stage === 'creating' || stage === 'confirming') && <LoaderCircle size={19} className="animate-spin" />}
        {stage === 'creating' ? '正在创建订单' : stage === 'confirming' ? '正在确认支付结果' : error.includes('确认中') ? '继续查询支付结果' : isMockApi ? '模拟支付 ¥ 6.88' : '支付宝支付 ¥ 6.88'}
      </BrandButton>
      <p className="mt-3 text-center text-caption text-muted-foreground">{isMockApi ? '体验版未接入真实支付宝，不会发生任何扣款' : realMoney ? '由支付宝提供收款服务，支付确认后立即揭晓' : '测试环境：当前为模拟或沙箱支付，不会发生真实扣款'}</p>

      <AnimatePresence>{stage === 'sheet' && <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div role="dialog" aria-modal="true" aria-label="模拟支付确认" className="safe-bottom w-full max-w-[480px] rounded-t-[30px] bg-popover px-6 pt-5" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onKeyDown={(event) => { if (event.key === 'Escape') void cancel(); }}>
          <div className="flex items-center justify-between"><span className="rounded-full bg-secondary px-3 py-1.5 text-caption text-secondary-foreground">模拟支付 · 不会扣款</span><button type="button" onClick={() => void cancel()} aria-label="取消支付" className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary"><X size={19} /></button></div>
          <h2 className="display-serif mt-5 text-center text-heading">确认体验支付流程</h2><p className="mt-3 text-center text-body text-muted-foreground">仅演示订单确认与收藏卡发放，<br />不是支付宝收银台，也不会要求付款。</p>
          <div className="my-6 border-y border-border/70 py-5 text-center"><p className="text-label text-muted-foreground">模拟订单</p><p className="mt-2 break-all text-caption text-muted-foreground">{orderNo}</p><p className="display-serif mt-4 text-title text-[var(--role-accent)]">¥ 6.88</p></div>
          <BrandButton onClick={confirmMock} className="w-full" >确认模拟付款</BrandButton><BrandButton variant="quiet" onClick={() => void cancel()} className="mt-2 w-full">取消并关闭订单</BrandButton>
        </motion.div>
      </motion.div>}</AnimatePresence>
    </div>
  );
}
