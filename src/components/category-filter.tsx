"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./catalog.module.css";

type FilterProps = {
  label: string;
  options: readonly string[];
  selected: string;
  onSelect: (option: string) => void;
  count: string;
};

export function CategoryFilter({ label, options, selected, onSelect, count }: FilterProps) {
  const list = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const group = list.current;
    const marker = line.current;
    if (!group || !marker) return;
    function align() {
      const active = group?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (!marker || !active) return;
      marker.style.width = active.offsetWidth + "px";
      marker.style.transform = "translateX(" + active.offsetLeft + "px)";
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(group);
    return () => observer.disconnect();
  }, [selected]);

  return (
    <div className={styles.filter}>
      <div className={styles.scroll}>
        <div role="group" aria-label={label} ref={list} className={styles.tabs}>
          {options.map((option) => (
            <button type="button" key={option} aria-pressed={option === selected} onClick={() => onSelect(option)}>
              {option}
            </button>
          ))}
          <span aria-hidden ref={line} className={styles.line} />
        </div>
      </div>
      <span className={styles.count} aria-live="polite">{count}</span>
    </div>
  );
}
