"use client";

import { Search } from "lucide-react";
import { Dialog } from "radix-ui";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KnowledgeDocument } from "@/lib/search";
import styles from "./knowledge-search.module.css";

function search(documents: KnowledgeDocument[], query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return documents.slice(0, 3);
  return documents.map((item) => {
    const fields = [item.title, item.keywords, item.meta, item.text].map((value) => value.toLowerCase());
    let score = 0;
    for (const term of terms) {
      const index = fields.findIndex((field) => field.includes(term));
      if (index === -1) return { item, score: 0 };
      score += [20, 12, 8, 3][index];
    }
    return { item, score };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

export function KnowledgeSearch({ documents }: { documents: KnowledgeDocument[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(documents, query), [documents, query]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger aria-label="搜索" aria-keyshortcuts="Control+k Meta+k" className="open-search" title="搜索 (Ctrl / ⌘ + K)">
        <Search aria-hidden size={14} />搜索
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.panel} aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            const links = Array.from(list.current?.querySelectorAll("a") ?? []);
            if (event.key === "Enter" && event.target === input.current) links[0]?.click();
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            const index = links.findIndex((link) => link === document.activeElement);
            const next = index + (event.key === "ArrowDown" ? 1 : -1);
            (links[next] ?? input.current)?.focus();
          }}>
          <Dialog.Title className="sr-only">搜索全站</Dialog.Title>
          <div className={styles.field}>
            <Search aria-hidden size={18} />
            <input
              ref={input} type="search" aria-label="搜索关键词" value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索文章、项目或速查命令…"
            />
            <Dialog.Close aria-label="关闭搜索">ESC</Dialog.Close>
          </div>
          <div className={styles.results} ref={list}>
            {results.map(({ href, title, meta }) => (
              <Link key={href} href={href} onClick={() => changeOpen(false)}>
                {title}<span>{meta}</span>
              </Link>
            ))}
            {!results.length && <p role="status">没有找到相关内容，请换个关键词试试。</p>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
