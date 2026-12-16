import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./editorial.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import { getKnowledgeDocuments } from "@/lib/search";

export const metadata: Metadata = {
  title: "技术笔记与项目",
  description: "我的个人技术博客，持续记录 Python、Java、数据库与 Agent 等工程实践，理解系统如何工作，沉淀技术判断。",
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const searchDocuments = await getKnowledgeDocuments();

  return (
    <html data-scroll-behavior="smooth" lang="zh-CN" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `(function(){var t;try{t=localStorage.getItem("gin-theme")}catch(e){}var dark=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark)})()` }} /></head>
      <body>
        <ThemeProvider>
          <SiteHeader searchDocuments={searchDocuments} />
          <div className="site-content" id="page-content" tabIndex={-1}>{children}</div>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
