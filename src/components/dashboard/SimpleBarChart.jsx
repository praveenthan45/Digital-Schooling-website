export function SimpleBarChart({
  title,
  ariaLabel,
  data = [],
  unit = '',
  barColor = '#2563EB',
  maxVal,
}) {
  const max = maxVal || Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="space-y-4">
      {title && <h3 className="font-display text-base font-bold text-foreground">{title}</h3>}
      <svg
        viewBox={`0 0 ${Math.max(300, data.length * 70)} 190`}
        role="img"
        aria-label={ariaLabel || title || 'Bar chart'}
        className="w-full overflow-visible"
      >
        {data.map((item, idx) => {
          const barHeight = Math.max(8, Math.round((item.value / max) * 120));
          const x = idx * 70 + 20;
          const y = 145 - barHeight;

          return (
            <g key={item.label}>
              <rect
                x={x}
                y={y}
                width="36"
                height={barHeight}
                rx="6"
                fill={barColor}
              />
              <text
                x={x + 18}
                y={y - 6}
                textAnchor="middle"
                className="fill-foreground text-[11px] font-bold"
              >
                {item.value}
                {unit}
              </text>
              <text
                x={x + 18}
                y="168"
                textAnchor="middle"
                className="fill-slate-600 text-[10px] font-semibold"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
