"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { CategoryFilter } from "./category-filter";
import { PostList } from "./post-list";
import type { Post } from "@/lib/post-types";
import styles from "./catalog.module.css";

type ExplorerProps = {
  posts: Post[];
  email?: string;
  repository?: string;
};

function counts(values: string[]) {
  const result = new Map<string, number>();
  for (const value of values) result.set(value, (result.get(value) ?? 0) + 1);
  return result;
}

export function FilteredPosts(props: ExplorerProps) {
  const params = useSearchParams();
  return <PostExplorer {...props} category={params.get("category")} tag={params.get("tag")} />;
}

export function PostExplorer({ posts, email, repository, category, tag }: ExplorerProps & {
  category?: string | null;
  tag?: string | null;
}) {
  const categories = counts(posts.map((post) => post.category));
  const selected = !tag && category && categories.has(category) ? category : "全部";
  const visible = tag ? posts.filter((post) => post.tags.includes(tag))
    : selected === "全部" ? posts.slice(1) : posts.filter((post) => post.category === selected);
  const tags = counts(posts.flatMap((post) => [...new Set(post.tags)]));
  const common = [...tags].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const collections = [...categories].filter(([, count]) => count > 1).slice(0, 3);

  function filter(key: "category" | "tag", value: string) {
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    url.searchParams.delete("tag");
    if (value !== "全部" && !(key === "tag" && value === tag)) url.searchParams.set(key, value);
    window.history.pushState(null, "", url);
    document.getElementById("notes")?.scrollIntoView();
  }

  return (
    <section className={styles.columns} id="notes" aria-label="笔记">
      <div>
        <CategoryFilter
          label="文章分类" options={["全部", ...categories.keys()]} selected={selected}
          onSelect={(key) => filter("category", key)}
          count={!tag && selected === "全部" ? "共 " + posts.length + " 篇" : visible.length + " 篇"}
        />
        {tag && (
          <button className={styles.reset} onClick={() => filter("tag", tag)} aria-label={"清除主题 " + tag}>
            {tag} <X size={13} />
          </button>
        )}
        {visible.length ? <PostList key={tag || selected} posts={visible} /> : (
          <p className={styles.empty}>暂无其他笔记</p>
        )}
      </div>
      <aside className={styles.sidebar}>
        {collections.length > 0 && (
          <section>
            <h2 className={styles.kicker}>近期合集</h2>
            <ul>
              {collections.map(([name, count]) => (
                <li key={name}>
                  <button type="button" aria-pressed={selected === name} onClick={() => filter("category", name)}>
                    {name}<span className={styles.count}>{count} 篇</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {common.length > 0 && (
          <section>
            <h2 className={styles.kicker}>常用主题</h2>
            <div className={styles.topics}>
              {common.map(([topic]) => (
                <button className="tag-item" type="button" key={topic} aria-pressed={tag === topic} onClick={() => filter("tag", topic)}>
                  {topic}
                </button>
              ))}
            </div>
          </section>
        )}
        <section className={styles.archive}>
          <h2>更新与归档</h2>
          <p>通过 <a href="/feed.xml">RSS</a> 订阅笔记，或查看<Link href="/timeline">更新记录</Link>。</p>
          <div>
            {repository && <a href={repository} target="_blank" rel="noreferrer">GitHub ↗</a>}
            {email && <a href={"mailto:" + email}>{email}</a>}
          </div>
        </section>
      </aside>
    </section>
  );
}
