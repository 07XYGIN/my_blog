"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryFilter } from "./category-filter";
import type { Project, ProjectStatus } from "@/lib/projects";
import styles from "./catalog.module.css";

const statusLabels: Record<ProjectStatus, string> = {
  ACTIVE: "进行中",
  SHIPPED: "完成",
  ARCHIVED: "已归档",
};

export function ProjectStatusLabel({ status }: { status: ProjectStatus }) {
  return (
    <span className="project-status" data-status={status}>
      <i aria-hidden />
      {statusLabels[status]}
    </span>
  );
}

type Item = Pick<Project, "slug" | "title" | "summary" | "stack" | "links" | "category">;

export function ProjectList({ projects }: { projects: Item[] }) {
  const [active, setActive] = useState("全部");
  const options = ["全部", ...new Set(projects.map((project) => project.category))];
  const visible = projects.filter((project) => active === "全部" || project.category === active);

  return (
    <section className={styles.projects} aria-label="项目名录">
      <CategoryFilter label="项目分类" options={options} selected={active} onSelect={setActive} count={visible.length + " 个项目"} />
      <div className={styles.rows} key={active}>
        {visible.map((item) => (
          <article className={styles.project} key={item.slug} id={item.slug}>
            <div className={styles.metadata}>
              <span className={styles.category}>{item.category}</span>
              <span>{item.stack.slice(0, 2).join(" · ")}</span>
            </div>
            <section>
              <header>
                <h2><Link href={"/projects/" + item.slug}>{item.title}</Link></h2>
                <a className={styles.source} aria-label={item.title + " 仓库"} href={item.links.source} target="_blank" rel="noreferrer">
                  仓库 <ArrowUpRight size={14} />
                </a>
              </header>
              <p>{item.summary}</p>
            </section>
          </article>
        ))}
      </div>
    </section>
  );
}
