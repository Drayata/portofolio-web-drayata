import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { compare, formatNumber, formatShare } from "@/lib/format";
import type { Bucket, Traffic } from "@/lib/traffic";

export function LivePill({ traffic }: { traffic: Traffic | null }) {
  if (!traffic) return null;
  return (
    <span className="pill">
      <span className={traffic.active ? "live" : "live off"} aria-hidden="true" />
      <span>{traffic.active ? <><b>{formatNumber(traffic.active)}</b> orang sedang membuka situs</> : "Tidak ada yang sedang membuka situs"}</span>
    </span>
  );
}

export function VisitorsInfo() {
  return (
    <span className="info">
      <button type="button" aria-label="Cara menghitung pengunjung" aria-describedby="visitors-info"><Info size={15} strokeWidth={1.8} aria-hidden="true" /></button>
      <span role="tooltip" id="visitors-info">Jumlah pengunjung unik per hari. Orang yang datang di tiga hari berbeda dihitung tiga kali, karena pengenalnya berganti setiap hari.</span>
    </span>
  );
}

export function Delta({ now, before }: { now: number; before: number }) {
  const change = compare(now, before);
  if (!change) return <p className="mu sm">Belum ada data</p>;
  return <p className="mu sm delta"><span className={change.down ? "dl dn" : "dl"}>{change.text}</span><span className="only-wide">vs sebelumnya</span></p>;
}

/** A plain bar whose length is `value` out of `max`. The number next to it carries the value. */
export function ShareBar({ value, max }: { value: number; max: number }) {
  return <span className="hb" aria-hidden="true">{value ? <i style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }} /> : null}</span>;
}

export function MiniBars({ values, thin }: { values: number[]; thin?: boolean }) {
  const max = Math.max(1, ...values);
  return <div className={thin ? "mini thin" : "mini"}>{values.map((value, index) => <span key={index}><i style={{ height: `${Math.max(value ? 6 : 0, (value / max) * 95)}%` }} /></span>)}</div>;
}

export function Spark({ buckets }: { buckets: Bucket[] }) {
  const values = buckets.map(({ views }) => views);
  const high = Math.max(...values);
  const low = Math.min(...values) * 0.8;
  const points = values.map((value, index) => [4 + (index * 84) / Math.max(1, values.length - 1), 42 - ((value - low) / (high - low || 1)) * 36]);
  const line = points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const [endX, endY] = points[points.length - 1];
  return (
    <svg width="92" height="46" viewBox="0 0 92 46" fill="none">
      <path d={`${line}L${endX} 46L4 46Z`} fill="var(--text)" opacity="0.08" />
      <path d={line} stroke="var(--text)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={endX} cy={endY.toFixed(1)} r="4" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.2" />
    </svg>
  );
}

export function Ring({ part, total }: { part: number; total: number }) {
  const length = 2 * Math.PI * 18;
  return (
    <div className="ring">
      <svg viewBox="0 0 44 44" fill="none" strokeWidth="5">
        <circle cx="22" cy="22" r="18" stroke="var(--s2)" />
        {part ? <circle cx="22" cy="22" r="18" stroke="var(--text)" strokeLinecap="round" strokeDasharray={`${((part / total) * length).toFixed(1)} 200`} /> : null}
      </svg>
      <b>{total ? Math.round((part / total) * 100) : 0}%</b>
    </div>
  );
}

const DAYS = [["Sen", "Senin"], ["Sel", "Selasa"], ["Rab", "Rabu"], ["Kam", "Kamis"], ["Jum", "Jumat"], ["Sab", "Sabtu"], ["Min", "Minggu"]];
const SLOTS = ["00–06", "06–12", "12–18", "18–24"];

export function busiest(hours: Traffic["hours"]) {
  const top = hours.reduce<Traffic["hours"][number] | null>((best, hour) => (best && best.views >= hour.views ? best : hour), null);
  return top ? `Paling ramai ${DAYS[top.day - 1][1]} pukul ${SLOTS[top.slot]}` : "";
}

export function Heatmap({ hours }: { hours: Traffic["hours"] }) {
  const max = Math.max(1, ...hours.map(({ views }) => views));
  const viewsAt = (day: number, slot: number) => hours.find((hour) => hour.day === day && hour.slot === slot)?.views ?? 0;
  return (
    <table className="heat">
      <caption className="sr">Halaman dibuka menurut hari dan jam, waktu WIB</caption>
      <thead><tr><td />{DAYS.map(([short, long]) => <th key={short} scope="col"><abbr title={long}>{short}</abbr></th>)}</tr></thead>
      <tbody>
        {SLOTS.map((label, slot) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {DAYS.map(([short, long], day) => {
              const views = viewsAt(day + 1, slot);
              const level = Math.min(4, Math.floor((views / max) * 4.6));
              return <td key={short} title={`${long} ${label}: ${views}`}><span className={`level-${level}`}>{views}</span></td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Ranked({ items, total }: { items: Array<{ name: string; value: number }>; total: number }) {
  const max = Math.max(1, ...items.map(({ value }) => value));
  return (
    <ul className="ranked">
      {items.map(({ name, value }) => (
        <li key={name}><p className="pair"><span>{name}</span><span><b>{formatNumber(value)}</b> <span className="mu sm">{formatShare(value, total)}</span></span></p><ShareBar value={value} max={max} /></li>
      ))}
    </ul>
  );
}

export function Legend({ items }: { items: Array<[label: string, color: string]> }): ReactNode {
  return <div className="row sm legend">{items.map(([label, color]) => <span key={label}><i style={{ background: color }} />{label}</span>)}</div>;
}
