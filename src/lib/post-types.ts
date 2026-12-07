export const categories = ["全部", "前端", "Python", "Java", "Agent", "数据库", "其他", "踩坑","复盘"] as const;
export type PostCategory = Exclude<(typeof categories)[number], "全部">;

export type Post = {
  slug: string;
  title: string;
  description: string;
  category: PostCategory;
  tags: string[];
  date: string;
  readTime: string;
  author: string;
};
