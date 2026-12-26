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

export function CardHead({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="ch"><h2>{title}</h2>{children}</div>;
}

export function NoTraffic({ children }: { children: ReactNode }) {
  return <div className="empty"><b>Belum ada kunjungan yang tercatat.</b><span>{children}</span></div>;
}
