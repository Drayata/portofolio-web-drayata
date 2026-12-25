const CENTER = { x: 120, y: 125 };
const RADIUS = 90;
const TICKS = 31;

const point = (radius: number, share: number) => ({
  x: (CENTER.x - radius * Math.cos(Math.PI * share)).toFixed(1),
  y: (CENTER.y - radius * Math.sin(Math.PI * share)).toFixed(1),
});

export function CompletenessGauge({ passed, total, percent }: { passed: number; total: number; percent: number }) {
  const share = total ? passed / total : 1;
  const knob = point(RADIUS, share);
  const length = Math.PI * RADIUS;
  return (
    <div className="gauge">
      <svg viewBox="0 0 240 140" role="img" aria-label={`Kelengkapan konten ${percent} persen`}>
        <g stroke="#fafafa" strokeWidth="2" strokeLinecap="round">
          {Array.from({ length: TICKS }, (_, index) => {
            const at = index / (TICKS - 1);
            const from = point(104, at);
            const to = point(index % 5 ? 109 : 113, at);
            return <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y} opacity={at <= share ? 0.95 : 0.24} />;
          })}
        </g>
        <path d="M30 125A90 90 0 0 1 210 125" fill="none" stroke="#333332" strokeWidth="16" strokeLinecap="round" />
        {share ? <path d="M30 125A90 90 0 0 1 210 125" fill="none" stroke="#fafafa" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${(share * length).toFixed(1)} 400`} /> : null}
        <circle cx={knob.x} cy={knob.y} r="10" fill="#121212" stroke="#fafafa" strokeWidth="3" />
        <circle cx={knob.x} cy={knob.y} r="4" fill="#fafafa" />
      </svg>
      <div><p>{percent}%</p><p className="mu sm">{passed} dari {total} cek lolos</p></div>
    </div>
  );
}
