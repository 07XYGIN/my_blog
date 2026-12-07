import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type JumpProps = {
  href: string;
  children: ReactNode;
};

export function Jump({ href, children }: JumpProps) {
  const isRemote = /^https?:\/\//i.test(href);
  const isLocalRoute = href.startsWith("/") && !href.startsWith("//");
  const isAnchor = href.startsWith("#");

  if (!isRemote && !isLocalRoute && !isAnchor) {
    throw new Error("Jump href 必须是站内路由、页面锚点或 HTTP(S) 链接");
  }

  const icon = isRemote ? <ArrowUpRight aria-hidden="true" /> : <ArrowRight aria-hidden="true" />;

  return (
    <Button className="my-4" size="sm" variant="outline" asChild>
      {isRemote ? (
        <a href={href} rel="noopener noreferrer" target="_blank">
          {children}
          {icon}
        </a>
      ) : (
        <Link href={href}>
          {children}
          {icon}
        </Link>
      )}
    </Button>
  );
}
