import { useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStaticData } from '../hooks/useStaticData';
import { useTimetable } from '../hooks/useTimetable';
import { useStationStats } from '../hooks/useStationStats';
import { useMapbox } from '../hooks/useMapbox';
import { updateRailTracks } from '../map/railTracks';
import { updateStationLayer, onStationClick } from '../map/stationLayer';
import { ROUTE_SEGMENTS } from '../constants/routeSegments';
import { getTraStationName } from '../constants/traInfo';
import { C, FONTS } from '../constants/designTokens';

export default function OverviewPage() {
  const navigate = useNavigate();
  const mapContainer = useRef<HTMLDivElement>(null);
  const { stationsSnapped, tracks, loading: staticLoading } = useStaticData();
  const { byStation, loading: schedLoading } = useTimetable();
  const statsMap = useStationStats(byStation);
  const { mapRef, ready } = useMapbox(mapContainer);

  // 計算全域最大值
  const globalMax = useMemo(() => {
    let max = 1;
    for (const s of statsMap.values()) {
      if (s.total > max) max = s.total;
    }
    return max;
  }, [statsMap]);

  // 建立站點 → count map
  const stationCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const [id, s] of statsMap) m.set(id, s.total);
    return m;
  }, [statsMap]);

  // 地圖初始化
  useEffect(() => {
    if (!ready || !mapRef.current || !tracks || !stationsSnapped) return;
    const map = mapRef.current;

    // 加顏色到 tracks
    const colored = {
      ...tracks,
      features: tracks.features.map(f => ({
        ...f,
        properties: { ...f.properties, color: '#555555' },
      })),
    };
    updateRailTracks(map, colored);
    updateStationLayer(map, stationsSnapped as any, stationCounts);

    const cleanup = onStationClick(map, stationId => {
      navigate(`/station/${stationId}`);
    });
    return cleanup;
  }, [ready, tracks, stationsSnapped, stationCounts, navigate]);

  const loading = staticLoading || schedLoading;

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* Left Panel */}
      <div style={{
        width: 520,
        height: '100%',
        overflowY: 'auto',
        background: C.bg1,
        borderRight: `1px solid ${C.border1}`,
        padding: '16px 0',
        flexShrink: 0,
      }}>
        <div style={{
          padding: '0 20px 12px',
          fontFamily: FONTS.en,
          fontSize: 11,
          color: C.textMuted,
          letterSpacing: '1px',
          textTransform: 'uppercase',
        }}>
          Station Frequency
        </div>

        {loading ? (
          <div style={{ padding: 20, color: C.textMuted, fontSize: 13 }}>載入中...</div>
        ) : (
          ROUTE_SEGMENTS.map(route => (
            <div key={route.id} style={{ marginBottom: 16 }}>
              <div style={{
                padding: '4px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 4,
              }}>
                <span style={{
                  width: 3,
                  height: 14,
                  borderRadius: 1,
                  background: route.color,
                }} />
                <span style={{
                  fontFamily: FONTS.zh,
                  fontSize: 12,
                  color: C.textSecondary,
                  fontWeight: 500,
                }}>
                  {route.name}
                </span>
              </div>

              {route.stationIds.map(sid => {
                const stats = statsMap.get(sid);
                const count = stats?.total || 0;
                const pct = (count / globalMax) * 100;
                const brightness = count === 0 ? 0.1 : 0.2 + (count / globalMax) * 0.8;

                return (
                  <div
                    key={sid}
                    onClick={() => navigate(`/station/${sid}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '2px 20px',
                      cursor: 'pointer',
                      gap: 8,
                    }}
                  >
                    <span style={{
                      width: 70,
                      fontFamily: FONTS.zh,
                      fontSize: 11,
                      color: C.textSecondary,
                      textAlign: 'right',
                      flexShrink: 0,
                    }}>
                      {getTraStationName(sid)}
                    </span>
                    <div style={{
                      flex: 1,
                      height: 6,
                      background: C.bg3,
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: C.textValue,
                        opacity: brightness,
                        borderRadius: 3,
                      }} />
                    </div>
                    <span style={{
                      width: 32,
                      fontFamily: FONTS.label,
                      fontSize: 10,
                      color: C.textMuted,
                      textAlign: 'right',
                      flexShrink: 0,
                    }}>
                      {count || ''}
                    </span>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />

        {/* 浮動圖例 */}
        <div style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          background: `${C.bg1}ee`,
          border: `1px solid ${C.border1}`,
          borderRadius: 8,
          padding: '12px 16px',
        }}>
          <div style={{
            fontFamily: FONTS.en,
            fontSize: 10,
            color: C.textMuted,
            marginBottom: 8,
            letterSpacing: '0.5px',
          }}>
            ROUTES
          </div>
          {ROUTE_SEGMENTS.map(r => (
            <div key={r.id} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '2px 0',
            }}>
              <span style={{
                width: 12, height: 3, borderRadius: 1,
                background: r.color,
              }} />
              <span style={{
                fontFamily: FONTS.zh,
                fontSize: 11,
                color: C.textSecondary,
              }}>
                {r.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
