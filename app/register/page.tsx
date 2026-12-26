import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "注册",
};

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (!error && data?.claims) {
      redirect("/notes");
    }
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
  }

  return (
    <AuthShell>
      <section className="auth-card" aria-labelledby="register-title">
        <span className="auth-card-doodle auth-card-doodle--pink" aria-hidden="true">
          ✎
        </span>
        <p className="auth-kicker">第一次来？</p>
        <h1 className="auth-title" id="register-title">
          注册一个<span>开心角落</span>
        </h1>
        <p className="auth-intro">
          留一个常用的邮箱，设一个记得住的密码，就可以把想记住的小事轻轻收进来。
        </p>
        <AuthForm mode="register" />
      </section>
    </AuthShell>
  );
}
