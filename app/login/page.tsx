import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";
import { getLoginNotice } from "@/lib/notices";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "登录",
};

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (!error && data?.claims) {
      redirect("/notes");
    }
  } catch (error) {
    // Without configuration, or when the auth service cannot be reached,
    // render the form. Submitting it will show a precise, readable error.
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
  }

  const { notice } = await searchParams;

  return (
    <AuthShell>
      <section className="auth-card" aria-labelledby="login-title">
        <span className="auth-card-doodle" aria-hidden="true">
          ☺
        </span>
        <p className="auth-kicker">欢迎回来</p>
        <h1 className="auth-title" id="login-title">
          登录你的<span>小笔记</span>
        </h1>
        <p className="auth-intro">
          用注册时的邮箱和密码，回到只属于你的那一页。登录后，写下的笔记会一直在这里。
        </p>
        <AuthForm mode="login" initialNotice={getLoginNotice(notice)} />
      </section>
    </AuthShell>
  );
}
