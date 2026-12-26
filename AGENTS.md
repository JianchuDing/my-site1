# 开心点咯 · 项目说明书

## 这个项目是什么

「开心点咯」原先是只有一个静态页面的个人小站，现在用 Next.js App Router 承载。
访客可以看首页；注册并登录后，每位用户可以在自己的私人笔记本里添加、查看和删除纯文本笔记。

公开首页保留原来的文案、配色和 CSS 插画；登录、注册和笔记页延续同一套纸张、草绿、粉色手写风格。
页面不依赖外部字体、图片或图标库。

## 怎么预览

1. 在 `.env.local` 中只填写 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 这两个公开变量。
2. 在 Supabase 的 SQL Editor 执行 `supabase/migrations/20261226000000_create_notes.sql`。
3. 在 Supabase 的 URL Configuration 中允许 `/auth/confirm` 回调，并按需要配置注册确认邮件；该路由同时处理 `token_hash` 和 PKCE `code`。
4. 运行 `npm run dev`，打开 `http://localhost:3000`。

检查命令：`npm run typecheck`、`npm run build`。

## 登录与数据权限

- 登录状态只使用 `@supabase/ssr` 的 Cookie 会话；`proxy.ts` 调用 `supabase.auth.getClaims()` 刷新令牌，服务端页面再次核验身份。不要用 `getSession()` 的返回值代替服务端身份验证。
- 浏览器只调用 Next.js Server Actions；所有认证和笔记读写都在服务端通过 `supabase-js` 完成。数据库访问权限由 `notes` 表的 RLS 策略决定，不能把前端的按用户筛选当成安全边界。
- 前端只能接触上述两个公开环境变量，不引入其他 Supabase 凭据。

## 文件结构

```text
my-site/
├── app/                  # 页面、根布局、全局样式、邮件确认 Route Handler
│   └── actions/          # 认证与笔记的 Server Actions
├── components/           # 站点外壳、认证表单、状态提示、笔记工作区
├── lib/                  # Supabase 客户端、错误文案、通知与共享类型
├── supabase/migrations/  # notes 表、索引、授权与 RLS 策略
├── proxy.ts              # Next.js 16 会话刷新入口
└── app/globals.css       # 首页原有样式 + 登录与笔记样式
```

## 协作规矩

1. 只改用户明确要求的地方，不顺手改动其他内容。
2. 动手修改前，先用简单的话告诉用户打算怎么改。
3. 视觉样式继续写在 `app/globals.css`，延续原有风格，不引入外部字体、图片或 UI 框架。
4. 保留 RLS 作为权限边界，不添加前端过滤式的“安全措施”。
5. 每做完一件事，提醒用户用 Git 存档。
