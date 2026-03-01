import { C, FONTS } from '../../constants/designTokens';

interface Props {
  label: string;
  value: number | string;
  color?: string;
}

export default function StatCard({ label, value, color }: Props) {
  return (
    <div style={{
      background: C.bg2,
      border: `1px solid ${C.border1}`,
      borderRadius: 6,
      padding: '12px 16px',
      minWidth: 100,
    }}>
      <div style={{
        fontFamily: FONTS.label,
        fontSize: 24,
        fontWeight: 700,
        color: color || C.textValue,
        lineHeight: 1.2,
      }}>
        {value}
      </div>
      <div style={{
        fontFamily: FONTS.zh,
        fontSize: 11,
        color: C.textSecondary,
        marginTop: 4,
      }}>
        {label}
      </div>
    </div>
  );
}
