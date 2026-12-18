"use client";

import { ArrowUpRight, MoveRight, Radio, RotateCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { NowSnapshot } from "@/lib/now";

export function NowCommandCenter({ snapshot }: { snapshot: NowSnapshot }) {
  const [selected, setSelected] = useState(0);
  const active = snapshot.focus[selected];

  return (
    <section className="now-console" aria-label="当前状态控制台">
      <div className="now-console__topline">
        <span className="now-console__label"><Radio size={13} /> LIVE CONTEXT</span>
        <span className="now-console__sync">SYNCED / {snapshot.date.replaceAll("-", ".")}</span>
      </div>

      <div className="now-console__body">
        <div className="now-console__signal">
          <div className="now-console__signal-head">
            <span>当前信号</span>
            {active && <strong><i /> {active.label}</strong>}
          </div>
          <div className="now-pulse" aria-label={active ? `${active.label} 完成度 ${active.progress}%` : "暂无进度"}>
            {active && <span style={{ "--progress": `${active.progress}%` } as React.CSSProperties} />}
          </div>
          <div className="now-console__signal-foot">
            <div><span className="now-console__tiny">FOCUS</span><strong>{active?.detail ?? snapshot.signal}</strong></div>
            {active && <span className="now-console__readout">{active.progress}%</span>}
          </div>
        </div>

        <div className="now-console__focus">
          <div className="now-console__focus-head"><span>工作台队列</span><span>{snapshot.focus.length} 项</span></div>
          <ol>
            {snapshot.focus.map((item, index) => (
              <li key={item.label}>
                <div className="now-focus__meta"><span><b>{String(index + 1).padStart(2, "0")}</b>{item.label}</span><span>{item.progress}%</span></div>
                <div className="now-focus__bar" aria-label={`${item.label} 完成度 ${item.progress}%`}><span className={`now-focus__fill now-focus__fill--${item.tone}`} style={{ "--progress": `${item.progress}%` } as React.CSSProperties} /></div>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
          <div className="now-console__next"><MoveRight size={15} /><span>下一步</span><strong>{snapshot.next}</strong></div>
        </div>
      </div>

      {snapshot.focus.length > 1 && (
        <div className="now-console__bottom">
          <div className="now-modes" role="group" aria-label="切换关注项目">
            {snapshot.focus.map((item, index) => (
              <button className={selected === index ? "is-active" : ""} key={item.label}
                onClick={() => setSelected(index)} aria-pressed={selected === index} type="button">
                {item.label}
              </button>
            ))}
          </div>
          <button className="now-console__mode-action" type="button" aria-label="下一项"
            onClick={() => setSelected((selected + 1) % snapshot.focus.length)}>
            <RotateCw size={14} />
          </button>
        </div>
      )}

      <div className="now-console__links">
        <Link href="/timeline">查看构建轨迹 <ArrowUpRight size={14} /></Link>
      </div>
    </section>
  );
}

export function NowTrail() {
  return (
    <nav className="now-trail" aria-label="继续探索">
      <div><span className="eyebrow">Continue exploring</span><strong>从近况，走向更完整的上下文。</strong></div>
      <div className="now-trail__links">
        <Link href="/projects"><span>01</span>项目档案<ArrowUpRight size={14} /></Link>
        <Link href="/about"><span>02</span>关于工作台<ArrowUpRight size={14} /></Link>
        <Link href="/now/archive"><span>03</span>历史快照<ArrowUpRight size={14} /></Link>
      </div>
    </nav>
  );
}
