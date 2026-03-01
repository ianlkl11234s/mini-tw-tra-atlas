import { C, FONTS } from '../../constants/designTokens';

interface Props {
  data: number[];  // 24 elements
  width?: number;
  height?: number;
}

export default function HourlyBarChart({ data, width = 400, height = 120 }: Props) {
  const max = Math.max(...data, 1);
  const barW = (width - 48) / 24;
  const chartH = height - 24;

  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {data.map((val, i) => {
        const barH = (val / max) * chartH;
        const opacity = val === 0 ? 0.1 : 0.3 + (val / max) * 0.7;
        return (
          <rect
            key={i}
            x={24 + i * barW + 1}
            y={chartH - barH}
            width={Math.max(barW - 2, 1)}
            height={barH}
            fill={C.textValue}
            opacity={opacity}
            rx={1}
          />
        );
      })}
      {/* X labels */}
      {[0, 6, 12, 18, 23].map(h => (
        <text
          key={h}
          x={24 + h * barW + barW / 2}
          y={height - 4}
          textAnchor="middle"
          fill={C.textMuted}
          fontSize={9}
          fontFamily={FONTS.label}
        >
          {h}
        </text>
      ))}
      {/* Y axis label */}
      <text x={2} y={12} fill={C.textMuted} fontSize={9} fontFamily={FONTS.label}>
        {max}
      </text>
    </svg>
  );
}
