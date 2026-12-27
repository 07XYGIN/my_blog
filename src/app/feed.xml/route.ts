import { getPosts } from '@/lib/posts';

import { getSite } from '@/lib/site';

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const dynamic = 'force-static';

export async function GET() {
  const [posts, { url: siteUrl, author, description }] = await Promise.all([getPosts(), getSite()]);
  if (!siteUrl) throw new Error('请在简历中填写网站链接或设置 SITE_URL');
  const items = posts.map((post) => {
    const url = `${siteUrl}/blog/${encodeURIComponent(post.slug)}`;
    const pubDate = new Date(`${post.date}T00:00:00.000Z`).toUTCString();

    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category)}</category>
      <category>${escapeXml(post.type)}</category>
      <pubDate>${pubDate}</pubDate>
    </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(author)} | 技术笔记与项目</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(description)}</description>
    <language>zh-CN</language>
${items.join('\n')}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
