const RANGES = {
  "7-hari": { label: "7 hari", days: 7 },
  "30-hari": { label: "30 hari", days: 30 },
  "12-minggu": { label: "12 minggu", days: 84 },
} as const;
export type RangeKey = keyof typeof RANGES;

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
const year = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: "Asia/Jakarta" });

/** Reads `?rentang=`. The range ends today, in Jakarta time. */
export function readRange(value: string | string[] | undefined, now = new Date()) {
  const key: RangeKey = typeof value === "string" && Object.hasOwn(RANGES, value) ? (value as RangeKey) : "30-hari";
  const { label, days } = RANGES[key];
  const start = new Date(now.getTime() - (days - 1) * 86_400_000);
  return { key, label, days, span: `${day.format(start)} – ${day.format(now)} ${year.format(now)}` };
}

export const RANGE_OPTIONS = (Object.keys(RANGES) as RangeKey[]).map((key) => ({ key, label: RANGES[key].label }));
