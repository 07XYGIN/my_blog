import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import Link from "next/link";
import { ProjectList } from "@/components/project-list";
import { getPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";

const directions = [
  {
    title: "Web 工程",
    description: "从组件到页面，构建博客、管理端和客户端应用。",
    stack: "React / Next.js / Vue / TypeScript / Tailwind CSS",
  },
  {
    title: "后端与数据",
    description: "接口设计、数据建模、持久化与缓存。",
    stack: "Python / FastAPI / Java / Spring Boot / PostgreSQL / Redis",
  },
  {
    title: "AI 应用与 Agent",
    description: "围绕长期记忆、工具调用与流式响应。",
    stack: "LangGraph / LangChain / pgvector",
  },
];

export default async function AboutPage() {
  const [posts, projects] = await Promise.all([getPosts(), getProjects()]);
  const featured = projects.filter(
    (project) => project.title === "Aura" || project.title === "Templates",
  );
  return (
    <main className="container editorial-page about-page" id="main-content">
      <header className="page-heading about-intro">
        <div>
          <h1>
            
          </h1>
          <p>
            
          </p>
          <div className="about-contact">
            <a
              className="text-link focus-ring"
              href="https://github.com/07XYGIN"
              rel="noreferrer"
              target="_blank"
            >
              <GitHubIcon size={16} />
              GitHub
              <ArrowUpRight size={14} />
            </a>
            <a className="text-link focus-ring" href="mailto:xygin0708@163.com">
              <Mail size={16} />
              xygin0708@163.com
            </a>
          </div>
        </div>
      </header>
    </main>
  );
}
