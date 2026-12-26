import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { CHANNELS, DEVICES, SOURCES } from "@/lib/visits";

type Totals = { visitors: number; views: number; readers: number; aboutVisitors: number; contacts: number; contactVisitors: number };
export type Bucket = { label: string; short: string; visitors: number; views: number; contacts: number };
type Count<Name extends string> = Partial<Record<Name, number>>;

type Report = {
  current: Totals | null;
  previous: Totals | null;
  active: number;
  buckets: Array<{ starts: string; ends: string; visitors: number; views: number; contacts: number }>;
  hours: Array<{ day: number; slot: number; views: number }>;
  sources: Count<(typeof SOURCES)[number]>;
  devices: Count<(typeof DEVICES)[number]>;
  channels: Count<(typeof CHANNELS)[number]>;
  pages: Record<string, { views: number; seconds: number | null }>;
  latest: Array<{ started: string; source: string; device: string; steps: Array<{ path: string; channel: string | null }> }>;
};

const NONE: Totals = { visitors: 0, views: 0, readers: 0, aboutVisitors: 0, contacts: 0, contactVisitors: 0 };
// The database sends plain dates, which JavaScript reads as midnight UTC.
const date = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const show = (value: string) => date.format(new Date(value));

/** All traffic numbers for the last `days` days. Null when they cannot be read, so the content screens keep working. */
export async function getTraffic(days: number) {
  const { data, error } = await (await createClient()).rpc("traffic_report", { p_days: days });
  if (error || !data) {
    console.error(`Could not read traffic: ${error?.message ?? "empty answer"}`);
    return null;
  }
  const report = data as Report;
  return {
    ...report,
    current: report.current ?? NONE,
    previous: report.previous ?? NONE,
    isEmpty: !report.current,
    buckets: report.buckets.map(({ starts, ends, ...numbers }): Bucket => ({ ...numbers, short: show(starts), label: starts === ends ? show(starts) : `${show(starts)} – ${show(ends)}` })),
  };
}
export type Traffic = NonNullable<Awaited<ReturnType<typeof getTraffic>>>;
