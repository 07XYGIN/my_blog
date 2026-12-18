export type Post = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  date: string;
  readTime: string;
  author: string;
};

export function readingTime(post: Post) {
  return post.readTime?.replace(/\s*分钟$/, " min read") ?? "";
}
