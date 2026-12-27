import 'server-only';

import { stripMdxForSearch } from '@/lib/mdx-content';
import { getSearchDocuments } from '@/lib/posts';
import { getProjects } from '@/lib/projects';
import { getCodeSnippets } from '@/lib/snippets';
import { getSnippetCategory } from '@/lib/snippet-groups';

export type KnowledgeDocument = {
  href: string;
  title: string;
  meta: string;
  keywords: string;
  text: string;
};

export async function getKnowledgeDocuments(): Promise<KnowledgeDocument[]> {
  const [posts, projects, snippets] = await Promise.all([
    getSearchDocuments(),
    getProjects(),
    getCodeSnippets(),
  ]);
  const notes = posts.map((item) => ({
    href: '/blog/' + item.slug,
    title: item.title,
    meta: '笔记 · ' + item.type + ' · ' + item.date.replaceAll('-', '.'),
    keywords: [item.category, ...item.tags, ...item.headings].join(' '),
    text: item.description + ' ' + item.text,
  }));
  const works = projects.map((item) => ({
    href: '/projects/' + item.slug,
    title: [item.title, item.subtitle].filter(Boolean).join(' — '),
    meta: '项目 · ' + item.stack.slice(0, 2).join(' · '),
    keywords: [item.category, ...item.stack].join(' '),
    text: item.summary + ' ' + stripMdxForSearch(item.source),
  }));
  const references = snippets.map((item) => ({
    href: '/snippets/' + item.slug,
    title: item.title,
    meta: '速查 · ' + item.type + ' · ' + item.language,
    keywords: [getSnippetCategory(item), ...item.tags, ...item.previewItems].join(' '),
    text: item.description + ' ' + stripMdxForSearch(item.source),
  }));

  const groups = [notes, works, references];
  return [
    ...groups.flatMap((group) => group.slice(0, 1)),
    ...groups.flatMap((group) => group.slice(1)),
  ];
}
