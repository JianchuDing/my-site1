import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { NotesWorkspace } from "@/components/notes-workspace";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getNotesNotice } from "@/lib/notices";
import { SupabaseConfigurationError } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "我的笔记",
};

export const dynamic = "force-dynamic";

type NotesPageProps = {
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function NotesPage({ searchParams }: NotesPageProps) {
  let supabase;

  try {
    supabase = await createClient();
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return (
        <div className="subpage subpage--notes">
          <a className="skip-link" href="#main">
            跳到主要内容
          </a>
          <SiteHeader />
          <main className="notes-main" id="main" tabIndex={-1}>
            <div className="shell">
              <section className="paper-card notes-config-state" role="alert">
                <p className="card-kicker">还差一步</p>
                <h1 className="card-title">Supabase 还没有配置好</h1>
                <p>
                  请在项目根目录的 <code>.env.local</code> 中填写
                  <code>NEXT_PUBLIC_SUPABASE_URL</code> 和
                  <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>
                  ，然后重启开发服务器。
                </p>
                <p>配置完成后，这里就能登录并显示你的笔记了。</p>
              </section>
            </div>
          </main>
          <SiteFooter />
        </div>
      );
    }
    throw error;
  }

  let claims = null;
  let checkFailed = false;

  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error) {
      checkFailed = true;
    } else {
      claims = data?.claims ?? null;
    }
  } catch {
    checkFailed = true;
  }

  if (checkFailed) {
    redirect("/login?notice=session-check-failed");
  }
  if (!claims) {
    redirect("/login?notice=login-required");
  }

  const { notice } = await searchParams;
  const email =
    typeof claims.email === "string" && claims.email ? claims.email : "已登录用户";

  return <NotesWorkspace email={email} initialNotice={getNotesNotice(notice)} />;
}
