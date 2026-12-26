import { SupabaseConfigurationError } from "@/lib/supabase/config";

type ErrorShape = {
  code?: unknown;
  message?: unknown;
};

const authMessages: Record<string, string> = {
  invalid_credentials: "邮箱或密码不正确，请再试一次。",
  email_not_confirmed: "这个邮箱还没有完成验证，请先点击验证邮件里的链接。",
  user_already_exists: "这个邮箱已经注册过了，可以直接登录。",
  email_exists: "这个邮箱已经注册过了，可以直接登录。",
  weak_password: "密码强度不够，请换一个更长的密码。密码至少需要 6 个字符。",
  over_request_rate_limit: "操作有点太频繁了，请稍等一会儿再试。",
  over_email_send_rate_limit: "验证邮件发送得有点频繁，请稍后再试。",
  signup_disabled: "当前项目暂时关闭了新用户注册。",
  email_provider_disabled: "当前项目还没有启用邮箱登录。",
  validation_failed: "邮箱或密码的格式不正确，请检查后再试。",
};

function readError(error: unknown): ErrorShape {
  if (error && typeof error === "object") {
    return error as ErrorShape;
  }
  return {};
}

function looksLikeNetworkFailure(error: unknown, message: string) {
  return error instanceof TypeError || /fetch|network|timeout/i.test(message);
}

export function getAuthErrorMessage(
  error: unknown,
  fallback = "操作没有完成，请稍后再试。",
): string {
  if (error instanceof SupabaseConfigurationError) {
    return error.message;
  }

  const { code, message } = readError(error);
  const text = typeof message === "string" ? message : "";

  if (typeof code === "string" && authMessages[code]) {
    return authMessages[code];
  }
  if (looksLikeNetworkFailure(error, text)) {
    return "连不上登录服务，请检查网络后再试一次。";
  }

  return fallback;
}

type NoteAction = "load" | "create" | "delete";

const noteFallbacks: Record<NoteAction, string> = {
  load: "笔记没有加载出来，请稍后再试。",
  create: "笔记没有保存成功，请稍后再试。",
  delete: "这条笔记没有删掉，请稍后再试。",
};

export function getNoteErrorMessage(error: unknown, action: NoteAction): string {
  if (error instanceof SupabaseConfigurationError) {
    return error.message;
  }

  const { code, message } = readError(error);
  const text = typeof message === "string" ? message : "";

  if (
    code === "42P01" ||
    code === "PGRST205" ||
    /could not find the table .*notes|relation .*notes.* does not exist/i.test(text)
  ) {
    return "笔记表还没有准备好，请先在 Supabase 执行项目里的建表 SQL，再点重试。";
  }
  if (code === "42501" || /row-level security/i.test(text)) {
    return "当前账号没有执行这个操作的权限。";
  }
  if (
    code === "PGRST301" ||
    code === "PGRST303" ||
    /jwt (is )?expired|session (is )?(missing|not found)/i.test(text)
  ) {
    return "登录状态已失效，请重新登录后再试。";
  }
  if (looksLikeNetworkFailure(error, text)) {
    return "网络好像断开了，请检查网络后再试一次。";
  }

  return noteFallbacks[action];
}
