import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Feature } from "@/components/feature";
import { ProjectList } from "@/components/project-list";
import { getProjects } from "@/lib/projects";

export const metadata = {
  title: "项目",
  description: "持续构建的应用和工具，以及背后的技术选择和实践记录。",
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  const featured = projects[0];
  const items = projects.map(({ slug, title, summary, stack, links, category }) => ({
    slug, title, summary, stack, links, category,
  }));

  return (
    <main className="paper-page" id="main-content">
      {featured ? (
        <Feature
          label="代表作品"
          meta={<span>{featured.stack.slice(0, 3).join(" · ")}</span>}
          title={[featured.title, featured.subtitle].filter(Boolean).join(" — ")}
          href={"/projects/" + featured.slug}
          description={featured.summary}
        >
          {featured.links.demo
            ? <a href={featured.links.demo} target="_blank" rel="noreferrer">在线演示 <ArrowUpRight size={16} /></a>
            : <Link href={"/projects/" + featured.slug}>项目记录 <ArrowRight size={16} /></Link>}
          <a href={featured.links.source} target="_blank" rel="noreferrer">查看源码 <ArrowUpRight size={15} /></a>
        </Feature>
      ) : <h1>项目</h1>}
      <ProjectList projects={items} />
    </main>
  );
}
