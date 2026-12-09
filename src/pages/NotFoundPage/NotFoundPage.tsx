import { BrandLink } from '@/components/BrandButton';

export default function NotFoundPage() {
  return <div className="page-safe mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center text-center"><p className="display-serif text-display text-primary">迷路了</p><h1 className="display-serif mt-4 text-heading">这条小路没有守护档案</h1><p className="mt-3 text-body text-muted-foreground">回到首页，从十二道选择开始。</p><BrandLink to="/" className="mt-7">返回首页</BrandLink></div>;
}
