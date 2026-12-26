"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { axisTop, formatDecimal, formatNumber } from "@/lib/format";
import type { Bucket } from "@/lib/traffic";

const HEIGHT = { bars: 240, lines: 270 };

/** Bars for visitors, or two lines on one axis for page views and visitors. Hover, tap or use the arrow keys for details. */
export function TrafficChart({ buckets, kind }: { buckets: Bucket[]; kind: "bars" | "lines" }) {
  const count = buckets.length;
  const [pinned, setPinned] = useState(count - 1);
  const [hovered, setHovered] = useState<number | null>(null);
  const group = useRef<HTMLDivElement>(null);

  const at = Math.min(hovered ?? pinned, count - 1);
  const active = buckets[at];
  const isBars = kind === "bars";
  const top = axisTop(Math.max(...buckets.map(({ visitors, views }) => (isBars ? visitors : views))));
  const x = (index: number) => ((index + 0.5) / count) * 100;
  const y = (value: number) => (1 - value / top) * 100;
  const line = (key: "visitors" | "views") => buckets.map((bucket, index) => `${index ? "L" : "M"}${x(index).toFixed(2)} ${y(bucket[key]).toFixed(2)}`).join("");
  const average = buckets.reduce((sum, { visitors }) => sum + visitors, 0) / count;
  const labelEvery = count <= 7 ? 1 : count <= 12 ? 2 : 5;
  const tipTop = (HEIGHT[kind] * y(isBars ? active.visitors : active.views)) / 100 - (isBars ? 112 : 100);

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, Home: -count, End: count }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(count - 1, at + step));
    setPinned(next);
    group.current?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <div className="plot" style={{ height: HEIGHT[kind] }} onMouseLeave={() => setHovered(null)}>
      {[0, 1, 2, 3, 4].map((tick) => <div key={tick} className="gl" style={{ top: `${tick * 25}%` }} aria-hidden="true"><span>{formatNumber(top * (1 - tick / 4))}</span></div>)}
      {isBars ? null : (
        <div className="lines-area" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
            <path d={`${line("views")}L${x(count - 1)} 100L${x(0)} 100Z`} fill="var(--text)" opacity="0.06" />
            <path d={line("visitors")} stroke="var(--h2)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={line("views")} stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <i className="cross" style={{ left: `${x(at)}%` }} />
          <i className="dot" style={{ left: `${x(at)}%`, top: `${y(active.visitors)}%`, background: "var(--h2)" }} />
          <i className="dot" style={{ left: `${x(at)}%`, top: `${y(active.views)}%`, background: "var(--ink)" }} />
        </div>
      )}
      <div ref={group} className="cols" role="group" aria-label="Rincian per waktu, pindah dengan panah kiri dan kanan" onKeyDown={onKeyDown}>
        {buckets.map((bucket, index) => (
          <button
            key={bucket.label}
            type="button"
            tabIndex={index === Math.min(pinned, count - 1) ? 0 : -1}
            aria-label={`${bucket.label}: ${bucket.visitors} pengunjung, ${bucket.views} halaman dibuka, ${bucket.contacts} klik kontak`}
            onMouseEnter={() => setHovered(index)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            onClick={() => setPinned(index)}
          >
            {isBars && bucket.visitors ? <span className={index === at ? "cb on" : "cb"} style={{ height: `${(bucket.visitors / top) * 100}%` }} /> : null}
            {(count - 1 - index) % labelEvery === 0 ? <span className={index === at ? "xl on" : "xl"}>{bucket.short}</span> : null}
          </button>
        ))}
        <div className="tt" style={{ left: `${x(at)}%`, top: Math.max(-22, tipTop), transform: `translateX(-${count > 1 ? 8 + (at / (count - 1)) * 84 : 50}%)` }} aria-hidden="true">
          <b>{active.label}</b>
          {isBars ? <span><i>Pengunjung</i>{formatNumber(active.visitors)}</span> : null}
          <span><i>Halaman dibuka</i>{formatNumber(active.views)}</span>
          {isBars ? <span><i>Klik kontak</i>{formatNumber(active.contacts)}</span> : <span><i>Pengunjung</i>{formatNumber(active.visitors)}</span>}
        </div>
      </div>
      {isBars ? <div className="avg" style={{ top: `${y(average)}%` }}><span>rata-rata {formatDecimal(average)}</span></div> : null}
    </div>
  );
}
