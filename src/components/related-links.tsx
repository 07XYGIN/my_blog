import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function RelatedLinks({
  title,
  section,
  items,
  className,
}: {
  title: string;
  section: 'blog' | 'snippets';
  items: { slug: string; title: string }[];
  className?: string;
}) {
  if (!items.length) return null;
  return (
    <nav className={className} aria-label={title}>
      <h2>{title}</h2>
      {items.map((item) => (
        <Link className="related-link focus-ring" href={`/${section}/${item.slug}`} key={item.slug}>
          <span>{item.title}</span>
          <ArrowRight size={16} aria-hidden />
        </Link>
      ))}
    </nav>
  );
}
