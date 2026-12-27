import 'server-only';

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import {
  readContentType,
  readPreview,
  relatedPostSlugs,
  snippetTypes,
} from '@/lib/content-catalog';
import { isVisibilityLine, parseContentVisibility } from '@/lib/content-visibility';
import { tocFromSource, type TocItem } from '@/lib/mdx-content';

export type CodeSnippet = {
  slug: string;
  title: string;
  description: string;
  category?: string;
  type: (typeof snippetTypes)[number];
  previewItems: string[];
  relatedPosts: string[];
  language: string;
  tags: string[];
  date: string;
  originTitle?: string;
  originHref?: string;
  source: string;
  toc: TocItem[];
};

const codeDirectory = path.join(process.cwd(), 'docs', 'code');

function parseFrontmatter(file: string) {
  const match = file.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { isShown: true, metadata: {}, source: file.trim() };

  const { isShown, source } = parseContentVisibility(match[1], match[2]);

  const metadata = Object.fromEntries(
    match[1]
      .split(/\r?\n/)
      .filter((line) => line.includes(':') && !isVisibilityLine(line))
      .map((line) => {
        const separator = line.indexOf(':');
        return [
          line.slice(0, separator).trim(),
          line
            .slice(separator + 1)
            .trim()
            .replace(/^[']|[']$/g, '')
            .replace(/^[\"]|[\"]$/g, ''),
        ];
      })
  );

  return { isShown, metadata, source };
}

async function getSnippetFiles(directory = codeDirectory): Promise<string[]> {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = await Promise.all(
      entries.map((entry) => {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) return getSnippetFiles(entryPath);
        return entry.isFile() && entry.name.endsWith('.mdx') ? [entryPath] : [];
      })
    );

    return files.flat();
  } catch {
    return [];
  }
}

function slugFromFile(file: string) {
  return path
    .relative(codeDirectory, file)
    .replace(/\\/g, '/')
    .replace(/\.mdx$/, '');
}

function titleFromSlug(slug: string) {
  return path.basename(slug).replace(/[-_]+/g, ' ');
}

function inferLanguage(source: string) {
  return source.match(/^(?:`{3,}|~{3,})([\w-]+)/m)?.[1] ?? 'text';
}

function toSnippet(slug: string, metadata: Record<string, string>, source: string): CodeSnippet {
  return {
    slug,
    title: metadata.title ?? titleFromSlug(slug),
    description: metadata.description ?? '',
    category: metadata.category?.trim() || undefined,
    type: readContentType(metadata.type ?? '代码片段', snippetTypes, slug),
    previewItems: readPreview(metadata.preview),
    relatedPosts: relatedPostSlugs(metadata.relatedPosts, metadata.originHref),
    language: metadata.language ?? inferLanguage(source),
    tags: (metadata.tags ?? '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    date: metadata.date ?? '',
    originTitle: metadata.originTitle,
    originHref: metadata.originHref,
    source,
    toc: tocFromSource(source),
  };
}

export async function getCodeSnippets(): Promise<CodeSnippet[]> {
  const files = await getSnippetFiles();
  const snippets = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(file, 'utf8');
      const { isShown, metadata, source } = parseFrontmatter(raw);
      return isShown ? toSnippet(slugFromFile(file), metadata, source) : null;
    })
  ).then((items) => items.filter((snippet): snippet is CodeSnippet => snippet !== null));

  return snippets.sort(
    (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'zh-Hans-CN')
  );
}

export async function getCodeSnippet(slug: string): Promise<CodeSnippet | null> {
  return (await getCodeSnippets()).find((snippet) => snippet.slug === slug) ?? null;
}
