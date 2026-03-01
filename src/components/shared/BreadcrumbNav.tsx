import { useNavigate } from 'react-router-dom';
import { C, FONTS } from '../../constants/designTokens';

interface Crumb {
  label: string;
  path?: string;
}

interface Props {
  items: Crumb[];
}

export default function BreadcrumbNav({ items }: Props) {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 12,
      fontFamily: FONTS.zh,
      color: C.textMuted,
    }}>
      {items.map((item, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {i > 0 && <span>/</span>}
          {item.path ? (
            <span
              onClick={() => navigate(item.path!)}
              style={{ color: C.textSecondary, cursor: 'pointer' }}
            >
              {item.label}
            </span>
          ) : (
            <span style={{ color: C.textPrimary }}>{item.label}</span>
          )}
        </span>
      ))}
    </div>
  );
}
