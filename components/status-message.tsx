import type { FeedbackStatus } from "@/lib/types";

type StatusMessageProps = {
  status: FeedbackStatus;
  message: string;
  className?: string;
};

export function StatusMessage({ status, message, className = "" }: StatusMessageProps) {
  if (status === "idle" || !message) {
    return null;
  }

  return (
    <p
      className={`status-message status-message--${status} ${className}`.trim()}
      role={status === "error" ? "alert" : "status"}
      aria-live={status === "error" ? "assertive" : "polite"}
    >
      {status === "loading" ? <span className="status-spinner" aria-hidden="true" /> : null}
      <span>{message}</span>
    </p>
  );
}
