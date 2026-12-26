import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="开心点咯，回到首页">
      <span className="brand-mark" aria-hidden="true">
        开
      </span>
      <span className="brand-name">开心点咯</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="subpage-header">
      <div className="shell topbar">
        <Brand />
        <Link className="top-link" href="/">
          回首页
          <span className="top-link-arrow" aria-hidden="true">
            ↖
          </span>
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <span className="footer-dots" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </span>
        <p className="footer-title">开心点咯</p>
        <p className="footer-note">今天也要开心哦！</p>
        <Link className="back-top" href="/">
          回首页 <span aria-hidden="true">↑</span>
        </Link>
      </div>
    </footer>
  );
}
