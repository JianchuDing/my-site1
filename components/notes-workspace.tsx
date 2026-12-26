"use client";

import { useEffect, useState, type FormEvent } from "react";

import {
  createNoteAction,
  deleteNoteAction,
  loadNotesAction,
} from "@/app/actions/notes";
import { signOutAction } from "@/app/actions/auth";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { StatusMessage } from "@/components/status-message";
import { NOTE_MAX_LENGTH } from "@/lib/notes";
import type { Feedback, Note } from "@/lib/types";

type ListStatus = "loading" | "success" | "error";

type DeleteFeedback = Feedback & {
  noteId?: string | null;
};

type NotesWorkspaceProps = {
  email: string;
  initialNotice?: Feedback | null;
};

const idleFeedback: Feedback = { status: "idle", message: "" };

function formatNoteTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "刚刚";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function NotesWorkspace({ email, initialNotice = null }: NotesWorkspaceProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [listStatus, setListStatus] = useState<ListStatus>("loading");
  const [listError, setListError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [draft, setDraft] = useState("");
  const [createFeedback, setCreateFeedback] = useState<Feedback>(idleFeedback);
  const [deleteFeedback, setDeleteFeedback] = useState<DeleteFeedback>(idleFeedback);
  const [logoutFeedback, setLogoutFeedback] = useState<Feedback>(idleFeedback);

  const isCreating = createFeedback.status === "loading";
  const isDeleting = deleteFeedback.status === "loading";
  const isLoggingOut = logoutFeedback.status === "loading";
  const canWrite = listStatus === "success" && !isCreating && !isDeleting;

  useEffect(() => {
    let active = true;

    async function loadNotes() {
      setListStatus("loading");
      setListError("");

      try {
        const result = await loadNotesAction();
        if (!active) {
          return;
        }
        if (!result.ok) {
          setListError(result.message);
          setListStatus("error");
          return;
        }

        setNotes(result.data);
        setListStatus("success");
      } catch {
        if (!active) {
          return;
        }
        setListError("连不上服务器，请检查网络后再试一次。");
        setListStatus("error");
      }
    }

    void loadNotes();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isCreating || isDeleting) {
      return;
    }
    if (listStatus !== "success") {
      setCreateFeedback({ status: "error", message: "笔记列表准备好以后才能添加。" });
      return;
    }

    const content = draft.trim();

    if (!content) {
      setCreateFeedback({ status: "error", message: "先写点什么，再记下来吧。" });
      return;
    }
    if (content.length > NOTE_MAX_LENGTH) {
      setCreateFeedback({
        status: "error",
        message: `一条笔记最多 ${NOTE_MAX_LENGTH} 个字符。`,
      });
      return;
    }

    setCreateFeedback({ status: "loading", message: "正在保存这条笔记…" });

    try {
      const result = await createNoteAction(content);

      if (!result.ok) {
        setCreateFeedback({ status: "error", message: result.message });
        return;
      }

      const created = result.data;
      setNotes((current) => [created, ...current.filter((note) => note.id !== created.id)]);
      setDraft("");
      setCreateFeedback({ status: "success", message: "笔记已添加，刷新后也还在。" });
    } catch {
      setCreateFeedback({
        status: "error",
        message: "笔记没有保存成功，请检查网络后再试一次。",
      });
    }
  }

  async function handleDelete(noteId: string) {
    if (isDeleting || isCreating) {
      return;
    }

    setDeleteFeedback({ status: "loading", message: "正在删除这条笔记…", noteId });

    try {
      const result = await deleteNoteAction(noteId);

      if (!result.ok) {
        setDeleteFeedback({
          status: "error",
          message: result.message,
          noteId: null,
        });
        return;
      }

      setNotes((current) => current.filter((note) => note.id !== noteId));
      setDeleteFeedback({ status: "success", message: "笔记已删除。", noteId: null });
    } catch {
      setDeleteFeedback({
        status: "error",
        message: "这条笔记没有删掉，请检查网络后再试一次。",
        noteId: null,
      });
    }
  }

  async function handleLogout() {
    if (isLoggingOut || isCreating || isDeleting) {
      return;
    }

    setLogoutFeedback({ status: "loading", message: "正在退出登录…" });

    try {
      const result = await signOutAction();

      if (!result.ok) {
        setLogoutFeedback({ status: "error", message: result.message });
        return;
      }

      setNotes([]);
      setLogoutFeedback({
        status: "success",
        message: "已退出登录，正在返回登录页…",
      });
      // A full navigation clears the client-side router cache as well as
      // removing this page from the current history entry.
      window.location.replace("/login?notice=signed-out");
    } catch {
      setLogoutFeedback({
        status: "error",
        message: "退出登录没有成功，请检查网络后再试一次。",
      });
    }
  }

  return (
    <div className="subpage subpage--notes">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <SiteHeader />

      <main className="notes-main" id="main" tabIndex={-1}>
        <div className="shell">
          <section className="notes-hero" aria-labelledby="page-title">
            <div className="notes-hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                只属于你的小本子
              </p>
              <h1 className="notes-title" id="page-title">
                我的<span>小笔记</span>
              </h1>
              <p className="notes-lead">
                把今天的开心、突然的念头和一点点发现，轻轻放在这里。下次回来，它们还在。
              </p>
            </div>

            <aside className="account-panel" aria-label="当前账号">
              <span className="account-label">已登录</span>
              <p className="account-email" title={email}>
                {email}
              </p>
              <button
                className="logout-button"
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut || isCreating || isDeleting}
              >
                {isLoggingOut ? "正在退出…" : "退出登录"}
              </button>
              <StatusMessage
                status={logoutFeedback.status}
                message={logoutFeedback.message}
                className="logout-feedback"
              />
            </aside>
          </section>

          {initialNotice ? (
            <StatusMessage
              status={initialNotice.status}
              message={initialNotice.message}
              className="notes-notice"
            />
          ) : null}

          <div className="notes-layout">
            <section className="paper-card composer-card" aria-labelledby="composer-title">
              <p className="card-kicker">写一条</p>
              <h2 className="card-title" id="composer-title">
                现在在想什么？
              </h2>

              <form className="note-form" onSubmit={handleCreate}>
                <label className="sr-only" htmlFor="note-content">
                  笔记内容
                </label>
                <textarea
                  id="note-content"
                  name="note-content"
                  rows={6}
                  maxLength={NOTE_MAX_LENGTH}
                  placeholder="今天有什么值得记下来的？"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  disabled={!canWrite}
                  aria-describedby="note-counter"
                />
                <div className="note-form-meta">
                  <span id="note-counter">
                    {draft.length} / {NOTE_MAX_LENGTH}
                  </span>
                  {listStatus === "loading" ? <span>正在准备笔记本…</span> : null}
                  {listStatus === "error" ? <span>请先重试加载笔记</span> : null}
                </div>
                <StatusMessage
                  status={createFeedback.status}
                  message={createFeedback.message}
                  className="composer-feedback"
                />
                <button className="btn-primary note-submit" type="submit" disabled={!canWrite}>
                  {isCreating ? "正在保存…" : "记下来"}
                  {!isCreating ? (
                    <span aria-hidden="true">✎</span>
                  ) : null}
                </button>
              </form>
            </section>

            <section className="paper-card notes-card" aria-labelledby="notes-list-title">
              <div className="notes-card-head">
                <div>
                  <p className="card-kicker">我的收藏</p>
                  <h2 className="card-title" id="notes-list-title">
                    写下来的小事
                  </h2>
                </div>
                {listStatus === "success" ? (
                  <span className="notes-count">共 {notes.length} 条</span>
                ) : null}
              </div>

              {listStatus === "loading" ? (
                <div className="state-panel" role="status" aria-live="polite">
                  <span className="state-spinner" aria-hidden="true" />
                  <p className="state-title">正在读取你的笔记…</p>
                  <p className="state-text">稍等一下，它们正在回来的路上。</p>
                </div>
              ) : null}

              {listStatus === "error" ? (
                <div className="state-panel state-panel--error" role="alert">
                  <span className="state-symbol" aria-hidden="true">
                    !
                  </span>
                  <p className="state-title">笔记没有加载出来</p>
                  <p className="state-text">{listError}</p>
                  <button
                    className="btn-outline"
                    type="button"
                    onClick={() => setReloadKey((value) => value + 1)}
                  >
                    再试一次
                  </button>
                </div>
              ) : null}

              {listStatus === "success" ? (
                <StatusMessage
                  status={deleteFeedback.status}
                  message={deleteFeedback.message}
                  className="notes-action-feedback"
                />
              ) : null}

              {listStatus === "success" && notes.length === 0 ? (
                <div className="state-panel state-panel--empty">
                  <span className="empty-mark" aria-hidden="true">
                    ✎
                  </span>
                  <p className="state-title">这里还空着</p>
                  <p className="state-text">在左边写下第一条笔记吧，一句话也可以。</p>
                </div>
              ) : null}

              {listStatus === "success" && notes.length > 0 ? (
                <ul className="notes-list">
                  {notes.map((note) => (
                    <li className="note-entry" key={note.id}>
                      <p className="note-content">{note.content}</p>
                      <div className="note-entry-footer">
                        <time dateTime={note.created_at}>{formatNoteTime(note.created_at)}</time>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => handleDelete(note.id)}
                          disabled={isDeleting || isCreating}
                          aria-label={`删除这条笔记：${note.content.slice(0, 24)}${
                            note.content.length > 24 ? "…" : ""
                          }`}
                        >
                          {isDeleting && deleteFeedback.noteId === note.id
                            ? "删除中…"
                            : "删除"}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="notes-card-foot">写下来的，都是今天送给自己的小礼物。</p>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
