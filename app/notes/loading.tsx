import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function NotesLoading() {
  return (
    <div className="subpage subpage--notes">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <SiteHeader />
      <main className="notes-main" id="main" tabIndex={-1}>
        <div className="shell">
          <div className="notes-loading-card" role="status" aria-live="polite">
            <span className="state-spinner" aria-hidden="true" />
            <p className="state-title">正在准备你的笔记本…</p>
            <p className="state-text">马上就好。</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
