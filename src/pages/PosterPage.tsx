import { useState, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimetable } from '../hooks/useTimetable';
import { useStationStats } from '../hooks/useStationStats';
import { ROUTE_SEGMENTS } from '../constants/routeSegments';
import { getTraStationName } from '../constants/traInfo';
import { C, FONTS } from '../constants/designTokens';
import PosterSVG from '../components/PosterSVG';

const BAR_MAX_HEIGHT = 200;

type ViewMode = 'poster' | 'compact';

export default function PosterPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<ViewMode>('poster');
  const { byStation, loading } = useTimetable();
  const statsMap = useStationStats(byStation);

  const globalMax = useMemo(() => {
    let max = 1;
    for (const s of statsMap.values()) {
      if (s.total > max) max = s.total;
    }
    return max;
  }, [statsMap]);

  if (loading) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.textMuted }}>
        載入中...
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: C.bg0 }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 20px',
        borderBottom: `1px solid ${C.border1}`,
        flexShrink: 0,
      }}>
        {(['poster', 'compact'] as const).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              background: mode === m ? C.bg3 : 'none',
              border: `1px solid ${mode === m ? C.border2 : 'transparent'}`,
              color: mode === m ? C.textPrimary : C.textMuted,
              fontSize: 12,
              fontFamily: FONTS.zh,
              padding: '4px 12px',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            {m === 'poster' ? '海報模式' : '緊湊模式'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {mode === 'poster' ? (
          <PosterSVG statsMap={statsMap} globalMax={globalMax} navigate={navigate} />
        ) : (
          <CompactView statsMap={statsMap} globalMax={globalMax} navigate={navigate} />
        )}
      </div>
    </div>
  );
}

/* ── Compact View (原本的分段模式) ── */
function CompactView({
  statsMap, globalMax, navigate,
}: {
  statsMap: Map<string, { total: number }>;
  globalMax: number;
  navigate: (path: string) => void;
}) {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      overflowX: 'auto',
      overflowY: 'hidden',
      display: 'flex',
      padding: '20px 16px',
      gap: 4,
    }}>
      {ROUTE_SEGMENTS.map(route => (
        <div key={route.id} style={{
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          flex: `0 0 ${Math.max(route.stationIds.length * 18, 80)}px`,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            marginBottom: 12, padding: '0 4px',
          }}>
            <span style={{ width: 3, height: 12, borderRadius: 1, background: route.color }} />
            <span style={{ fontFamily: FONTS.zh, fontSize: 12, color: C.textSecondary, fontWeight: 500, whiteSpace: 'nowrap' }}>
              {route.name}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, gap: 1, paddingBottom: 80 }}>
            {route.stationIds.map(sid => {
              const count = (statsMap.get(sid) as any)?.total || 0;
              const h = (count / globalMax) * BAR_MAX_HEIGHT;
              const brightness = count === 0 ? 0.1 : 0.2 + (count / globalMax) * 0.8;
              return (
                <div key={sid} onClick={() => navigate(`/station/${sid}`)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', flex: 1, minWidth: 14, position: 'relative' }}
                  title={`${getTraStationName(sid)}: ${count}`}
                >
                  <div style={{ width: '80%', maxWidth: 14, height: Math.max(h, 2), background: `rgba(192,192,192,${brightness})`, borderRadius: '2px 2px 0 0' }} />
                  <span style={{ position: 'absolute', bottom: -72, fontFamily: FONTS.zh, fontSize: 9, color: C.textMuted, whiteSpace: 'nowrap', transform: 'rotate(90deg)', transformOrigin: 'left top', width: 65, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {getTraStationName(sid)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
