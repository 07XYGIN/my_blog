import { ArrowRight } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import Link from "next/link";
import { PostExplorer } from "@/components/post-explorer";
import { getPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import { getCodeSnippets } from "@/lib/snippets";

const about_tabs = ["Vue", "React", "NextJS", "Fastapi", "Springboot","LangChain","LangGraph"];

export default async function Home() {
  const [posts] = await Promise.all([
    getPosts(),
    getProjects(),
    getCodeSnippets(),
  ]);
  return (
    <main className="container editorial-page" id="main-content">
      <div className="home-columns">
        <div className="min-w-0">
          <PostExplorer posts={posts.slice(0, 10)} />
          <Link className="text-link archive-link focus-ring" href="/blog">
            全部 {posts.length} 篇笔记
            <ArrowRight size={16} />
          </Link>
        </div>
        <aside aria-label="关于与精选内容" className="home-aside">
          <section className="aside-section">
            <div className="author-mark" aria-hidden>
              关于我
            </div>
            <h2>Gin</h2>
            <p>
              一名热爱技术的开发者，喜欢思考、记录和分享。相信技术可以让生活更有可能。
            </p>
            <div className="aside-links">
              <Link className="text-link focus-ring" href="/about">
                查看更多
                <ArrowRight size={14} />
              </Link>
              <a
                aria-label="GitHub"
                className="icon-button focus-ring"
                href="https://github.com/07XYGIN"
                rel="noreferrer"
                target="_blank"
                title="GitHub"
              >
                <GitHubIcon />
              </a>
            </div>
          </section>
          <section className="aside-section">
            <div className="section-heading">
              <h2>标签</h2>
              <div className="topic-links">
                <div className="grid grid-cols-2">
                  {about_tabs.map((text: string) => (
                    <p key={text} className="tag text-center mr-5 justify-center">{text}</p>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
