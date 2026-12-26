"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { signInAction, signUpAction } from "@/app/actions/auth";
import { StatusMessage } from "@/components/status-message";
import type { Feedback } from "@/lib/types";

type AuthMode = "login" | "register";

type AuthFormProps = {
  mode: AuthMode;
  initialNotice?: Feedback | null;
};

const idleFeedback: Feedback = { status: "idle", message: "" };

export function AuthForm({ mode, initialNotice = null }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(initialNotice ?? idleFeedback);
  const isLoading = feedback.status === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) {
      return;
    }

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setFeedback({ status: "error", message: "请填写邮箱和密码。" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFeedback({ status: "error", message: "请输入有效的邮箱地址，例如 name@example.com。" });
      return;
    }
    if (!isLogin && password.length < 6) {
      setFeedback({ status: "error", message: "密码至少需要 6 个字符。" });
      return;
    }

    setFeedback({ status: "loading", message: isLogin ? "正在登录…" : "正在注册…" });

    try {
      if (isLogin) {
        const result = await signInAction(cleanEmail, password);

        if (!result.ok) {
          setFeedback({ status: "error", message: result.message });
          return;
        }

        setFeedback({ status: "success", message: "登录成功，正在打开你的笔记…" });
        router.replace(result.next ?? "/notes?notice=login");
        router.refresh();
        return;
      }

      const result = await signUpAction(cleanEmail, password);

      if (!result.ok) {
        setFeedback({ status: "error", message: result.message });
        return;
      }

      if (!result.needsEmailConfirmation) {
        setFeedback({ status: "success", message: "注册成功，正在打开你的笔记…" });
        router.replace(result.next ?? "/notes?notice=registered");
        router.refresh();
        return;
      }

      setPassword("");
      setFeedback({
        status: "success",
        message: `注册成功！验证邮件已发送到 ${result.email ?? cleanEmail}。请点击邮件里的链接，验证后就能进入你的笔记。`,
      });
    } catch {
      setFeedback({
        status: "error",
        message: isLogin
          ? "连不上登录服务，请检查网络后再试一次。"
          : "连不上注册服务，请检查网络后再试一次。",
      });
    }
  }

  return (
    <div className="auth-form-wrap">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor={`${mode}-email`}>邮箱</label>
          <input
            id={`${mode}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
          />
        </div>

        <div className="form-field">
          <div className="form-label-row">
            <label htmlFor={`${mode}-password`}>密码</label>
            {!isLogin ? <span>至少 6 个字符</span> : null}
          </div>
          <input
            id={`${mode}-password`}
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder={isLogin ? "输入你的密码" : "想一个记得住的密码"}
            required
            minLength={isLogin ? undefined : 6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isLoading}
          />
        </div>

        <StatusMessage
          status={feedback.status}
          message={feedback.message}
          className="auth-feedback"
        />

        <button className="btn-primary auth-submit" type="submit" disabled={isLoading}>
          {isLogin ? (isLoading ? "正在登录…" : "登录") : isLoading ? "正在注册…" : "注册"}
          {!isLoading ? (
            <span aria-hidden="true">{isLogin ? "→" : "✎"}</span>
          ) : null}
        </button>
      </form>

      <p className="auth-switch">
        {isLogin ? "还没有账号？" : "已经有账号了？"}
        <Link href={isLogin ? "/register" : "/login"}>
          {isLogin ? "去注册一个" : "回到登录"}
        </Link>
      </p>
    </div>
  );
}
