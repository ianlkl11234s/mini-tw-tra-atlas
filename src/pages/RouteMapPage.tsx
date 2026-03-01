import { useRef, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStaticData } from '../hooks/useStaticData';
import { useTimetable } from '../hooks/useTimetable';
import { useStationStats } from '../hooks/useStationStats';
import { useMapbox } from '../hooks/useMapbox';
import { updateRailTracks, setTrackFilter } from '../map/railTracks';
import { updateStationLayer, onStationClick, setStationFilter } from '../map/stationLayer';
import { ROUTE_SEGMENTS, ROUTE_MAP } from '../constants/routeSegments';
import { C, FONTS } from '../constants/designTokens';

export default function RouteMapPage() {
  const { routeId } = useParams<{ routeId: string }>();
  const navigate = useNavigate();
  const mapContainer = useRef<HTMLDivElement>(null);
  const { stationsSnapped, tracks } = useStaticData();
  const { byStation } = useTimetable();
  const statsMap = useStationStats(byStation);
  const { mapRef, ready } = useMapbox(mapContainer);

  const selectedRoute = routeId ? ROUTE_MAP.get(routeId) : undefined;

  const stationCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const [id, s] of statsMap) m.set(id, s.total);
    return m;
  }, [statsMap]);

  // 地圖初始化
  useEffect(() => {
    if (!ready || !mapRef.current || !tracks || !stationsSnapped) return;
    const map = mapRef.current;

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
      if (routeId) {
        navigate(`/route-map/${routeId}/station/${stationId}`);
      } else {
        navigate(`/station/${stationId}`);
      }
    });
    return cleanup;
  }, [ready, tracks, stationsSnapped, stationCounts, routeId, navigate]);

  // 路線高亮
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const map = mapRef.current;
    if (selectedRoute) {
      setTrackFilter(map, selectedRoute.lineIds);
      setStationFilter(map, selectedRoute.lineIds);
    } else {
      setTrackFilter(map, null);
      setStationFilter(map, null);
    }
  }, [ready, selectedRoute]);

  // 選取路線的統計
  const routeStats = useMemo(() => {
    if (!selectedRoute) return null;
    let total = 0;
    const stationCount = selectedRoute.stationIds.length;
    for (const sid of selectedRoute.stationIds) {
      total += statsMap.get(sid)?.total || 0;
    }
    return { total, stationCount };
  }, [selectedRoute, statsMap]);

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* Left sidebar */}
      <div style={{
        width: 320,
        overflowY: 'auto',
        background: C.bg1,
        borderRight: `1px solid ${C.border1}`,
        padding: '16px 0',
        flexShrink: 0,
      }}>
        <div style={{
          padding: '0 20px 12px',
          fontFamily: FONTS.en,
          fontSize: 10,
          color: C.textMuted,
          letterSpacing: '1px',
        }}>
          SELECT ROUTE
        </div>

        {ROUTE_SEGMENTS.map(route => {
          const isActive = routeId === route.id;
          const routeTotal = route.stationIds.reduce(
            (sum, sid) => sum + (statsMap.get(sid)?.total || 0), 0
          );

          return (
            <div
              key={route.id}
              onClick={() => navigate(isActive ? '/route-map' : `/route-map/${route.id}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 20px',
                cursor: 'pointer',
                background: isActive ? C.bg3 : 'transparent',
                borderLeft: isActive ? `3px solid ${route.color}` : '3px solid transparent',
              }}
            >
              <span style={{
                width: 16, height: 4, borderRadius: 2,
                background: route.color,
                opacity: isActive ? 1 : 0.5,
              }} />
              <span style={{
                fontFamily: FONTS.zh,
                fontSize: 13,
                color: isActive ? C.textPrimary : C.textSecondary,
                flex: 1,
              }}>
                {route.name}
              </span>
              <span style={{
                fontFamily: FONTS.label,
                fontSize: 11,
                color: C.textMuted,
              }}>
                {routeTotal}
              </span>
            </div>
          );
        })}
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Right floating panel */}
      {selectedRoute && routeStats && (
        <div style={{
          position: 'absolute',
          top: 68,
          right: 20,
          width: 200,
          background: `${C.bg1}ee`,
          border: `1px solid ${C.border1}`,
          borderRadius: 8,
          padding: 16,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 12,
          }}>
            <span style={{
              width: 4, height: 16, borderRadius: 2,
              background: selectedRoute.color,
            }} />
            <span style={{
              fontFamily: FONTS.zh,
              fontSize: 16,
              fontWeight: 700,
              color: C.textPrimary,
            }}>
              {selectedRoute.name}
            </span>
          </div>
          <div style={{
            fontFamily: FONTS.label,
            fontSize: 12,
            color: C.textSecondary,
            lineHeight: 2,
          }}>
            <div>{routeStats.stationCount} 站</div>
            <div>{routeStats.total} 班次（合計）</div>
          </div>
        </div>
      )}
    </div>
  );
}
