import type { ReactNode } from "react";

import { SiteFooter, SiteHeader } from "@/components/site-chrome";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="subpage subpage--auth">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <SiteHeader />
      <main className="auth-main" id="main" tabIndex={-1}>
        <div className="shell auth-shell">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
