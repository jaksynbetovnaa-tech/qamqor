// A small line chart. points: [{ label, value }]. The green band is the normal range or clean hours.
const WIDTH = 640;
const HEIGHT = 210;
const LEFT = 62;
const RIGHT = 48;
const TOP = 26;
const BOTTOM = 30;

export default function LineChart({ points, title, range, highlight, labelEvery = 1, showValues = false }) {
  const values = points.map((point) => point.value);
  const highest = Math.max(...values, range?.max ?? 0) * 1.1;
  const x = (index) => (points.length === 1
    ? WIDTH / 2
    : LEFT + (index / (points.length - 1)) * (WIDTH - LEFT - RIGHT));
  const y = (value) => TOP + (1 - value / highest) * (HEIGHT - TOP - BOTTOM);

  return (
    <svg className="chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={title}>
      {range && <rect x={LEFT} width={WIDTH - LEFT - RIGHT} y={y(range.max)} height={y(range.min) - y(range.max)} className="band" />}
      {highlight && <rect x={x(highlight.from)} width={x(highlight.to) - x(highlight.from)} y={TOP} height={HEIGHT - TOP - BOTTOM} className="band" />}

      {[0, 0.5, 1].map((part) => (
        <g key={part}>
          <line x1={LEFT} x2={WIDTH - RIGHT} y1={y((highest / 1.1) * part)} y2={y((highest / 1.1) * part)} className="grid-line" />
          <text x={LEFT - 22} y={y((highest / 1.1) * part) + 4} textAnchor="end">{Number(((highest / 1.1) * part).toFixed(highest < 10 ? 1 : 0))}</text>
        </g>
      ))}

      <polyline points={points.map((point, index) => `${x(index)},${y(point.value)}`).join(' ')} className="line" />
      {points.map((point, index) => (
        <g key={point.label + index}>
          {(showValues || points.length < 10) && <circle cx={x(index)} cy={y(point.value)} r="5" className="dot" />}
          {showValues && <text x={x(index)} y={y(point.value) - 11} textAnchor="middle" className="value">{point.value}</text>}
          {index % labelEvery === 0 && <text x={x(index)} y={HEIGHT - 9} textAnchor="middle">{point.label}</text>}
        </g>
      ))}
    </svg>
  );
}
