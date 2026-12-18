import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Feature } from "@/components/feature";
import { PostExplorer, FilteredPosts } from "@/components/post-explorer";
import { getPosts } from "@/lib/posts";
import { readingTime } from "@/lib/post-types";
import { getSite } from "@/lib/site";

export default async function Home() {
  const [posts, { repository, email }] = await Promise.all([getPosts(), getSite()]);
  const explorer = { posts, repository, email };
  const featured = posts[0];

  return (
    <main className="paper-page" id="main-content">
      {featured ? (
        <Feature
          label="精选长文"
          meta={<span><time dateTime={featured.date}>{featured.date.replaceAll("-", ".")}</time> · {readingTime(featured)}</span>}
          title={featured.title}
          href={"/blog/" + featured.slug}
          description={featured.description}
        >
          <Link href={"/blog/" + featured.slug}>阅读全文 <ArrowRight size={16} /></Link>
        </Feature>
      ) : <h1>笔记</h1>}
      <Suspense fallback={<PostExplorer {...explorer} />}>
        <FilteredPosts {...explorer} />
      </Suspense>
    </main>
  );
}
