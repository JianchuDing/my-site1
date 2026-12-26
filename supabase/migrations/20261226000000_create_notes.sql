-- 开心点咯 · 私人笔记
--
-- 使用方法：
--   1. 打开 Supabase Dashboard → SQL Editor，新建查询并完整执行本文件。
--   2. 在 Authentication → URL Configuration 中，把本地开发地址
--      http://localhost:3000/auth/confirm（以及正式域名的同一路径）
--      加入 Redirect URLs。
--   3. 在 Authentication → Emails 的 Confirm signup 模板中，把确认链接
--      指向 {{ .SiteURL }}/auth/confirm，并带上 token_hash 与 type=email。
--      应用同时支持 Supabase 默认确认链接返回的 PKCE code。
--
-- 权限边界全部在本文件里：笔记正文、用户归属与增删查都由 Postgres RLS 决定。

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  constraint notes_content_length_check check (char_length(btrim(content)) between 1 and 2000)
);

comment on table public.notes is '登录用户自己的私人笔记；访问权限由 RLS 策略决定。';
comment on column public.notes.user_id is '归属用户；默认取自已验证的 JWT 中的 auth.uid()。';

create index if not exists notes_user_id_created_at_idx
  on public.notes (user_id, created_at desc);

-- 先收回表的全部权限，再只把需要的三种操作授予已登录角色。
-- 不开放修改权限，也不提供 UPDATE 策略。
revoke all on table public.notes from anon, authenticated;
grant select, insert, delete on table public.notes to authenticated;

alter table public.notes enable row level security;

drop policy if exists "notes: owner can read" on public.notes;
create policy "notes: owner can read"
  on public.notes
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "notes: owner can insert" on public.notes;
create policy "notes: owner can insert"
  on public.notes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "notes: owner can delete" on public.notes;
create policy "notes: owner can delete"
  on public.notes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
