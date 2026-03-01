import { useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStaticData } from '../hooks/useStaticData';
import { useTimetable } from '../hooks/useTimetable';
import { useStationStats } from '../hooks/useStationStats';
import { useMapbox } from '../hooks/useMapbox';
import { updateRailTracks } from '../map/railTracks';
import { updateStationLayer, highlightStation } from '../map/stationLayer';
import { getTraStationName } from '../constants/traInfo';
import { ROUTE_MAP } from '../constants/routeSegments';
import { C, FONTS } from '../constants/designTokens';
import StatCard from '../components/shared/StatCard';
import HourlyBarChart from '../components/shared/HourlyBarChart';
import StationTimetable from '../components/shared/StationTimetable';

export default function StationZoomPage() {
  const { routeId, stationId } = useParams<{ routeId: string; stationId: string }>();
  const navigate = useNavigate();
  const mapContainer = useRef<HTMLDivElement>(null);
  const { stationsSnapped, tracks } = useStaticData();
  const { byStation } = useTimetable();
  const statsMap = useStationStats(byStation);
  const { mapRef, ready } = useMapbox(mapContainer, { zoom: 13 });

  const stats = stationId ? statsMap.get(stationId) : undefined;
  const departures = stationId ? (byStation.get(stationId) || []) : [];
  const name = stationId ? getTraStationName(stationId) : '';
  const route = routeId ? ROUTE_MAP.get(routeId) : undefined;

  // 地圖
  useEffect(() => {
    if (!ready || !mapRef.current || !tracks || !stationsSnapped || !stationId) return;
    const map = mapRef.current;

    const colored = {
      ...tracks,
      features: tracks.features.map(f => ({
        ...f,
        properties: { ...f.properties, color: '#555555' },
      })),
    };
    updateRailTracks(map, colored);
    updateStationLayer(map, stationsSnapped as any);
    highlightStation(map, stationId);

    const stationFeature = stationsSnapped.features.find(
      f => f.properties.station_id === stationId
    );
    if (stationFeature) {
      const [lng, lat] = stationFeature.geometry.coordinates;
      map.flyTo({ center: [lng, lat], zoom: 13, duration: 800 });
    }
  }, [ready, tracks, stationsSnapped, stationId]);

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />

        {/* Back button */}
        <button
          onClick={() => navigate(routeId ? `/route-map/${routeId}` : '/route-map')}
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            background: `${C.bg1}dd`,
            border: `1px solid ${C.border1}`,
            borderRadius: 6,
            padding: '6px 14px',
            color: C.textSecondary,
            fontFamily: FONTS.zh,
            fontSize: 12,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          ← 返回{route ? route.name : '路線地圖'}
        </button>
      </div>

      {/* Right panel */}
      <div style={{
        width: 420,
        overflowY: 'auto',
        background: C.bg1,
        borderLeft: `1px solid ${C.border1}`,
        padding: 20,
        flexShrink: 0,
      }}>
        {/* Station header */}
        <div style={{ marginBottom: 16 }}>
          {route && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 6,
            }}>
              <span style={{
                width: 3, height: 12, borderRadius: 1,
                background: route.color,
              }} />
              <span style={{
                fontFamily: FONTS.zh,
                fontSize: 11,
                color: C.textSecondary,
              }}>
                {route.name}
              </span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{
              fontFamily: FONTS.zh,
              fontSize: 22,
              fontWeight: 700,
              color: C.textPrimary,
            }}>
              {name}
            </span>
            <span style={{
              fontFamily: FONTS.label,
              fontSize: 11,
              color: C.textMuted,
            }}>
              {stationId}
            </span>
          </div>
        </div>

        {/* Stat cards */}
        {stats && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <StatCard label="總班次" value={stats.total} />
            <StatCard label="北上" value={stats.northbound} />
            <StatCard label="南下" value={stats.southbound} />
          </div>
        )}

        {/* Mini histogram */}
        {stats && (
          <>
            <div style={{
              fontFamily: FONTS.en,
              fontSize: 10,
              color: C.textMuted,
              letterSpacing: '1px',
              marginBottom: 6,
            }}>
              HOURLY
            </div>
            <HourlyBarChart data={stats.byHour} width={380} height={80} />
          </>
        )}

        {/* Timetable */}
        <div style={{
          fontFamily: FONTS.en,
          fontSize: 10,
          color: C.textMuted,
          letterSpacing: '1px',
          margin: '20px 0 8px',
        }}>
          TIMETABLE
        </div>
        {stationId && (
          <StationTimetable
            stationId={stationId}
            departures={departures}
            showDirectionFilter
          />
        )}
      </div>
    </div>
  );
}
