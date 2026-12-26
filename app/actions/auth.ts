"use server";

import { headers } from "next/headers";

import { getAuthErrorMessage } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import type { AuthActionResult } from "@/lib/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials(email: string, password: string) {
  const cleanEmail = email.trim();

  if (!cleanEmail || !password) {
    return { ok: false as const, message: "请填写邮箱和密码。" };
  }
  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return {
      ok: false as const,
      message: "请输入有效的邮箱地址，例如 name@example.com。",
    };
  }

  return { ok: true as const, email: cleanEmail };
}

function getEmailRedirectUrl(origin: string | null) {
  if (!origin) {
    return null;
  }

  try {
    const target = new URL("/auth/confirm", origin);
    if (target.protocol !== "http:" && target.protocol !== "https:") {
      return null;
    }
    return target.toString();
  } catch {
    return null;
  }
}

export async function signInAction(
  email: string,
  password: string,
): Promise<AuthActionResult> {
  const checked = validateCredentials(email, password);
  if (!checked.ok) {
    return checked;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: checked.email,
      password,
    });

    if (error) {
      return {
        ok: false,
        message: getAuthErrorMessage(error, "登录没有成功，请稍后再试。"),
      };
    }
    if (!data.session) {
      return { ok: false, message: "登录没有返回有效的会话，请再试一次。" };
    }

    return { ok: true, next: "/notes?notice=login" };
  } catch (error) {
    return {
      ok: false,
      message: getAuthErrorMessage(error, "登录没有成功，请稍后再试。"),
    };
  }
}

export async function signUpAction(
  email: string,
  password: string,
): Promise<AuthActionResult> {
  const checked = validateCredentials(email, password);
  if (!checked.ok) {
    return checked;
  }
  if (password.length < 6) {
    return { ok: false, message: "密码至少需要 6 个字符。" };
  }

  try {
    const requestHeaders = await headers();
    const emailRedirectTo = getEmailRedirectUrl(requestHeaders.get("origin"));

    if (!emailRedirectTo) {
      return {
        ok: false,
        message: "暂时无法确认当前网址，请刷新页面后再试一次。",
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: checked.email,
      password,
      options: { emailRedirectTo },
    });

    if (error) {
      return {
        ok: false,
        message: getAuthErrorMessage(error, "注册没有成功，请稍后再试。"),
      };
    }

    if (data.session) {
      return { ok: true, next: "/notes?notice=registered" };
    }

    return {
      ok: true,
      needsEmailConfirmation: true,
      email: checked.email,
    };
  } catch (error) {
    return {
      ok: false,
      message: getAuthErrorMessage(error, "注册没有成功，请稍后再试。"),
    };
  }
}

export async function signOutAction(): Promise<AuthActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        ok: false,
        message: getAuthErrorMessage(error, "退出登录没有成功，请稍后再试。"),
      };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: getAuthErrorMessage(error, "退出登录没有成功，请稍后再试。"),
    };
  }
}
