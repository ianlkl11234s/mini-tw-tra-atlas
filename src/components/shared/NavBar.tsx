import { useLocation, useNavigate } from 'react-router-dom';
import { C, FONTS } from '../../constants/designTokens';

const NAV_ITEMS = [
  { label: '總覽', path: '/' },
  { label: '頻率海報', path: '/poster' },
  { label: '路線地圖', path: '/route-map' },
  { label: '即時動態', path: '', disabled: true },
];

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav style={{
      height: 48,
      background: C.bg1,
      borderBottom: `1px solid ${C.border1}`,
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 8,
      flexShrink: 0,
    }}>
      <span style={{
        fontFamily: FONTS.en,
        fontSize: 14,
        fontWeight: 700,
        color: C.textPrimary,
        marginRight: 24,
        letterSpacing: '0.5px',
      }}>
        TRA PULSE
      </span>
      {NAV_ITEMS.map(item => (
        <button
          key={item.label}
          onClick={() => !item.disabled && navigate(item.path)}
          disabled={item.disabled}
          style={{
            background: 'none',
            border: 'none',
            fontFamily: FONTS.zh,
            fontSize: 13,
            color: item.disabled
              ? C.textMuted
              : isActive(item.path)
                ? C.navActive
                : C.textSecondary,
            cursor: item.disabled ? 'not-allowed' : 'pointer',
            padding: '6px 12px',
            borderRadius: 4,
            opacity: item.disabled ? 0.4 : 1,
          }}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
