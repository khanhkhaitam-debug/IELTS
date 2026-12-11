import type { ChartType } from '../types';
import { TRANSLATIONS, type AppLang } from '../i18n/translations';

interface Task1ChartProps {
  lang: AppLang;
  chartType: ChartType;
  chartTitle?: string;
  chartUnit?: string;
  chartLabels?: string[];
  chartSeriesAName?: string;
  chartSeriesAValues?: number[];
  chartSeriesBName?: string;
  chartSeriesBValues?: number[];
}

const PIE_COLORS = ['#E6C682', '#4AC8D8', '#7C9EFF', '#6EE7B7', '#F4978E', '#C4B5FD'];

export function Task1Chart({
  lang,
  chartType,
  chartTitle,
  chartUnit,
  chartLabels = [],
  chartSeriesAName = 'Series A',
  chartSeriesAValues = [],
  chartSeriesBName = '',
  chartSeriesBValues = [],
}: Task1ChartProps) {
  if (chartType === 'none' || chartLabels.length === 0 || chartSeriesAValues.length === 0) {
    return null;
  }

  const t = TRANSLATIONS[lang].writing;

  const hasSeriesB =
    Boolean(chartSeriesBName) &&
    Array.isArray(chartSeriesBValues) &&
    chartSeriesBValues.length === chartLabels.length;

  const allValues = hasSeriesB
    ? [...chartSeriesAValues, ...chartSeriesBValues]
    : [...chartSeriesAValues];
  const maxVal = Math.max(10, ...allValues);
  const niceMax = Math.ceil(maxVal / 10) * 10 || maxVal;

  return (
    <div className="arcana-panel-soft rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-sm font-semibold text-[#F1EDE4]">
          {chartTitle || t.chartDefaultTitle}
        </h4>
        {chartUnit && (
          <span className="text-xs text-[#A8B3CC] font-mono-tabular">
            {t.chartUnitLabel} {chartUnit}
          </span>
        )}
      </div>

      {chartType === 'pie' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <svg
            viewBox="0 0 220 220"
            className="w-48 h-48 mx-auto"
            role="img"
            aria-label={chartTitle || 'Pie Chart'}
          >
            {(() => {
              const total = chartSeriesAValues.reduce((s, v) => s + Math.max(0, v), 0) || 1;
              let cumulative = 0;
              return chartSeriesAValues.map((val, idx) => {
                const startAngle = (cumulative / total) * Math.PI * 2 - Math.PI / 2;
                cumulative += Math.max(0, val);
                const endAngle = (cumulative / total) * Math.PI * 2 - Math.PI / 2;
                const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
                const r = 88;
                const cx = 110;
                const cy = 110;
                const x1 = cx + r * Math.cos(startAngle);
                const y1 = cy + r * Math.sin(startAngle);
                const x2 = cx + r * Math.cos(endAngle);
                const y2 = cy + r * Math.sin(endAngle);
                const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                return (
                  <path
                    key={chartLabels[idx] || idx}
                    d={d}
                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    stroke="#0B101D"
                    strokeWidth="2"
                  />
                );
              });
            })()}
          </svg>
          <div className="space-y-2">
            {chartLabels.map((label, idx) => (
              <div key={label} className="flex items-center justify-between text-xs gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-sm shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="text-[#E2E8F0] truncate">{label}</span>
                </div>
                <span className="font-mono-tabular text-[#E6C682] font-medium shrink-0">
                  {chartSeriesAValues[idx]} {chartUnit}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <svg
            viewBox="0 0 560 250"
            className="w-full h-auto"
            role="img"
            aria-label={chartTitle || 'Data Chart'}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = 200 - ratio * 165;
              const labelVal = Math.round(niceMax * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1="48"
                    y1={y}
                    x2="540"
                    y2={y}
                    stroke="rgba(230, 198, 130, 0.14)"
                    strokeDasharray={ratio === 0 ? undefined : '4 4'}
                  />
                  <text
                    x="40"
                    y={y + 4}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {labelVal}
                  </text>
                </g>
              );
            })}

            {chartType === 'line' ? (
              <>
                {(() => {
                  const step = chartLabels.length > 1 ? 450 / (chartLabels.length - 1) : 0;
                  const ptsA = chartLabels.map((_, i) => {
                    const x = chartLabels.length > 1 ? 75 + i * step : 295;
                    const y = 200 - (Math.max(0, chartSeriesAValues[i] ?? 0) / niceMax) * 165;
                    return { x, y, v: chartSeriesAValues[i] ?? 0 };
                  });
                  const ptsB = hasSeriesB
                    ? chartLabels.map((_, i) => {
                        const x = chartLabels.length > 1 ? 75 + i * step : 295;
                        const y = 200 - (Math.max(0, chartSeriesBValues[i] ?? 0) / niceMax) * 165;
                        return { x, y, v: chartSeriesBValues[i] ?? 0 };
                      })
                    : [];

                  return (
                    <>
                      <polyline
                        fill="none"
                        stroke="#E6C682"
                        strokeWidth="2.5"
                        points={ptsA.map((p) => `${p.x},${p.y}`).join(' ')}
                      />
                      {hasSeriesB && (
                        <polyline
                          fill="none"
                          stroke="#4AC8D8"
                          strokeWidth="2.5"
                          points={ptsB.map((p) => `${p.x},${p.y}`).join(' ')}
                        />
                      )}
                      {ptsA.map((p, i) => (
                        <g key={`a-${i}`}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#E6C682" stroke="#0B101D" strokeWidth="1.5" />
                          <text
                            x={p.x}
                            y={p.y - 9}
                            textAnchor="middle"
                            fill="#E6C682"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {p.v}
                          </text>
                        </g>
                      ))}
                      {ptsB.map((p, i) => (
                        <g key={`b-${i}`}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#4AC8D8" stroke="#0B101D" strokeWidth="1.5" />
                          <text
                            x={p.x}
                            y={p.y + 15}
                            textAnchor="middle"
                            fill="#4AC8D8"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {p.v}
                          </text>
                        </g>
                      ))}
                      {chartLabels.map((lbl, i) => {
                        const x = chartLabels.length > 1 ? 75 + i * step : 295;
                        return (
                          <text
                            key={lbl + i}
                            x={x}
                            y="224"
                            textAnchor="middle"
                            fill="#CBD5E1"
                            fontSize="11"
                          >
                            {lbl}
                          </text>
                        );
                      })}
                    </>
                  );
                })()}
              </>
            ) : (
              <>
                {chartLabels.map((lbl, i) => {
                  const groupWidth = 480 / chartLabels.length;
                  const centerX = 56 + i * groupWidth + groupWidth / 2;
                  const barW = hasSeriesB ? Math.min(26, groupWidth * 0.32) : Math.min(38, groupWidth * 0.48);
                  const valA = Math.max(0, chartSeriesAValues[i] ?? 0);
                  const hA = (valA / niceMax) * 165;
                  const valB = hasSeriesB ? Math.max(0, chartSeriesBValues[i] ?? 0) : 0;
                  const hB = (valB / niceMax) * 165;

                  return (
                    <g key={lbl + i}>
                      <rect
                        x={hasSeriesB ? centerX - barW - 2 : centerX - barW / 2}
                        y={200 - hA}
                        width={barW}
                        height={hA}
                        rx="3"
                        fill="#E6C682"
                      />
                      <text
                        x={hasSeriesB ? centerX - barW / 2 - 2 : centerX}
                        y={200 - hA - 6}
                        textAnchor="middle"
                        fill="#E6C682"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {valA}
                      </text>
                      {hasSeriesB && (
                        <>
                          <rect
                            x={centerX + 2}
                            y={200 - hB}
                            width={barW}
                            height={hB}
                            rx="3"
                            fill="#4AC8D8"
                          />
                          <text
                            x={centerX + barW / 2 + 2}
                            y={200 - hB - 6}
                            textAnchor="middle"
                            fill="#4AC8D8"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {valB}
                          </text>
                        </>
                      )}
                      <text
                        x={centerX}
                        y="224"
                        textAnchor="middle"
                        fill="#CBD5E1"
                        fontSize="11"
                      >
                        {lbl}
                      </text>
                    </g>
                  );
                })}
              </>
            )}
          </svg>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#CBD5E1]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#E6C682]" />
              <span>{chartSeriesAName}</span>
            </div>
            {hasSeriesB && (
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#4AC8D8]" />
                <span>{chartSeriesBName}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
