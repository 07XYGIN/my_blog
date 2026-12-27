import Link from 'next/link';
import { readingTime, type Post } from '@/lib/post-types';
import styles from './catalog.module.css';

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <div className={styles.rows}>
      {posts.map((post) => (
        <article className={styles.note} key={post.slug}>
          <div className={styles.metadata}>
            <time dateTime={post.date}>{post.date.replaceAll('-', '.')}</time>
            <span>·</span>
            <span>{readingTime(post)}</span>
            <span>·</span>
            <span className={styles.category}>{post.category}</span>
            <span>{post.type}</span>
          </div>
          <h2>
            <Link href={'/blog/' + post.slug}>{post.title}</Link>
          </h2>
          <p>{post.description}</p>
        </article>
      ))}
    </div>
  );
}
