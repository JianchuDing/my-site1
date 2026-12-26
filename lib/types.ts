export type Note = {
  id: string;
  content: string;
  created_at: string;
};

export type FeedbackStatus = "idle" | "loading" | "info" | "error" | "success";

export type Feedback = {
  status: FeedbackStatus;
  message: string;
};

export type DataResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export type AuthActionResult =
  | {
      ok: true;
      next?: string;
      needsEmailConfirmation?: boolean;
      email?: string;
    }
  | { ok: false; message: string };
