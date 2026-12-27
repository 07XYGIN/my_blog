import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getMdxComponents } from '@/components/mdx/mdx-blocks';
import { RelatedLinks } from '@/components/related-links';
import { getPost, getPosts } from '@/lib/posts';
import { getCodeSnippets } from '@/lib/snippets';
import { readingTime } from '@/lib/post-types';
import { mdxOptions } from '@/lib/mdx-options';
import { notFound } from 'next/navigation';
import { CopyArticleAction, Contents, MobileContents, ReadingProgress } from './article-tools';
import styles from './article.module.css';

export const dynamicParams = false;

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.description } : {};
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const [post, posts, snippets] = await Promise.all([getPost(slug), getPosts(), getCodeSnippets()]);
  if (!post) notFound();

  const index = posts.findIndex((item) => item.slug === slug);
  const previous = posts[index + 1];
  const next = posts[index - 1];
  const related = posts
    .filter((item) => item.slug !== slug && item.category === post.category)
    .slice(0, 2);
  const relatedSnippets = snippets.filter((item) => item.relatedPosts.includes(slug));
  const content = await MDXRemote({
    source: post.source,
    options: { mdxOptions, blockJS: false },
    components: getMdxComponents(new Map()),
  });

  return (
    <main className={'paper-page ' + styles.reader} id="main-content">
      <ReadingProgress />
      <Link className={styles.back} href="/blog">
        <ArrowLeft size={15} />
        返回笔记
      </Link>
      <header className={styles.header}>
        <div className={styles.meta}>
          <Link href={'/blog?category=' + encodeURIComponent(post.category) + '#notes'}>
            {post.category}
          </Link>
          <Link href={'/blog?type=' + encodeURIComponent(post.type) + '#notes'}>{post.type}</Link>
          <span>·</span>
          <time dateTime={post.date}>{post.date.replaceAll('-', '.')}</time>
          {post.readTime && (
            <>
              <span>·</span>
              <span>{readingTime(post)}</span>
            </>
          )}
        </div>
        <h1 className={styles.title}>{post.title}</h1>
        <p className={styles.description}>{post.description}</p>
        <div className={styles.author}>
          <span>{post.author}</span>
        </div>
        <div className={styles.tags}>
          {post.tags.map((tag) => (
            <Link
              className={styles.tag}
              href={'/blog?tag=' + encodeURIComponent(tag) + '#notes'}
              key={tag}
            >
              {tag}
            </Link>
          ))}
        </div>
      </header>
      <MobileContents items={post.toc} />
      <div className={styles.grid}>
        <article className={'prose-content ' + styles.body}>{content}</article>
        {post.toc.length > 0 && (
          <aside className={styles.toc}>
            <h2>目录</h2>
            <Contents items={post.toc} />
            <div className={styles.copy}>
              <CopyArticleAction />
            </div>
          </aside>
        )}
      </div>
      <footer className={styles.footer}>
        <RelatedLinks title="相关速查" section="snippets" items={relatedSnippets} />
        <RelatedLinks title="继续阅读" section="blog" items={related} />
        {(previous || next) && (
          <nav className={styles.adjacent} aria-label="相邻文章">
            {previous ? (
              <Link href={'/blog/' + previous.slug}>
                <span>
                  <ArrowLeft size={13} />
                  上一篇
                </span>
                <strong>{previous.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={'/blog/' + next.slug}>
                <span>
                  下一篇
                  <ArrowRight size={13} />
                </span>
                <strong>{next.title}</strong>
              </Link>
            )}
          </nav>
        )}
      </footer>
    </main>
  );
}
