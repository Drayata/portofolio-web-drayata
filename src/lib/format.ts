const whole = new Intl.NumberFormat("id-ID");
const oneDecimal = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const formatNumber = (value: number) => whole.format(value);
export const formatDecimal = (value: number) => oneDecimal.format(value);

/** 38% or 5,0%: small shares keep a decimal so they do not all look the same. */
export function formatShare(part: number, total: number) {
  const share = total ? (part / total) * 100 : 0;
  return `${share > 0 && share < 10 ? oneDecimal.format(share) : whole.format(Math.round(share))}%`;
}

/** Change against the previous period, or null when both periods are empty. */
export function compare(now: number, before: number): { text: string; down: boolean } | null {
  if (!before) return now ? { text: "Baru", down: false } : null;
  const change = ((now - before) / before) * 100;
  return { text: `${change < 0 ? "−" : "+"}${oneDecimal.format(Math.abs(change))}%`, down: change < 0 };
}

export const formatSeconds = (seconds: number) => `${Math.floor(seconds / 60)} m ${seconds % 60} d`;

/** Top of a chart axis with four whole-number steps and a little room above the highest value. */
export function axisTop(highest: number) {
  for (let scale = 1; ; scale *= 100) {
    const step = [1, 2, 4, 5, 8, 10, 15, 20, 25, 30, 40, 50, 75].find((size) => size * scale * 4 >= highest * 1.06);
    if (step) return step * scale * 4;
  }
}
