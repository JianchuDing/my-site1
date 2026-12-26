"use server";

import { getNoteErrorMessage } from "@/lib/errors";
import { NOTE_MAX_LENGTH } from "@/lib/notes";
import { createClient } from "@/lib/supabase/server";
import type { DataResult, Note } from "@/lib/types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== "object") {
    return false;
  }

  const note = value as Record<string, unknown>;
  return (
    typeof note.id === "string" &&
    typeof note.content === "string" &&
    typeof note.created_at === "string"
  );
}

/**
 * Every query here goes through supabase-js with the signed-in user's cookies.
 * RLS, not an owner filter in this code, decides which rows are visible,
 * insertable, or deletable.
 */
export async function loadNotesAction(): Promise<DataResult<Note[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("notes")
      .select("id, content, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      return { ok: false, message: getNoteErrorMessage(error, "load") };
    }

    const notes = Array.isArray(data) ? data.filter(isNote) : [];
    return { ok: true, data: notes };
  } catch (error) {
    return { ok: false, message: getNoteErrorMessage(error, "load") };
  }
}

export async function createNoteAction(contentInput: string): Promise<DataResult<Note>> {
  if (typeof contentInput !== "string") {
    return { ok: false, message: "笔记内容格式不正确，请重新输入。" };
  }

  const content = contentInput.trim();

  if (!content) {
    return { ok: false, message: "先写点什么，再记下来吧。" };
  }
  if (content.length > NOTE_MAX_LENGTH) {
    return { ok: false, message: `一条笔记最多 ${NOTE_MAX_LENGTH} 个字符。` };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("notes")
      .insert({ content })
      .select("id, content, created_at")
      .single();

    if (error) {
      return { ok: false, message: getNoteErrorMessage(error, "create") };
    }
    if (!isNote(data)) {
      return { ok: false, message: "笔记没有返回保存结果，请刷新后再试。" };
    }

    return { ok: true, data };
  } catch (error) {
    return { ok: false, message: getNoteErrorMessage(error, "create") };
  }
}

export async function deleteNoteAction(noteId: string): Promise<DataResult<{ id: string }>> {
  if (typeof noteId !== "string" || !UUID_PATTERN.test(noteId)) {
    return { ok: false, message: "这条笔记的编号无效，请刷新页面后再试。" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("notes")
      .delete()
      .eq("id", noteId)
      .select("id");

    if (error) {
      return { ok: false, message: getNoteErrorMessage(error, "delete") };
    }

    // RLS decides whether the row may be deleted. A successful response with
    // no returned row means it was not removed for this account.
    const removed = Array.isArray(data) && data.some((row) => row.id === noteId);
    if (!removed) {
      return { ok: false, message: getNoteErrorMessage(new Error("not removed"), "delete") };
    }

    return { ok: true, data: { id: noteId } };
  } catch (error) {
    return { ok: false, message: getNoteErrorMessage(error, "delete") };
  }
}
