import { ArrowUpRight, CodeXml, Mail } from "lucide-react";
import Link from "next/link";
import { getSite } from "@/lib/site";
import { getNowSnapshots } from "@/lib/now";
import { getProjects } from "@/lib/projects";
import { getPosts } from "@/lib/posts";
import { getCodeSnippets } from "@/lib/snippets";
import { CopyEmail } from "./copy-email";
import styles from "./about.module.css";

export const metadata = { title: "关于" };

export default async function AboutPage() {
  const [{ github, email, description }, projects, posts, snippets] = await Promise.all([
    getSite(), getProjects(), getPosts(), getCodeSnippets(),
  ]);
  const [latest] = getNowSnapshots();

  return (
    <main className={"paper-page narrow " + styles.about} id="main-content">
      <header>
        <h1>关于</h1>
        <div className={styles.contact}>
          {github && <a href={github} target="_blank" rel="noreferrer"><CodeXml size={16} /> GitHub <ArrowUpRight size={13} /></a>}
          {email && (
            <div>
              <a href={"mailto:" + email}><Mail size={16} />{email}</a>
              <CopyEmail email={email} />
            </div>
          )}
        </div>
      </header>
      <section>
        <h2>这里记录什么</h2>
        <p className={styles.lead}>{description}</p>
        <p>目前收录了 <Link href="/blog">{posts.length} 篇笔记</Link>、<Link href="/projects">{projects.length} 个项目</Link>和 <Link href="/snippets">{snippets.length} 条速查</Link>。</p>
      </section>
      {latest && latest.focus.length > 0 && (
        <section>
          <h2>专注领域</h2>
          <div className={styles.interests}>
            {latest.focus.map(({ label, detail }) => <div key={label}><h3>{label}</h3><p>{detail}</p></div>)}
          </div>
          <p><Link href="/now">查看近况</Link> · <time dateTime={latest.date}>{latest.date}</time></p>
        </section>
      )}
      {projects.length > 0 && (
        <section>
          <h2>项目与技术栈</h2>
          <dl>
            {projects.map(({ slug, title, stack }) => (
              <div key={slug}>
                <dt><Link href={"/projects/" + slug}>{title}</Link></dt>
                <dd>{stack.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <section>
        <h2>更多记录</h2>
        <p><Link href="/about/resume">职业履历</Link> · <Link href="/timeline">构建轨迹</Link> · <Link href="/now/archive">近况归档</Link></p>
      </section>
    </main>
  );
}
