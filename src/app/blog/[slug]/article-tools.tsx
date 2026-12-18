"use client";

import { Link2, List, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { TocItem } from "@/lib/mdx-content";
import styles from "./article.module.css";

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(range > 0 ? (window.scrollY / range) * 100 : 0);
      });
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <div className={styles.progress} style={{ "--reading-progress": `${progress}%` } as React.CSSProperties} aria-hidden="true" />;
}

export function Contents({ items, mobile = false }: { items: TocItem[]; mobile?: boolean }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const headings = items.map(({ id }) => document.getElementById(id)).filter((item): item is HTMLElement => Boolean(item));
    if (!headings.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-10% 0px -78% 0px", threshold: 0 });
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="文章目录" className={mobile ? "article-mobile-list" : "article-toc-list"} ref={nav}>
      {items.map((item) => (
        <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}
          style={{ paddingInlineStart: `${Math.max(item.level - 2, 0) * 12}px` }}>
          {item.title}
        </a>
      ))}
    </nav>
  );
}

export function CopyArticleLink() {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="article-copy" type="button" onClick={copy} aria-live="polite">
      {copied ? <Check size={14} /> : <Link2 size={14} />}
      {copied ? "已复制链接" : "复制文章链接"}
    </button>
  );
}

export function MobileContents({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return (
    <details className="article-mobile-toc">
      <summary><span><List size={15} /> 本页目录</span></summary>
      <Contents items={items} mobile />
    </details>
  );
}

export function CopyArticleAction() {
  return <CopyArticleLink />;
}
