import { formatInr } from '../data/pharmacyProducts';
import { PriceHistoryPoint } from '../types';

interface PriceHistoryChartProps {
  points: PriceHistoryPoint[];
  compact?: boolean;
}

export function PriceHistoryChart({ points, compact = false }: PriceHistoryChartProps) {
  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-[#EEF3FA] bg-[#F9FCFF] px-4 py-6 text-center text-sm text-[#647894]">
        No verified price history snapshots recorded yet.
      </div>
    );
  }

  const sorted = [...points].sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
  const prices = sorted.map((p) => p.price);
  const minVal = Math.min(...prices);
  const maxVal = Math.max(...prices);
  const pad = Math.max((maxVal - minVal) * 0.25, 1);
  const yMin = Math.max(0, minVal - pad);
  const yMax = maxVal + pad;
  const span = Math.max(yMax - yMin, 1);

  const width = 560;
  const height = compact ? 140 : 200;
  const margin = { top: 20, right: 24, bottom: 32, left: 54 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  const getX = (idx: number) =>
    sorted.length === 1
      ? margin.left + plotW / 2
      : margin.left + (idx / (sorted.length - 1)) * plotW;

  const getY = (val: number) => margin.top + plotH - ((val - yMin) / span) * plotH;

  const polyline = sorted.map((p, i) => `${getX(i)},${getY(p.price)}`).join(' ');
  const yTicks = [yMin, (yMin + yMax) / 2, yMax];

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={`Price history chart from ${sorted[0].recordedDate} to ${sorted[sorted.length - 1].recordedDate}`}
      >
        {yTicks.map((tick, i) => {
          const y = getY(tick);
          return (
            <g key={i}>
              <line
                x1={margin.left}
                x2={width - margin.right}
                y1={y}
                y2={y}
                stroke="#E7EFFA"
                strokeDasharray="3 3"
              />
              <text
                x={margin.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#647894"
              >
                {formatInr(Number(tick.toFixed(0)))}
              </text>
            </g>
          );
        })}

        {sorted.length > 1 && (
          <polyline
            fill="none"
            stroke="#2465B5"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polyline}
          />
        )}

        {sorted.map((p, i) => {
          const cx = getX(i);
          const cy = getY(p.price);
          return (
            <g key={p.id}>
              <circle cx={cx} cy={cy} r="5" fill="#FFD54A" stroke="#2465B5" strokeWidth="2" />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#13263E"
              >
                {formatInr(p.price)}
              </text>
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fill="#647894"
              >
                {p.recordedDate}
              </text>
            </g>
          );
        })}
      </svg>

      {!compact && (
        <ul className="mt-4 divide-y divide-[#EEF3FA] border-t border-[#EEF3FA] text-xs">
          {sorted.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="font-medium text-[#13263E] tabular-nums">{p.recordedDate}</span>
              <span className="text-[#4A5E7A]">
                {p.pharmacyName}
                {p.note ? ` · ${p.note}` : ''}
              </span>
              <span className="font-semibold text-[#2465B5] tabular-nums">
                {formatInr(p.price)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
