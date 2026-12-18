import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/noto-serif-sc";
import "@fontsource-variable/noto-sans-sc";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./editorial.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import { getKnowledgeDocuments } from "@/lib/search";
import { getSite } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { author, description } = await getSite();
  return {
    title: { default: `笔记 — ${author}.`, template: `%s — ${author}.` },
    description,
    alternates: { types: { "application/rss+xml": "/feed.xml" } },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [searchDocuments, { author, github, email }] = await Promise.all([getKnowledgeDocuments(), getSite()]);

  return (
    <html data-scroll-behavior="smooth" lang="zh-CN" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `(function(){var t;try{t=localStorage.getItem("gin-theme")}catch(e){}var dark=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark)})()` }} /></head>
      <body>
        <ThemeProvider>
          <SiteHeader author={author} searchDocuments={searchDocuments} />
          <div className="site-content" id="page-content" tabIndex={-1}>{children}</div>
          <SiteFooter author={author} github={github} email={email} />
        </ThemeProvider>
      </body>
    </html>
  );
}
