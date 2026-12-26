import type { Feedback } from "@/lib/types";

const loginNotices: Record<string, Feedback> = {
  "signed-out": {
    status: "success",
    message: "已退出登录。现在需要重新登录才能查看笔记。",
  },
  "login-required": {
    status: "info",
    message: "请先登录，再查看你的笔记。",
  },
  "confirm-failed": {
    status: "error",
    message: "验证链接无效或已过期，请重新注册，或直接尝试登录。",
  },
  "session-check-failed": {
    status: "error",
    message: "暂时无法确认登录状态，请稍后再试一次。",
  },
};

const notesNotices: Record<string, Feedback> = {
  login: {
    status: "success",
    message: "登录成功，欢迎回来。",
  },
  registered: {
    status: "success",
    message: "注册成功，欢迎来到你的笔记。",
  },
  confirmed: {
    status: "success",
    message: "邮箱验证成功，欢迎来到你的笔记。",
  },
};

export function getLoginNotice(value: string | string[] | undefined): Feedback | null {
  return typeof value === "string" ? (loginNotices[value] ?? null) : null;
}

export function getNotesNotice(value: string | string[] | undefined): Feedback | null {
  return typeof value === "string" ? (notesNotices[value] ?? null) : null;
}
