import { Clock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { RANGE_OPTIONS, type readRange } from "@/lib/range";

/** Page title in the site's two-part style: the second part is italic. */
export function PageHead({ title, accent, back, children }: { title: string; accent?: string; back?: ReactNode; children?: ReactNode }) {
  return (
    <div className="head">
      <div>{back}<h1>{title}{accent ? <> <em>{accent}</em></> : null}</h1></div>
      {children}
    </div>
  );
}

export function Segments({ label, items }: { label: string; items: Array<{ href: string; label: string; active: boolean }> }) {
  return (
    <nav className="seg" aria-label={label}>
      {items.map((item) => <Link key={item.href} href={item.href} scroll={false} aria-current={item.active ? "page" : undefined}>{item.label}</Link>)}
    </nav>
  );
}

export function RangeBar({ path, range }: { path: string; range: ReturnType<typeof readRange> }) {
  return (
    <div className="bar">
      <div className="row">
        <Segments label="Rentang waktu" items={RANGE_OPTIONS.map(({ key, label }) => ({ href: `${path}?rentang=${key}`, label, active: key === range.key }))} />
        <span className="mu sm row span only-wide"><Clock size={15} strokeWidth={1.8} aria-hidden="true" />{range.span}</span>
      </div>
    </div>
  );
}

export function CardHead({ title, info, children }: { title: string; info?: ReactNode; children?: ReactNode }) {
  return <div className="ch">{info ? <div className="row titled"><h2>{title}</h2>{info}</div> : <h2>{title}</h2>}{children}</div>;
}

/** Stands in for a chart. A failed read says so, because an empty chart would look like zero visits. */
export function NoTraffic({ failed, children }: { failed?: boolean; children: ReactNode }) {
  return failed
    ? <div className="empty"><b>Angka trafik belum bisa dimuat.</b><span>Rinciannya ada di log server.</span></div>
    : <div className="empty"><b>Belum ada kunjungan yang tercatat.</b><span>{children}</span></div>;
}
