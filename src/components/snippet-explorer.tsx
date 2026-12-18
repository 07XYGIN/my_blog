"use client";

import { ArrowRight, Check, Copy, Search } from "lucide-react";
import Link from "next/link";
import { isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import type { CodeSnippet } from "@/lib/snippets";
import { groupSnippets } from "@/lib/snippet-groups";
import styles from "./snippet-explorer.module.css";

type Snippet = Pick<CodeSnippet, "slug" | "title" | "description" | "language" | "tags"> & {
  category: string;
  searchText: string;
  preview: ReactNode;
};

function codeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(codeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return codeText(node.props.children);
  return "";
}

export function CodePreview({ children, language }: { children: ReactNode; language?: string }) {
  const code = codeText(children).replace(/\n$/, "");
  const [feedback, setFeedback] = useState("");
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setFeedback("已复制");
    } catch {
      setFeedback("请手动复制");
    }
    timer.current = window.setTimeout(() => setFeedback(""), 1600);
  }


  return (
    <div className={styles.command}>
      {language && <span className={styles.language}>{language}</span>}
      <pre tabIndex={0}><code>{children}</code></pre>
      <button type="button" onClick={copy} aria-label={feedback || "复制代码"} title={feedback || "复制代码"}>
        {feedback === "已复制" ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">{feedback}</span>
      </button>
    </div>
  );
}

export function SnippetExplorer({ snippets }: { snippets: Snippet[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matched = snippets.filter((item) => terms.every((term) => item.searchText.toLowerCase().includes(term)));
  const groups = groupSnippets(matched);
  const visible = groups.filter(({ category }) => !topic || category === topic);

  function reset() {
    setTopic("");
    setQuery("");
  }

  return (
    <>
      <header className={styles.header}>
        <h1>速查</h1>
        <label>
          <Search size={16} aria-hidden />
          <input type="search" aria-label="过滤速查" placeholder="搜索代码、命令或标签"
            value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </header>
      <div className={styles.layout}>
        <aside role="group" aria-label="速查分类">
          <button type="button" aria-pressed={!topic} onClick={() => setTopic("")}>
            全部速查<span>{matched.length}</span>
          </button>
          {groupSnippets(snippets).map(({ category }) => (
            <button type="button" key={category} aria-pressed={category === topic} onClick={() => setTopic(category)}>
              {category}<span>{groups.find((group) => group.category === category)?.items.length ?? 0}</span>
            </button>
          ))}
        </aside>
        <section key={topic} aria-label="速查结果">
          {visible.flatMap(({ items }) => items.map((item) => (
            <article key={item.slug} id={"snippet-" + item.slug}>
              <header>
                <h2><Link href={"/snippets/" + item.slug}>{item.title} <ArrowRight size={16} /></Link></h2>
                <span>{item.category} · {item.language}</span>
              </header>
              <p>{item.description}</p>
              {item.preview}
            </article>
          )))}
          {!visible.length && (
            <p role="status">没有匹配的速查。<button type="button" onClick={reset}>清除筛选</button></p>
          )}
        </section>
      </div>
    </>
  );
}
