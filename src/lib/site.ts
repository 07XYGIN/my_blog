import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { getPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import { parseResumeHeader } from "@/lib/resume.mjs";

export const getResume = cache(async () => {
  const source = await readFile(path.join(process.cwd(), "content/resume.md"), "utf8");
  return { source, ...parseResumeHeader(source) };
});

export const getSite = cache(async () => {
  const [{ name, github, website, email }, posts, projects] = await Promise.all([
    getResume(), getPosts(), getProjects(),
  ]);
  const blog = projects.find((project) => website && project.links.demo?.replace(/\/+$/, "") === website);
  const author = posts[0]?.author || name;
  return {
    author,
    github,
    email,
    url: (process.env.SITE_URL || website)?.replace(/\/+$/, ""),
    repository: blog?.links.source,
    description: blog?.summary ?? author + " 的技术笔记与项目记录",
  };
});
