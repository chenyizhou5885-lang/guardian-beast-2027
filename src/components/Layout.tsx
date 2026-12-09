import { Link, Outlet, useLocation } from 'react-router-dom';

function BrandMark() {
  return <span className="relative grid h-8 w-8 place-items-center" aria-hidden="true"><span className="h-5 w-5 rotate-45 border border-primary bg-accent/60" /><span className="absolute h-2 w-2 rotate-45 bg-primary" /></span>;
}

export default function Layout() {
  const { pathname } = useLocation();
  if (pathname === '/quiz') return <div className="app-shell"><main><Outlet /></main></div>;

  return (
    <div className="app-shell min-h-screen">
      <header className="page-safe sticky top-0 z-40 border-b border-border/40 bg-background/85 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between">
          <Link to="/" className="flex min-h-11 items-center gap-2.5" aria-label="守护神兽 2027 首页">
            <BrandMark />
            <span className="display-serif text-[18px] font-semibold tracking-[0.08em]">守护神兽</span>
            <span className="hidden border-l border-border pl-3 text-caption text-muted-foreground min-[375px]:inline">2027 年度限定</span>
          </Link>
          <Link to="/mine" className="flex min-h-11 items-center px-2 text-label text-foreground">我的收藏</Link>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="page-safe border-t border-border/55 pb-8 pt-7">
        <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-2 text-center text-caption text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
          <p>九种年度祝愿，一次认真相遇。仅供娱乐。</p>
          <div className="flex items-center"><Link to="/privacy" className="flex min-h-11 items-center px-3">隐私政策</Link><Link to="/terms" className="flex min-h-11 items-center px-3">用户协议</Link></div>
        </div>
      </footer>
    </div>
  );
}
