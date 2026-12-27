import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './catalog.module.css';

export function FilterRow({
  label,
  options,
  selected,
  onSelect,
  children,
}: {
  label: string;
  options: readonly string[];
  selected?: string;
  onSelect: (value?: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className={styles.filterRow}>
      <span className={styles.filterLabel}>{label}</span>
      <div className={styles.choices} role="group" aria-label={label}>
        {[undefined, ...options].map((value) => (
          <button
            type="button"
            key={value ?? '全部'}
            aria-pressed={value === selected}
            onClick={() => onSelect(value)}
          >
            {value ?? '全部'}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}

export function ResultCount({ count, onReset }: { count: string; onReset?: () => void }) {
  return (
    <div className={styles.results}>
      <span className={styles.count} role="status">
        {count}
      </span>
      {onReset && (
        <button type="button" onClick={onReset} aria-label="清空筛选">
          <X size={13} aria-hidden />
          清空
        </button>
      )}
    </div>
  );
}
