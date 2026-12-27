import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './catalog.module.css';

export function Feature({
  label,
  meta,
  title,
  href,
  description,
  children,
}: {
  label: string;
  meta: ReactNode;
  title: string;
  href: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.feature}>
      <div className={styles.byline}>
        <span className={styles.kicker}>Featured{label && ` · ${label}`}</span>
        {meta}
      </div>
      <article>
        <h1>
          <Link href={href}>{title}</Link>
        </h1>
        <p>{description}</p>
        <div className={styles.actions}>{children}</div>
      </article>
    </section>
  );
}
