import type { Metadata } from 'next';
import { BookOpen } from 'lucide-react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMdxComponents } from '@/components/mdx/mdx-blocks';
import { ReadingLayout } from '@/components/reading-layout';
import { RelatedLinks } from '@/components/related-links';
import { originPostSlug } from '@/lib/content-catalog';
import { mdxOptions } from '@/lib/mdx-options';
import { getPosts } from '@/lib/posts';
import { getSnippetCategory } from '@/lib/snippet-groups';
import { getCodeSnippet, getCodeSnippets } from '@/lib/snippets';

export const dynamicParams = false;
type SnippetPageProps = { params: Promise<{ slug: string[] }> };
const emptySnippetsParams = { slug: ['__no_visible_snippets__'] };
export async function generateStaticParams() {
  const snippets = await getCodeSnippets();
  if (!snippets.length) return [emptySnippetsParams];
  return snippets.map((snippet) => ({
    slug: snippet.slug.split('/'),
  }));
}
export async function generateMetadata({ params }: SnippetPageProps): Promise<Metadata> {
  const snippet = await getCodeSnippet((await params).slug.join('/'));
  if (!snippet) notFound();
  return {
    title: `${snippet.title} | 速查`,
    description: snippet.description,
  };
}

export default async function SnippetPage({ params }: SnippetPageProps) {
  const slug = (await params).slug.join('/');
  const [snippets, posts] = await Promise.all([getCodeSnippets(), getPosts()]);
  const snippet = snippets.find((item) => item.slug === slug);
  if (!snippet) notFound();
  const category = getSnippetCategory(snippet);
  const origin = originPostSlug(snippet.originHref);
  const showSource = !origin || posts.some((post) => post.slug === origin);
  const relatedPosts = posts.filter(
    (post) => post.slug !== origin && snippet.relatedPosts.includes(post.slug)
  );
  const content = await MDXRemote({
    source: snippet.source,
    options: { mdxOptions },
    components: getMdxComponents(new Map()),
  });
  const related = snippets
    .filter((item) => item.slug !== slug && item.tags.some((tag) => snippet.tags.includes(tag)))
    .sort(
      (a, b) =>
        b.tags.filter((tag) => snippet.tags.includes(tag)).length -
        a.tags.filter((tag) => snippet.tags.includes(tag)).length
    )
    .slice(0, 3);
  return (
    <ReadingLayout
      backHref={`/snippets#snippet-${slug}`}
      backLabel="返回速查"
      toc={snippet.toc}
      header={
        <>
          <div className="reading-tags">
            <Link className="tag" href={'/snippets?category=' + encodeURIComponent(category)}>
              {category}
            </Link>
            <Link className="tag" href={'/snippets?type=' + encodeURIComponent(snippet.type)}>
              {snippet.type}
            </Link>
            {snippet.tags
              .filter((tag) => tag !== category)
              .map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
          </div>
          <h1>{snippet.title}</h1>
          <p className="reading-description">{snippet.description}</p>
          <div className="reading-meta">
            <span>{snippet.language.toUpperCase()}</span>
            {snippet.date ? <time dateTime={snippet.date}>{snippet.date}</time> : null}
            {snippet.originHref && showSource ? (
              <Link className="focus-ring" href={snippet.originHref}>
                <BookOpen size={14} />
                {snippet.originTitle ?? '来源笔记'}
              </Link>
            ) : null}
          </div>
        </>
      }
      footer={
        <>
          <RelatedLinks
            className="related-reading"
            title="相关笔记"
            section="blog"
            items={relatedPosts}
          />
          <RelatedLinks
            className="related-reading"
            title="相关速查"
            section="snippets"
            items={related}
          />
        </>
      }
    >
      {content}
    </ReadingLayout>
  );
}
