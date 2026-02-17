import { useMemo } from 'react';
import type { HealthEntry } from '../lib/database.types';
import type { TimeRange } from '../types';

interface HealthChartProps {
  entries: HealthEntry[];
  metric: 'sleep_hours' | 'seizure_count';
  timeRange: TimeRange;
}

export function HealthChart({ entries, metric, timeRange }: HealthChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const startDate = new Date();

    if (timeRange === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else {
      startDate.setDate(now.getDate() - 30);
    }

    const filteredEntries = entries
      .filter(entry => new Date(entry.entry_date) >= startDate)
      .sort((a, b) => new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime());

    return filteredEntries.map(entry => ({
      date: new Date(entry.entry_date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit'
      }),
      value: metric === 'sleep_hours' ? entry.sleep_hours : entry.seizure_count
    }));
  }, [entries, metric, timeRange]);

  const maxValue = useMemo(() => {
    if (chartData.length === 0) return 10;
    const max = Math.max(...chartData.map(d => d.value));
    return Math.ceil(max * 1.2);
  }, [chartData]);

  const metricLabel = metric === 'sleep_hours' ? 'Heures de sommeil' : 'Nombre de crises';
  const metricColor = metric === 'sleep_hours' ? '#3b82f6' : '#ef4444';

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{metricLabel}</h3>
        <div className="h-64 flex items-center justify-center text-gray-500">
          Aucune donnée disponible pour cette période
        </div>
      </div>
    );
  }

  const width = 800;
  const height = 300;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const xScale = chartWidth / (chartData.length - 1 || 1);
  const yScale = chartHeight / maxValue;

  const points = chartData.map((d, i) => ({
    x: padding.left + i * xScale,
    y: padding.top + chartHeight - d.value * yScale
  }));

  const pathData = points.reduce((acc, point, i) => {
    if (i === 0) {
      return `M ${point.x} ${point.y}`;
    }
    return `${acc} L ${point.x} ${point.y}`;
  }, '');

  const areaData = `${pathData} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{metricLabel}</h3>
      <div className="overflow-x-auto">
        <svg width={width} height={height} className="min-w-full">
          <defs>
            <linearGradient id={`gradient-${metric}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={metricColor} stopOpacity="0.3" />
              <stop offset="100%" stopColor={metricColor} stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <path
            d={areaData}
            fill={`url(#gradient-${metric})`}
          />

          <path
            d={pathData}
            fill="none"
            stroke={metricColor}
            strokeWidth="2"
          />

          {points.map((point, i) => (
            <g key={i}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                fill={metricColor}
              />
              <title>{`${chartData[i].date}: ${chartData[i].value}`}</title>
            </g>
          ))}

          <line
            x1={padding.left}
            y1={padding.top + chartHeight}
            x2={width - padding.right}
            y2={padding.top + chartHeight}
            stroke="#e5e7eb"
            strokeWidth="1"
          />

          <line
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={padding.top + chartHeight}
            stroke="#e5e7eb"
            strokeWidth="1"
          />

          {chartData.map((d, i) => (
            <text
              key={i}
              x={points[i].x}
              y={padding.top + chartHeight + 20}
              textAnchor="middle"
              fontSize="12"
              fill="#6b7280"
            >
              {d.date}
            </text>
          ))}

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const value = (maxValue * ratio).toFixed(1);
            const y = padding.top + chartHeight - (chartHeight * ratio);
            return (
              <text
                key={ratio}
                x={padding.left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="12"
                fill="#6b7280"
              >
                {value}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
