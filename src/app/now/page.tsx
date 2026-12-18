import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { NowCommandCenter, NowTrail } from "@/components/now-command-center";
import { NowSnapshotSections } from "@/components/now-snapshot-sections";
import { getNowSnapshots } from "@/lib/now";

export const metadata: Metadata = {
  title: "近况",
  description: "记录最近在学什么、在做什么，以及阶段性的想法和暂时放下的事情。",
};

export default function NowPage() {
  const snapshots = getNowSnapshots();
  const [latest] = snapshots;

  return (
    <main className="container section-pad now-page">
      <header className="now-hero">
        <div className="now-hero__copy">
          <p className="eyebrow">Now / Current state</p>
          <div className="now-hero__title-line">
            <h1>NOW</h1>
          </div>
          <p className="now-hero__lede">{latest?.signal}</p>
          <p className="meta now-hero__date">{latest ? `最后更新 · ${latest.date}` : "暂无近况"}</p>
        </div>
        <Link className="now-hero__archive focus-ring" href="/now/archive">
          <span>{String(snapshots.length).padStart(2, "0")}</span><strong>历史<br />快照</strong><ArrowUpRight size={18} />
        </Link>
      </header>

      {latest && (
        <>
          <NowCommandCenter snapshot={latest} />
          <section aria-label="当前近况" className="now-notes-section">
            <div className="now-section-heading">
              <div><p className="eyebrow">Field notes / 现场笔记</p><h2>最近在做什么</h2></div>
            </div>
            <NowSnapshotSections snapshot={latest} />
          </section>
        </>
      )}

      <NowTrail />
    </main>
  );
}
