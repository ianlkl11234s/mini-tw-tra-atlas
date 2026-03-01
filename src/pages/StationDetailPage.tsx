import { useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useStaticData } from '../hooks/useStaticData';
import { useTimetable } from '../hooks/useTimetable';
import { useStationStats } from '../hooks/useStationStats';
import { useMapbox } from '../hooks/useMapbox';
import { updateRailTracks } from '../map/railTracks';
import { updateStationLayer, highlightStation } from '../map/stationLayer';
import { getTraStationName } from '../constants/traInfo';
import { C, FONTS } from '../constants/designTokens';
import { getStationRoutes, ROUTE_MAP } from '../constants/routeSegments';
import BreadcrumbNav from '../components/shared/BreadcrumbNav';
import StatCard from '../components/shared/StatCard';
import HourlyBarChart from '../components/shared/HourlyBarChart';
import TrainTypeTag from '../components/shared/TrainTypeTag';
import StationTimetable from '../components/shared/StationTimetable';

export default function StationDetailPage() {
  const { stationId } = useParams<{ stationId: string }>();
  const mapContainer = useRef<HTMLDivElement>(null);
  const { stationsSnapped, tracks } = useStaticData();
  const { byStation } = useTimetable();
  const statsMap = useStationStats(byStation);
  const { mapRef, ready } = useMapbox(mapContainer, { zoom: 13 });

  const stats = stationId ? statsMap.get(stationId) : undefined;
  const departures = stationId ? (byStation.get(stationId) || []) : [];
  const name = stationId ? getTraStationName(stationId) : '';
  const routes = stationId ? getStationRoutes(stationId) : [];
  const routeName = routes.length > 0 ? (ROUTE_MAP.get(routes[0])?.name || '') : '';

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

    // flyTo station
    const stationFeature = stationsSnapped.features.find(
      f => f.properties.station_id === stationId
    );
    if (stationFeature) {
      const [lng, lat] = stationFeature.geometry.coordinates;
      map.flyTo({ center: [lng, lat], zoom: 13, duration: 800 });
    }
  }, [ready, tracks, stationsSnapped, stationId]);

  const crumbs = [
    { label: '總覽', path: '/' },
    ...(routeName ? [{ label: routeName }] : []),
    { label: name },
  ];

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        padding: '12px 24px',
        background: C.bg1,
        borderBottom: `1px solid ${C.border1}`,
      }}>
        <BreadcrumbNav items={crumbs} />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
          <span style={{ fontFamily: FONTS.zh, fontSize: 24, fontWeight: 700, color: C.textPrimary }}>
            {name}
          </span>
          <span style={{
            fontFamily: FONTS.label,
            fontSize: 12,
            color: C.textMuted,
            background: C.bg3,
            padding: '2px 8px',
            borderRadius: 4,
          }}>
            {stationId}
          </span>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
          <StatCard label="總班次" value={stats?.total || 0} />
          {stats && Object.entries(stats.byType)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([code, count]) => (
              <StatCard key={code} label={code} value={count} />
            ))
          }
        </div>

        {/* Train type tags */}
        {stats && (
          <div style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
            {Object.entries(stats.byType)
              .sort((a, b) => b[1] - a[1])
              .map(([code, count]) => (
                <TrainTypeTag key={code} typeCode={code} count={count} />
              ))
            }
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Map */}
        <div ref={mapContainer} style={{ flex: 1, minWidth: 0 }} />

        {/* Right panel */}
        <div style={{
          width: 420,
          overflowY: 'auto',
          background: C.bg1,
          borderLeft: `1px solid ${C.border1}`,
          padding: 20,
          flexShrink: 0,
        }}>
          {stats && (
            <>
              <div style={{
                fontFamily: FONTS.en,
                fontSize: 10,
                color: C.textMuted,
                letterSpacing: '1px',
                marginBottom: 8,
              }}>
                HOURLY DISTRIBUTION
              </div>
              <HourlyBarChart data={stats.byHour} width={380} height={100} />

              <div style={{
                fontFamily: FONTS.en,
                fontSize: 10,
                color: C.textMuted,
                letterSpacing: '1px',
                margin: '20px 0 8px',
              }}>
                TIMETABLE
              </div>
              <StationTimetable
                stationId={stationId!}
                departures={departures}
                showDirectionFilter
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
