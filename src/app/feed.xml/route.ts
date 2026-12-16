import { getPosts } from "@/lib/posts";

const siteUrl = (process.env.SITE_URL ?? "https://xygin.vercel.app").replace(/\/+$/, "");

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const dynamic = "force-static";

export async function GET() {
  const posts = await getPosts();
  const items = posts.map((post) => {
    const url = `${siteUrl}/blog/${encodeURIComponent(post.slug)}`;
    const pubDate = new Date(`${post.date}T00:00:00.000Z`).toUTCString();

    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${pubDate}</pubDate>
    </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Gin | 技术笔记与项目</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>我的个人技术博客，持续记录 Python、Java、数据库与 Agent 等工程实践。</description>
    <language>zh-CN</language>
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
