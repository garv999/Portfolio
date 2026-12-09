import type { CardChart } from '../data';
import { useSeenOnce } from './motion';

/** Mini chart on a featured card: a revenue sparkline that draws itself, or a CI test bar that fills. */
export function MiniChart({ chart }: { chart: CardChart }) {
  const [ref, seen] = useSeenOnce<HTMLDivElement>();

  if (chart.kind === 'tests') {
    // one cell per test, lighting up in order
    return (
      <div className={`mini${seen ? ' on' : ''}`} ref={ref}>
        <div
          className="cells"
          role="img"
          aria-label={`${chart.passed} of ${chart.total} ${chart.label}`}
          style={{ gridTemplateColumns: `repeat(${Math.ceil(chart.total / 4)}, 1fr)` }} // always 4 rows
        >
          {Array.from({ length: chart.total }, (_, i) => (
            <i key={i} className={i < chart.passed ? 'pass' : ''} style={{ transitionDelay: `${i * 14}ms` }} />
          ))}
        </div>
        <div className="cap"><b>{chart.passed} / {chart.total}</b> {chart.label} <span className="ok">✓</span></div>
      </div>
    );
  }

  const W = 300, H = 44, max = Math.max(...chart.values), min = Math.min(...chart.values);
  const pts = chart.values.map((v, i) => [
    (i / (chart.values.length - 1)) * W,
    H - 4 - ((v - min) / (max - min)) * (H - 10),
  ]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const peak = pts[chart.values.indexOf(max)];

  return (
    <div className={`mini${seen ? ' on' : ''}`} ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${chart.label}, ${chart.peak}`}>
        <path className="area" d={`${line} L${W},${H} L0,${H} Z`} />
        <path className="line" d={line} pathLength={1} />
        <circle className="peak" cx={peak[0]} cy={peak[1]} r={2.6} />
      </svg>
      <div className="cap">{chart.label} · <b>{chart.peak}</b></div>
    </div>
  );
}
