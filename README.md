# Gin Blog

Gin 的个人技术博客。文章内容来自 `docs/` 目录下的 MDX 文件，可以按 `frontend`、`python`、`java`、`agent`、`database`、`other` 等主题继续细分。

本轮文章合并、拆分、迁移的原因与去向见 [内容整理记录](CONTENT_REVIEW.md)。

## 技术栈

- Next.js App Router、React、TypeScript
- Tailwind CSS、shadcn/ui、Motion
- next-mdx-remote、remark-gfm、remark-math、rehype-katex
- Mermaid、Shiki
- pnpm

## 核心能力

- 全文搜索：顶部搜索按钮或 `Ctrl + K`，可搜索标题、正文、标签和文章摘要。
- 笔记和速查都支持按技术领域、内容类型组合筛选。速查支持搜索正文、复制命令和查看步骤或 API 摘要。
- MDX 增强：支持表格、LaTeX、Mermaid、Callout、Tabs、文件树、步骤块和折叠内容。
- 静态部署：支持 Vercel 与 CloudBase，推送 `main` 后自动触发部署流程。

## 本地运行

需要 Node.js 22 和 pnpm 11。

```bash
pnpm install
pnpm dev
```
## 更新简历

“关于”页的“职业履历”入口指向 `/about/resume`，正文维护在 `content/resume.md`。页面与 PDF 共用这份 Markdown 和 `src/app/about/resume/resume.css`。

修改简历后，重新生成并一同提交 `public/resume/qiao-yushuai.pdf`，下载按钮直接提供该 PDF，兼容静态部署：

```bash
pnpm exec playwright install chromium
pnpm resume:pdf
```

也可以使用本机已安装的 Edge（PowerShell）：

```powershell
$env:RESUME_BROWSER_CHANNEL = "msedge"
pnpm resume:pdf
```

导出无需启动开发服务器。中文排版依赖运行环境中的中文字体，例如 Microsoft YaHei 或 Noto Sans CJK SC。

## 选择笔记或速查

写给第一次学习、需要理解前后文的读者时，放入笔记。写给已经知道要做什么、只差具体写法或操作步骤的读者时，放入速查。

| 入口 | 内容类型 | 示例 |
| --- | --- | --- |
| 笔记 | 教程、知识笔记、原理解析、复盘、踩坑 | 从向量相似度讲到如何搭建向量数据库 |
| 速查 | 常用命令、代码片段、操作教程、API 参考 | 用 pgvector 建表、写入和查询 |

同一个主题可以在两个入口出现。完整教程保留在笔记里，能单独复用的部分写成速查，用关联字段连接两者。

## 添加笔记

在 `docs/` 下新建 `.mdx` 文件，避开速查专用的 `docs/code/` 目录。文件头示例如下。

```mdx
---
title: '文章标题'
description: '文章描述'
category: '前端'
type: '教程'
tags: 'React,Next.js'
date: '2026-08-11'
readTime: '8 分钟'
author: 'Gin'
---
```

文件名会生成文章 slug。`category` 只填写技术领域，如 Agent、Python、前端。`type` 从笔记的五种类型中选择一个。`tags` 可以填写多个具体主题，用英文逗号分隔。读者可以组合筛选，例如 `/blog?category=Agent&type=复盘`。

文章和速查默认公开，也可以在 frontmatter 中明确设置可见性。

```mdx
IS_SHOW: TRUE
```

也兼容在正文第一行使用 `IS_SHOW = TRUE`。将值改为 `FALSE` 可隐藏草稿。隐藏的内容不会出现在列表、搜索、统计、RSS 或项目关联中，也不能通过详情页访问。

## 添加速查

在 `docs/code/` 下按技术领域新建文件。例如 `docs/code/python/logging.mdx` 对应 `/snippets/python/logging`，领域默认从目录推断，也可用 `category` 指定。列表预览由 `type` 决定，详情页始终展示正文和目录。

| 类型 | 列表预览 | 写作建议 |
| --- | --- | --- |
| 常用命令、代码片段 | 首个非 Mermaid 代码块，可直接复制 | 把必要的运行前提写在开头，补充调用方式与适用范围 |
| 操作教程 | 按顺序排列的操作步骤 | 在 `preview` 中用竖线分隔步骤，如 `'创建项目 | 同步依赖 | 运行脚本'` |
| API 参考 | 方法名和用途 | 在 `preview` 中用空格分隔名称与用途，竖线分隔条目，如 `'os.getcwd() 获取工作目录 | os.listdir() 列出目录内容'` |

用 `relatedPosts` 填写相关笔记的文件名，不含目录和扩展名，多个值用英文逗号分隔。例如 pgvector 速查填写 `relatedPosts: 'agent_02,agent_03,langgraph'` 后，三篇笔记也会显示这条速查。关联只展示公开内容。

如果速查有明确的来源，可以保留 `originTitle` 和 `originHref`。站内笔记的来源链接会自动建立反向关联，保留章节锚点，无需重复填写 `relatedPosts`。外部资料链接仅在速查详情页显示。

````mdx
---
title: 'FastAPI JWT 生成'
description: '登录成功后生成 access token 的基础写法。'
type: '代码片段'
language: 'python'
tags: 'FastAPI,JWT,Auth'
date: '2026-08-11'
originTitle: 'FastAPI'
originHref: '/blog/fastapi'
---

```python title="jwt.py" showLineNumbers
def create_access_token(data: dict):
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(minutes=30)
    return jwt.encode(payload, os.environ["JWT_SECRET_KEY"], algorithm="HS256")
```
````

## MDX 组件与语法

文章可以直接使用下面的组件，无需在 MDX 中导入。组件列表由 `src/components/mdx/mdx-blocks.tsx` 维护。

文章页支持 `tree={[...]}` 等 JavaScript 表达式，仅适用于可信的 MDX 内容。项目页和速查页目前没有启用表达式，因此下面的文件树数组示例适用于文章页。

### 渲染流程与组件注册

`src/app/blog/[slug]/page.tsx` 从 `getPost` 读取文章正文，通过 `next-mdx-remote/rsc` 的 `MDXRemote` 编译并渲染 MDX。`src/lib/mdx-options.ts` 配置解析插件，`getMdxComponents` 将 Markdown 元素和 JSX 标签映射到 React 组件。

| 模块 | 作用 |
| --- | --- |
| `remark-gfm` | 表格、任务列表、删除线等 GFM 语法 |
| `remark-math`、`rehype-katex`、KaTeX CSS | 解析并显示数学公式 |
| `remarkMermaid`、`MermaidDiagram`、`mermaid` | 将 Mermaid 代码块转换为可交互图形 |
| `rehype-pretty-code`、`shiki`、`CodeFigure` | 代码高亮、行号、标题与复制按钮 |

`getMdxComponents(headingCounts)` 返回的全部映射如下；每篇文章使用独立的 `Map` 记录标题 ID，避免同名标题冲突。

| 返回项 | 功能与作用 |
| --- | --- |
| `figure` → `CodeFigure` | 为高亮代码块添加标题、语言和复制按钮；普通 figure 保留原内容 |
| `table`、`thead`、`tbody`、`tr`、`th`、`td` | 将原生 Markdown 表格映射到 shadcn Table，并在窄屏下横向滚动 |
| `Table`、`TableCaption`、`TableHeader`、`TableBody`、`TableFooter`、`TableRow`、`TableHead`、`TableCell` | 使用 shadcn 组件组合 MDX 表格 |
| `Jump` | 用站内路由、页面锚点或远程 HTTP(S) 链接生成跳转按钮 |
| `h1`、`h2`、`h3`、`h4`、`h5`、`h6` | 从标题文本生成去重 ID，供文章目录和锚点链接使用 |
| `Callout` | 基于 shadcn Alert 的说明、提示、注意、警告和面试重点块 |
| `Tabs` | 标签页容器，用 `defaultValue` 指定初始页 |
| `TabsList` | 标签按钮组 |
| `TabsTrigger` | 根据 `value` 切换对应内容 |
| `TabsContent` | 显示匹配 `value` 的标签页内容 |
| `CodeTabs`、`CodeTab` | 按语言条目自动生成标签，保留代码块的复制、全屏和高亮 |
| `MermaidDiagram` | 渲染 Mermaid 源码，提供缩放、平移和复位 |
| `FileTree` | 将路径数组显示为文件目录树 |
| `Steps`、`Step` | 步骤列表容器与带标题的单个步骤 |
| `Details` | 原生可折叠内容，支持默认展开 |
| `Card` | shadcn 卡片容器 |
| `CardHeader` | 卡片头部，组织标题、简介与操作区 |
| `CardTitle` | 卡片标题文本 |
| `CardDescription` | 卡片简介文本 |
| `CardAction` | 头部右侧的操作区 |
| `CardContent` | 正文区域 |
| `CardFooter` | 底部信息或操作区域 |

### 表格

普通对照表继续使用 Markdown 表格语法；需要表头、表尾或说明文字时，可以组合 shadcn 表格组件：

```mdx
<Table>
  <TableCaption>常见页面技术</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>技术</TableHead>
      <TableHead>用途</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Next.js</TableCell>
      <TableCell>页面与路由</TableCell>
    </TableRow>
    <TableRow>
      <TableCell>MDX</TableCell>
      <TableCell>内容渲染</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

表格组件包括 `Table`、`TableCaption`、`TableHeader`、`TableBody`、`TableFooter`、`TableRow`、`TableHead` 和 `TableCell`，内容在窄屏下可横向滚动。

### 跳转

使用 `Jump` 显示站内路由或远程 HTTP(S) 链接。远程链接会在新标签页打开：

```mdx
<Jump href="/blog/sql-basics">阅读数据库公共知识</Jump>

<Jump href="https://nextjs.org/docs">查看 Next.js 文档</Jump>
```

### LaTeX

行内公式使用 `$E = mc^2$`，块级公式使用：

```mdx
$$
E = mc^2
$$
```

### Mermaid 流程图

````mdx
```mermaid title="学习路径"
graph TD
  A[基础语法] --> B[项目实践]
  B --> C[复盘总结]
```
````

页面中的 Mermaid 图表支持滚轮缩放、按钮缩放、拖拽平移和复位。

### Callout 提示块

```mdx
<Callout type="interview" title="面试重点">
闭包常考作用域链、变量生命周期和内存泄漏。
</Callout>
```

`type` 支持 `note`、`tip`、`warning`、`danger`、`interview`。

### 行内代码与代码块

段落、列表和表格里的命令或变量名用一对反引号包裹。内容本身带反引号时，两侧各用两个反引号。

~~~mdx
执行 `pnpm build` 生成生产构建。
MySQL 可以用 ``SELECT `name` FROM users`` 引用列名。
~~~

多行代码使用独占一行的三个反引号或三个波浪号围起来，起始行可指定语言和文件名。

````mdx
```ts title="useCounter.ts" showLineNumbers {2}
const count = 0
const next = count + 1
```
````

支持文件名、复制按钮、行号、指定行高亮和 Shiki 语法高亮。

文章和速查详情页的工具栏使用 shadcn Dialog 展示完整代码，支持换行、复制与关闭。速查列表中的代码预览可以直接复制。

### Tabs

```mdx
<Tabs defaultValue="react">
  <TabsList>
    <TabsTrigger value="react">React</TabsTrigger>
    <TabsTrigger value="vue">Vue</TabsTrigger>
  </TabsList>
  <TabsContent value="react">React 示例内容</TabsContent>
  <TabsContent value="vue">Vue 示例内容</TabsContent>
</Tabs>
```

### 多语言代码组

使用 `<CodeTabs defaultValue="java">` 包裹多个 `<CodeTab value="java" label="Java">`。每个 `CodeTab` 内直接写普通代码围栏，语言、文件名与行号仍由围栏声明，无需在 MDX 中导入组件。

至少提供两个条目，`value` 必须唯一；省略 `defaultValue` 时显示首项。完整的三语言用法见 [多语言代码组说明](mdx-code-tabs-research.md)。

### 文件树

```mdx
<FileTree
  rootLabel="my_blog"
  tree={[
    "src/app/page.tsx",
    "src/components/post-explorer.tsx",
    "docs/frontend/javascript-core.mdx"
  ]}
/>
```

`tree` 也可以写成 `items`；路径以 `/` 结尾时表示目录。

### 步骤块

```mdx
<Steps>
  <Step title="安装依赖">运行 `pnpm install`。</Step>
  <Step title="启动项目">运行 `pnpm dev`。</Step>
</Steps>
```

### 折叠内容

```mdx
<Details title="展开查看答案">
这里可以放解析、代码或补充资料。
</Details>
```

添加 `open` 可以默认展开：`<Details title="答案" open>内容</Details>`。

### 卡片

使用官方 shadcn Card 的组合接口，各部分按需添加：

```mdx
<Card>
  <CardHeader>
    <CardTitle>学习笔记</CardTitle>
    <CardDescription>这里是卡片简介。</CardDescription>
    <CardAction><a href="#补充资料">资料</a></CardAction>
  </CardHeader>
  <CardContent>
    这里是卡片正文。
  </CardContent>
  <CardFooter>更新于 2026-11-04</CardFooter>
</Card>
```

各部分支持标准 HTML 属性和 `className`。在 React 文件中先导入需要的组件：

```tsx
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
```

### Mermaid 组件

除了上面的 Mermaid 代码块，也可以直接使用 `MermaidDiagram`：

```mdx
<MermaidDiagram title="处理流程" chart="graph TD; A[开始] --> B[完成]" />
```

## 检查

```bash
pnpm lint
node --test tests/*.test.mjs
pnpm build
pnpm build:static
```

内容校验会解析全部 MDX，检查公开内容的领域与类型、速查摘要、来源、目录锚点、笔记与速查的关联和项目关联。已安装 Python 时还会解析 Python 代码块，未安装时跳过该项。校验不会连接数据库或调用模型。

## 部署

海外生产地址：[https://xygin.vercel.app](https://xygin.vercel.app)

国内访问地址：[https://gin-blog-gin-d0ghqbprg7d3819db.webapps.tcloudbase.com](https://gin-blog-gin-d0ghqbprg7d3819db.webapps.tcloudbase.com)

RSS 订阅地址：[海外生产地址](https://xygin.vercel.app/feed.xml) · [国内访问地址](https://gin-blog-gin-d0ghqbprg7d3819db.webapps.tcloudbase.com/feed.xml)。RSS 条目的站点链接默认使用 `https://xygin.vercel.app`，可通过构建环境变量 `SITE_URL` 指定自定义域名。

项目支持静态导出：

```bash
pnpm build:static
```

构建产物位于 `out/` 目录。推送到 `main` 分支后，Vercel 和 CloudBase 会按已配置的 CI/CD 流程自动部署。
