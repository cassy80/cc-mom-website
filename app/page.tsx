import type { Metadata } from 'next';
import './home-lab.css';

export const metadata: Metadata = {
  title: 'CC妈育见AI · AI互动学习实验室',
  description: '跟着CC妈探索历史时空博物馆、魔法物理实验书和小学数学知识地图。',
  alternates: { canonical: 'https://ccma-ai.com/' },
};

export default function Home() {
  return (
    <div className="ccma-home">
      <a className="skip" href="#learning-tools">
        跳到产品展示
      </a>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#top">
            <span>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-36 12 12)">
                </ellipse>
                <ellipse cx="12" cy="12" rx="4" ry="10" transform="rotate(-36 12 12)">
                </ellipse>
                <circle cx="12" cy="12" r="1" fill="currentColor">
                </circle>
              </svg>
            </span>
            CC妈育见AI
          </a>
          <nav aria-label="主导航">
            <a href="#learning-tools">
              AI学习工具
            </a>
            <a href="#course">
              实战课程
            </a>
            <a href="/about">
              关于我
            </a>
          </nav>
        </div>
      </header>
      <main id="top" className="wrap">
        <section className="hero">
          <div>
            <span className="eyebrow">
              AI × EDUCATION
            </span>
            <h1>
              用AI，重新想象孩子的学习方式
            </h1>
            <p>
              一个妈妈的AI教育实验室，让学习从被动接受走向主动探索。
            </p>
          </div>
          <figure className="family">
            <img className="family-photo" src="/images/cc-mom-hero-avatar.jpg" width="720" height="801" alt="CC妈和孩子的合影" />
            <figcaption>
              CC妈育见AI
            </figcaption>
          </figure>
        </section>
        <section id="learning-tools">
          <div className="heading">
            <h2>
              AI互动学习实验室
            </h2>
            <small>
              持续更新
            </small>
          </div>
          <div className="products">
            <a className="product history" href="/history">
              <div className="visual">
                <img src="/home-lab/history-480.webp" srcSet="/home-lab/history-480.webp 480w, /home-lab/history-960.webp 960w" sizes="(max-width:760px) 94vw,(max-width:1350px) 31vw,400px" width="960" height="640" alt="鎏金星轨下的古代宫殿与朝代时间轴" />
                <i className="dust" aria-hidden="true">
                </i>
              </div>
              <div className="body">
                <h3>
                  历史时空博物馆
                </h3>
                <p>
                  沿着朝代时间轴，走进古人的世界。
                </p>
                <span className="action">
                  进入博物馆
                  <b>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14m-6-6 6 6-6 6">
                      </path>
                    </svg>
                  </b>
                </span>
              </div>
            </a>
            <a className="product physics" href="/physics">
              <div className="visual">
                <img src="/home-lab/physics-v4-480.webp" srcSet="/home-lab/physics-v4-480.webp 480w, /home-lab/physics-v4-960.webp 960w" sizes="(max-width:760px) 94vw,(max-width:1350px) 31vw,400px" width="960" height="640" alt="孩子微笑观察书上的凸透镜聚光和电磁线圈实验" />
                <i className="dust" aria-hidden="true">
                </i>
              </div>
              <div className="body">
                <h3>
                  魔法物理实验书
                </h3>
                <p>
                  翻开立体实验书，亲手验证物理原理。
                </p>
                <span className="action">
                  开始实验
                  <b>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14m-6-6 6 6-6 6">
                      </path>
                    </svg>
                  </b>
                </span>
              </div>
            </a>
            <a className="product math" href="/map">
              <div className="visual">
                <img src="/home-lab/math-v4-480.webp" srcSet="/home-lab/math-v4-480.webp 480w, /home-lab/math-v4-960.webp 960w" sizes="(max-width:760px) 94vw,(max-width:1350px) 31vw,400px" width="960" height="640" alt="分数、图形与几何、统计与概率在立体知识图谱中相连" />
                <i className="dust" aria-hidden="true">
                </i>
              </div>
              <div className="body">
                <h3>
                  小学数学知识地图
                </h3>
                <p>
                  串起 148 个知识点，找到下一步学习方向。
                </p>
                <span className="action">
                  探索地图
                  <b>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14m-6-6 6 6-6 6">
                      </path>
                    </svg>
                  </b>
                </span>
              </div>
            </a>
          </div>
        </section>
        <section>
          <h2>
            更多AI学习工具
          </h2>
          <div className="tiles">
            <a className="tile" href="/english">
              <span className="symbol">
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 5h12M8 2v3m4 0c-1 5-4 8-9 11m2-8c1 3 3 5 6 7m2 7 4-12 5 12m-7-4h5">
                  </path>
                </svg>
              </span>
              <div>
                <h3>
                  英语学习空间
                </h3>
                <p>
                  从单词积累到科学复习
                </p>
              </div>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14m-6-6 6 6-6 6">
                </path>
              </svg>
            </a>
            <a className="tile" href="/games">
              <span className="symbol">
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 6h8c3 0 4 2 5 6l1 4c.5 4-2 5-5 2l-2-2H9l-2 2c-3 3-5.5 2-5-2l1-4c1-4 2-6 5-6Z">
                  </path>
                  <path d="M5 11h5m-2.5-2.5v5M16 10h.1M18 12h.1">
                  </path>
                </svg>
              </span>
              <div>
                <h3>
                  益智游戏空间
                </h3>
                <p>
                  在游戏中练习观察与推理
                </p>
              </div>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14m-6-6 6 6-6 6">
                </path>
              </svg>
            </a>
          </div>
        </section>
        <section id="course">
          <h2>
            跟着CC妈学AI
          </h2>
          <div className="course">
            <div>
              <h3>
                AI家长实战课
              </h3>
              <p>
                学习工作台搭建教程
              </p>
            </div>
            <div className="course-links">
              <a className="course-shop" href="https://xhslink.com/m/83ZCFCTnLYP" target="_blank" rel="noopener noreferrer">
                去小红书看课 ↗
              </a>
              {/* 微信店铺上线时，给下方入口添加 href 属性，按钮即会显示。 */}
              <a className="course-shop wechat-shop" target="_blank" rel="noopener noreferrer">
                去微信店铺看课 ↗
              </a>
              <a className="course-contact" href="/contact">
                咨询课程
              </a>
            </div>
          </div>
        </section>
        <section className="stories">
          <a href="/about">
            <h3>
              关于我
            </h3>
            <p>
              认识CC妈与她的家庭教育实践
            </p>
          </a>
          <a href="/xiaohongshu">
            <h3>
              小红书精选
            </h3>
            <p>
              看看日常陪学中的工具与发现
            </p>
          </a>
          <a href="/articles">
            <h3>
              原创文章
            </h3>
            <p>
              阅读AI教育实践记录与方法
            </p>
          </a>
        </section>
        <footer>
          <div>
            <strong>
              CC妈育见AI
            </strong>
            <a href="/resources">
              资源中心
            </a>
            <a href="/contact">
              联系我
            </a>
          </div>
          <details>
            <summary>
              常用AI工具与站点导航
            </summary>
            <div className="all">
              <a href="https://www.doubao.com">
                豆包 字节跳动出品的AI助手，易上手
              </a>
              <a href="https://chat.openai.com">
                ChatGPT OpenAI开发的强大AI模型
              </a>
              <a href="https://kimi.moonshot.cn">
                Kimi 月之暗面出品，中文处理能力强
              </a>
              <a href="https://www.deepseek.com">
                DeepSeek 深度求索，国产开源AI
              </a>
              <a href="https://gemini.google.com">
                Gemini Google开发的多模态AI
              </a>
              <a href="https://qianwen.aliyun.com">
                千问 阿里云通义千问，中文大模型
              </a>
              <a href="https://www.trae.ai">
                Trae AI创作工具
              </a>
              <a href="https://qoder.ai">
                Qoder AI编程辅助工具
              </a>
              <a href="https://manus.im">
                Manus AI写作工具
              </a>
              <a href="https://cursor.sh">
                Cursor AI编程工具
              </a>
              <a href="https://claude.ai">
                Claude Code AI编程助手
              </a>
              <a href="https://www.midjourney.com">
                Midjourney AI绘画工具
              </a>
              <a href="https://www.xiaohongshu.com/user/profile/5ac5cc5411be107deceab7f9">
                官方小红书：CC妈育见AI ↗ （在新标签页打开）
              </a>
              <a href="/articles/2026-global-parenting-roadmap">
                2026 全球 AI 养育图谱：从技术小白到 AI 指挥官的进阶路径
              </a>
              <a href="/articles/ai-hallucination-detection">
                当 AI 说谎时，你的孩子能发现吗？
              </a>
              <a href="/articles/three-prompt-games-for-kids">
                今晚就能玩：3 个简单的小游戏，让孩子瞬间掌握 Prompt 核心技巧
              </a>
              <a href="/ai-news">
                AI教育资讯
              </a>
              <a href="/faq">
                常见问题
              </a>
              <a href="mailto:contact@ccma-ai.com">
                Email contact@ccma-ai.com
              </a>
            </div>
          </details>
        </footer>
      </main>
    </div>
  );
}
