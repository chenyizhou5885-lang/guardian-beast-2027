import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { api } from '@/api/client';
import type { Role } from '@/data/roles';
import { beastImage } from '@/lib/asset';
import { roleVars } from '@/lib/theme';
import { BrandLink } from '@/components/BrandButton';

export default function SharePage() {
  const { code = '' } = useParams();
  const [role, setRole] = useState<Role | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    api.getShareRole(code).then((data) => { if (active) setRole(data); }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [code]);

  if (error) return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-heading">这张卡找不到了，测一个自己的</p><BrandLink to="/" className="mt-7">回到首页</BrandLink></div>;
  if (!role) return <div className="flex min-h-[70vh] items-center justify-center gap-3 text-body text-muted-foreground"><LoaderCircle className="animate-spin" size={20} />正在打开这份守护</div>;

  return (
    <div className="page-safe mx-auto w-full max-w-[540px] pb-12 pt-8 text-center" style={roleVars(role.code)}>
      <p className="text-label text-muted-foreground">朋友与你分享一只年度守护神兽</p>
      <h1 className="display-serif mt-3 text-title">{role.beast}</h1>
      <p className="mt-2 text-body text-[var(--role-accent)]">{role.name} · {role.proto}</p>
      <div className="beast-stage mx-auto mt-6 overflow-hidden rounded-[999px_999px_28px_28px] border border-white/70 shadow-xl"><img src={beastImage(role.code)} alt={`${role.beast}完整形象`} className="aspect-[4/5] w-full object-contain p-5" /></div>
      <blockquote className="display-serif mx-auto mt-7 max-w-[390px] text-heading leading-9 text-[var(--role-accent)]">「{role.blessing}」</blockquote>
      <p className="mt-6 text-body text-muted-foreground">想知道自己会遇见谁？<br />用十二道选择，找到你的 2027 年度守护。</p>
      <BrandLink to="/" className="mt-6 w-full">测测我的 <ArrowRight size={19} /></BrandLink>
    </div>
  );
}
