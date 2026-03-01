import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimetable } from '../hooks/useTimetable';
import { useStationStats } from '../hooks/useStationStats';
import { ROUTE_SEGMENTS } from '../constants/routeSegments';
import { getTraStationName } from '../constants/traInfo';
import { C, FONTS } from '../constants/designTokens';

const BAR_MAX_HEIGHT = 200;

export default function PosterPage() {
  const navigate = useNavigate();
  const { byStation, loading } = useTimetable();
  const statsMap = useStationStats(byStation);

  // 全線最大值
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
    <div style={{
      width: '100%',
      height: '100%',
      overflowX: 'auto',
      overflowY: 'hidden',
      background: C.bg0,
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
          {/* Route header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 12,
            padding: '0 4px',
          }}>
            <span style={{
              width: 3, height: 12, borderRadius: 1,
              background: route.color,
            }} />
            <span style={{
              fontFamily: FONTS.zh,
              fontSize: 12,
              color: C.textSecondary,
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}>
              {route.name}
            </span>
          </div>

          {/* Bars */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            flex: 1,
            gap: 1,
            paddingBottom: 80, // space for rotated labels
          }}>
            {route.stationIds.map(sid => {
              const count = statsMap.get(sid)?.total || 0;
              const h = (count / globalMax) * BAR_MAX_HEIGHT;
              const brightness = count === 0
                ? 0.1
                : 0.2 + (count / globalMax) * 0.8;
              const color = `rgba(192,192,192,${brightness})`;

              return (
                <div
                  key={sid}
                  onClick={() => navigate(`/station/${sid}`)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    flex: 1,
                    minWidth: 14,
                    position: 'relative',
                  }}
                  title={`${getTraStationName(sid)}: ${count}`}
                >
                  <div style={{
                    width: '80%',
                    maxWidth: 14,
                    height: Math.max(h, 2),
                    background: color,
                    borderRadius: '2px 2px 0 0',
                  }} />
                  {/* Station name (rotated) */}
                  <span style={{
                    position: 'absolute',
                    bottom: -72,
                    fontFamily: FONTS.zh,
                    fontSize: 9,
                    color: C.textMuted,
                    whiteSpace: 'nowrap',
                    transform: 'rotate(90deg)',
                    transformOrigin: 'left top',
                    width: 65,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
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
