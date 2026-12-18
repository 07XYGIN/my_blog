"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun } from "lucide-react";
import { Popover } from "radix-ui";
import { KnowledgeSearch } from "@/components/knowledge-search";
import { useTheme } from "@/components/theme-provider";
import type { KnowledgeDocument } from "@/lib/search";

const links = [
  { href: "/blog", label: "笔记" },
  { href: "/projects", label: "项目" },
  { href: "/snippets", label: "速查" },
  { href: "/about", label: "关于" },
];

export function SiteHeader({ author, searchDocuments }: { author: string; searchDocuments: KnowledgeDocument[] }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const navigation = links.map(({ href, label }) => {
    const active = pathname === href || pathname.startsWith(href + "/") ||
      (pathname === "/" && href === "/blog");
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className={active ? "nav-link is-active" : "nav-link"}
        href={href}
        key={href}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="site-header">
      <a className="skip-link" href="#page-content">跳转到正文</a>
      <div className="header-inner">
        <Link aria-label={author + " 首页"} className="brand" href="/">
          {author}<span>.</span>
        </Link>
        <nav aria-label="主导航" className="desktop-nav">{navigation}</nav>
        <div className="header-actions">
          <KnowledgeSearch documents={searchDocuments} />
          <button
            aria-label={theme === "light" ? "切换为深色主题" : "切换为浅色主题"}
            className="icon-button theme-toggle"
            data-theme={theme}
            onClick={toggleTheme}
            type="button"
          >
            <Moon aria-hidden className="theme-moon" size={16} />
            <Sun aria-hidden className="theme-sun" size={16} />
          </button>
          <div className="mobile-menu">
            <Popover.Root>
              <Popover.Trigger aria-label="导航菜单" className="icon-button">
                <Menu size={18} />
              </Popover.Trigger>
              <Popover.Content align="end" sideOffset={12} aria-label="导航菜单">
                <nav aria-label="移动端主导航">
                  {navigation.map((link) => <Popover.Close asChild key={link.key}>{link}</Popover.Close>)}
                </nav>
              </Popover.Content>
            </Popover.Root>
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ author, github, email }: { author: string; github?: string; email?: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>© {new Date().getFullYear()} {author}. · 用代码记录思考与实践</p>
        <div>
          {github && <a href={github} target="_blank" rel="noreferrer">GitHub</a>}
          {email && <a href={"mailto:" + email}>{email}</a>}
        </div>
      </div>
    </footer>
  );
}
