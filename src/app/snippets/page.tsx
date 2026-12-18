import { MDXRemote } from "next-mdx-remote/rsc";
import { CodePreview, SnippetExplorer } from "@/components/snippet-explorer";
import { stripMdxForSearch } from "@/lib/mdx-content";
import { remarkSnippetPreview } from "@/lib/remark-snippet-preview";
import { mdxOptions } from "@/lib/mdx-options";
import { getSnippetCategory } from "@/lib/snippet-groups";
import { getCodeSnippets } from "@/lib/snippets";

export const metadata = {
  title: "速查",
  description: "按任务整理的代码、命令和配置，以及完整示例与使用说明。",
};

export default async function SnippetsPage() {
  const snippets = (await getCodeSnippets()).map((snippet) => {
    const { slug, title, description, language, tags, source } = snippet;
    const category = getSnippetCategory(snippet);
    const searchText = [title, description, category, language, ...tags, stripMdxForSearch(source)].join(" ");
    const preview = (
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
              language={typeof props["data-language"] === "string" ? props["data-language"] : undefined}
            >
              {children}
            </CodePreview>
          ),
        }}
      />
    );
    return { slug, title, description, language, tags, category, searchText, preview };
  });

  return (
    <main className="paper-page" id="main-content">
      <SnippetExplorer snippets={snippets} />
    </main>
  );
}
