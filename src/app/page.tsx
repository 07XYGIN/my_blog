import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Feature } from '@/components/feature';
import { PostExplorer, FilteredPosts } from '@/components/post-explorer';
import { getPosts } from '@/lib/posts';
import { readingTime } from '@/lib/post-types';
import { getSite } from '@/lib/site';

export default async function Home() {
  const [posts, { repository, email }] = await Promise.all([getPosts(), getSite()]);
  const featured = posts[0];
  const explorer = {
    posts,
    repository,
    email,
    feature: featured ? (
      <Feature
        label=""
        meta={
          <>
            <span>
              {featured.category} · {featured.type}
            </span>
            <span>
              <time dateTime={featured.date}>{featured.date.replaceAll('-', '.')}</time> ·{' '}
              {readingTime(featured)}
            </span>
          </>
        }
        title={featured.title}
        href={'/blog/' + featured.slug}
        description={featured.description}
      >
        <Link href={'/blog/' + featured.slug}>
          阅读全文 <ArrowRight size={16} />
        </Link>
      </Feature>
    ) : null,
  };

  return (
    <main className="paper-page" id="main-content">
      <Suspense fallback={<PostExplorer {...explorer} />}>
        <FilteredPosts {...explorer} />
      </Suspense>
    </main>
  );
}
