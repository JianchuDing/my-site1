import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function hasSignedInViewer() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    return !error && Boolean(data?.claims);
  } catch {
    return false;
  }
}

export default async function HomePage() {
  const isSignedIn = await hasSignedInViewer();

  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>

      <header className="hero" id="top">
        <div className="shell">
          <nav className="topbar" aria-label="页首导航">
            <a className="brand" href="#top" aria-label="开心点咯，回到页首">
              <span className="brand-mark" aria-hidden="true">
                开
              </span>
              <span className="brand-name">开心点咯</span>
            </a>
            <div className="topbar-actions">
              <a className="topbar-quiet-link" href="#contact">
                打个招呼
              </a>
              {isSignedIn ? (
                <Link className="top-link" href="/notes">
                  我的笔记
                  <span className="top-link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              ) : (
                <Link className="top-link" href="/login">
                  登录
                  <span className="top-link-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              )}
            </div>
          </nav>

          <div className="hero-layout">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true"></span>
                一个文学爱好者的开心小站
              </p>
              <h1 className="hero-title">
                开心<span className="title-accent">点</span>咯
              </h1>

              <p className="hero-lead">每天都要想点啥</p>

              <div className="hero-actions">
                <a className="btn-primary" href="#about">
                  认识一下我 <span aria-hidden="true">↓</span>
                </a>
                <a className="text-link" href="#learning">
                  最近在学什么 <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>

            <div className="hero-art" aria-hidden="true">
              <div className="happy-card">
                <span className="sparkle sparkle--one"></span>
                <span className="sparkle sparkle--two"></span>
                <div className="happy-sun">
                  <span className="sun-eye sun-eye--left"></span>
                  <span className="sun-eye sun-eye--right"></span>
                  <span className="sun-cheek sun-cheek--left"></span>
                  <span className="sun-cheek sun-cheek--right"></span>
                  <span className="sun-mouth"></span>
                </div>
                <span className="hill hill--back"></span>
                <span className="hill hill--front"></span>
                <p className="happy-bubble">
                  <span>今天也要</span>
                  <strong>好好吃饭</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="section about" id="about" aria-labelledby="about-title">
          <div className="shell about-grid">
            <div className="about-head">
              <p className="kicker">
                <span className="kicker-no">01</span>
                <span>关于我</span>
              </p>
              <h2 className="section-title" id="about-title">
                我是谁
              </h2>
              <p className="about-scribble" aria-hidden="true">
                做人最重要的就是开心！
              </p>
            </div>

            <div className="about-card">
              <div className="about-text">
                <p>
                  你好呀，欢迎来到<span className="nowrap">「开心点咯」！</span>
                </p>
                <p>
                  我是一个喜欢文学的<span className="nowrap">普通人</span>，
                  <span className="nowrap">平时</span>爱看看书，也喜欢试试
                  <span className="nowrap">新鲜事</span>、琢磨好玩的东西。
                </p>
                <p>
                  这里放着我的小经历、新发现，<span className="nowrap">还有一点小开心</span>。
                </p>
              </div>
              <p className="about-sign">—— 开心点咯的站主</p>
            </div>
          </div>
        </section>

        <section
          className="section panel-section things"
          id="things"
          aria-labelledby="things-title"
        >
          <div className="panel things-panel">
            <div className="shell">
              <div className="section-head--split">
                <div>
                  <p className="kicker">
                    <span className="kicker-no">02</span>
                    <span>三件小事</span>
                  </p>
                  <h2 className="section-title" id="things-title">
                    我做过的三件事
                  </h2>
                </div>
                <p className="section-lead">
                  不是什么大事，就是三件我挺喜欢、也愿意花时间去做的小事。
                </p>
              </div>

              <ol className="thing-list">
                <li className="thing-card">
                  <div className="thing-visual thing-visual--learn" aria-hidden="true">
                    <span className="visual-tag">学习</span>
                    <span className="thing-number">01</span>
                  </div>
                  <div className="thing-body">
                    <h3 className="thing-title">学习 AI</h3>
                    <p className="thing-desc">
                      觉得有趣就试试看，边玩边学。这里可以写写我学 AI 的小发现。
                    </p>
                  </div>
                </li>

                <li className="thing-card">
                  <div className="thing-visual thing-visual--read" aria-hidden="true">
                    <span className="visual-tag">阅读</span>
                    <span className="thing-number">02</span>
                  </div>
                  <div className="thing-body">
                    <h3 className="thing-title">看看小说</h3>
                    <p className="thing-desc">
                      有空就翻两页，跟着故事去冒险。这里可以写写我喜欢的小说。
                    </p>
                  </div>
                </li>

                <li className="thing-card">
                  <div className="thing-visual thing-visual--play" aria-hidden="true">
                    <span className="visual-tag">游戏</span>
                    <span className="thing-number">03</span>
                  </div>
                  <div className="thing-body">
                    <h3 className="thing-title">琢磨下游戏</h3>
                    <p className="thing-desc">
                      喜欢玩，也爱琢磨它为什么好玩。这里可以写写我的游戏小发现。
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section
          className="section panel-section learning"
          id="learning"
          aria-labelledby="learning-title"
        >
          <div className="panel learning-panel">
            <div className="shell learning-grid">
              <div className="learning-copy">
                <p className="kicker kicker--light">
                  <span className="kicker-no">03</span>
                  <span>最近在学</span>
                </p>
                <h2 className="section-title" id="learning-title">
                  最近在学什么
                </h2>
                <p className="learning-lead">
                  最近在学的东西挺多，<span className="nowrap">目标很简单</span>：
                  <span className="nowrap">每天进步一点点</span>，
                  <span className="nowrap">学一点就</span>
                  <span className="nowrap">开心一点</span>。
                </p>
                <p className="learning-desc">
                  这里可以换成我正在学的主题、正在读的书，或者想弄明白的小问题。
                </p>
              </div>

              <div className="learning-note">
                <p className="note-head">
                  我的学习清单 <span>最近</span>
                </p>
                <ul className="note-list">
                  <li className="note-item">
                    <span className="note-key">在学</span>
                    <div>
                      <h3 className="note-title">AI 的日常用法</h3>
                      <p className="note-text">
                        有不懂的就问问它，<span className="nowrap">边用边学</span>。
                      </p>
                    </div>
                  </li>
                  <li className="note-item">
                    <span className="note-key">在读</span>
                    <div>
                      <h3 className="note-title">一本喜欢的小说</h3>
                      <p className="note-text">
                        有空读两页，<span className="nowrap">跟着故事去冒险</span>。
                      </p>
                    </div>
                  </li>
                  <li className="note-item">
                    <span className="note-key">在练</span>
                    <div>
                      <h3 className="note-title">多试一小步</h3>
                      <p className="note-text">
                        不怕不会，<span className="nowrap">先动手试试看</span>。
                      </p>
                    </div>
                  </li>
                </ul>
                <p className="note-foot">学一点，开心一点！</p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="section panel-section contact"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="panel contact-panel">
            <div className="shell contact-grid">
              <div className="contact-copy">
                <p className="kicker">
                  <span className="kicker-no">04</span>
                  <span>打个招呼</span>
                </p>
                <h2 className="section-title" id="contact-title">
                  怎么联系我
                </h2>
                <p className="contact-lead">
                  想聊聊天、交个朋友？
                  <br />
                  欢迎加我 QQ：
                </p>
              </div>

              <div className="contact-card">
                <div className="contact-card-top">
                  <span className="qq-label">QQ</span>
                  <span className="contact-stamp" aria-hidden="true">
                    嗨
                  </span>
                </div>
                <p className="qq-number" aria-label="QQ 号码：865419336">
                  865419336
                </p>
                <p className="contact-card-note">备注「开心点咯」就好。</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer-inner">
          <span className="footer-dots" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
          <p className="footer-title">开心点咯</p>
          <p className="footer-note">今天也要开心哦！</p>
          <a className="back-top" href="#top">
            回到顶部 <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </>
  );
}
