import * as React from "react";
import { AlertCircle, CheckCircle2, Info, Lightbulb, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { FileTree } from "@/components/mdx/file-tree";
import { MermaidDiagram } from "@/components/mdx/mermaid-diagram";
import { CodeFigure } from "@/components/code-block";
import { CodeTab, CodeTabs } from "@/components/mdx/code-tabs";
import { Jump } from "@/components/mdx/jump";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { uniqueHeadingId } from "@/lib/mdx-content";

type CalloutKind = "note" | "tip" | "warning" | "danger" | "interview";

const calloutMeta: Record<CalloutKind, { title: string; icon: React.ElementType; className: string }> = {
  note: { title: "说明", icon: Info, className: "border-[var(--outline)] bg-[var(--surface)]" },
  tip: { title: "提示", icon: Lightbulb, className: "border-[var(--teal)] bg-[var(--teal-soft)]" },
  warning: { title: "注意", icon: TriangleAlert, className: "border-[var(--amber)] bg-[var(--amber-soft)]" },
  danger: { title: "警告", icon: AlertCircle, className: "mdx-callout-danger border-[#b04d4d] bg-[#f9ecec] text-[#8e2f2f]" },
  interview: { title: "面试重点", icon: CheckCircle2, className: "border-[var(--primary)] bg-[var(--primary-soft)]" },
};

function createHeading<Tag extends "h1" | "h2" | "h3" | "h4" | "h5" | "h6">(tag: Tag, headingCounts: Map<string, number>) {
  return function MdxHeading({ children, ...props }: React.ComponentProps<Tag>) {
    return React.createElement(tag, { ...props, id: uniqueHeadingId(textFromNode(children), headingCounts) }, children);
  };
}

function textFromNode(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textFromNode).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textFromNode(node.props.children);
  return "";
}

export function getMdxComponents(headingCounts: Map<string, number>) {
  return {
    figure: CodeFigure,
    table: Table,
    thead: TableHeader,
    tbody: TableBody,
    tfoot: TableFooter,
    tr: TableRow,
    th: TableHead,
    td: TableCell,
    caption: TableCaption,
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableCell,
    TableCaption,
    Jump,
    Callout,
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
    MermaidDiagram,
    FileTree,
    CodeTabs,
    CodeTab,
    Steps,
    Step,
    Details,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardAction,
    CardContent,
    CardFooter,
    h1: createHeading("h1", headingCounts),
    h2: createHeading("h2", headingCounts),
    h3: createHeading("h3", headingCounts),
    h4: createHeading("h4", headingCounts),
    h5: createHeading("h5", headingCounts),
    h6: createHeading("h6", headingCounts),
  };
}

export function Callout({ type = "note", title, children }: { type?: CalloutKind; title?: string; children: React.ReactNode }) {
  const meta = calloutMeta[type] ?? calloutMeta.note;
  const Icon = meta.icon;
  return (
    <Alert className={cn("mdx-callout my-8", meta.className)} role="note">
      <Icon />
      <AlertTitle className="line-clamp-none tracking-normal">{title ?? meta.title}</AlertTitle>
      <AlertDescription className="min-w-0 text-inherit">{children}</AlertDescription>
    </Alert>
  );
}

export function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="mdx-steps my-8">{children}</ol>;
}

export function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="mdx-step">
      <div className="mdx-step__title">{title}</div>
      <div className="mdx-step__body">{children}</div>
    </li>
  );
}

export function Details({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="mdx-details my-8" open={open}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}
