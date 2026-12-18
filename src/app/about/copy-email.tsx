"use client";

import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("复制");
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setLabel("已复制");
    } catch {
      setLabel("请手动复制");
    }
    timer.current = window.setTimeout(() => setLabel("复制"), 1600);
  }

  return <button type="button" aria-live="polite" onClick={copy}>{label}</button>;
}
