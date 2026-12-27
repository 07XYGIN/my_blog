import { Suspense } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { CodePreview, FilteredSnippets, SnippetExplorer } from '@/components/snippet-explorer';
import styles from '@/components/snippet-explorer.module.css';
import { stripMdxForSearch } from '@/lib/mdx-content';
import { remarkSnippetPreview } from '@/lib/remark-snippet-preview';
import { mdxOptions } from '@/lib/mdx-options';
import { getSnippetCategory } from '@/lib/snippet-groups';
import { getCodeSnippets, type CodeSnippet } from '@/lib/snippets';

export const metadata = {
  title: '速查',
  description: '按技术领域和任务查找常用命令、代码片段、操作教程和 API 参考。',
};

function SnippetPreview({ snippet }: { snippet: CodeSnippet }) {
  const { type, previewItems, source } = snippet;
  if (type === '操作教程') {
    return (
      <ol className={styles.steps} aria-label="操作步骤">
        {previewItems.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    );
  }
  if (type === 'API 参考') {
    return (
      <dl className={styles.methods} aria-label="常用方法">
        {previewItems.map((item) => {
          const [method, ...usage] = item.split(' ');
          return (
            <div key={method}>
              <dt>
                <code>{method}</code>
              </dt>
              <dd>{usage.join(' ')}</dd>
            </div>
          );
        })}
      </dl>
    );
  }

  return (
    <MDXRemote
      source={source}
      options={{
        mdxOptions: {
          ...mdxOptions,
          remarkPlugins: [remarkSnippetPreview, ...(mdxOptions.remarkPlugins ?? [])],
        },
      }}
      components={{
        pre: ({ children }) => <>{children}</>,
        code: ({ children, ...props }) => (
          <CodePreview
            language={
              typeof props['data-language'] === 'string' ? props['data-language'] : undefined
            }
          >
            {children}
          </CodePreview>
        ),
      }}
    />
  );
}

export default async function SnippetsPage() {
  const snippets = (await getCodeSnippets()).map((snippet) => {
    const { slug, title, description, language, tags, type, source, previewItems } = snippet;
    const category = getSnippetCategory(snippet);
    const searchText = [
      title,
      description,
      category,
      type,
      language,
      ...tags,
      ...previewItems,
      stripMdxForSearch(source),
    ].join(' ');
    return {
      slug,
      title,
      description,
      language,
      tags,
      type,
      category,
      searchText,
      preview: <SnippetPreview snippet={snippet} />,
    };
  });

  return (
    <main className="paper-page" id="main-content">
      <Suspense fallback={<SnippetExplorer snippets={snippets} />}>
        <FilteredSnippets snippets={snippets} />
      </Suspense>
    </main>
  );
}
