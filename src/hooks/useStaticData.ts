import { useState, useEffect } from 'react';
import type { StationProperties, TrackProperties } from '../types/tra';

interface StaticData {
  stations: GeoJSON.FeatureCollection<GeoJSON.Point, StationProperties> | null;
  stationsSnapped: GeoJSON.FeatureCollection<GeoJSON.Point, StationProperties> | null;
  tracks: GeoJSON.FeatureCollection<GeoJSON.LineString, TrackProperties> | null;
  loading: boolean;
}

const TRACK_FILES = [
  'WL-N-ZN-SL-0','WL-N-ZN-SL-1','WL-N-SL-BD-0','WL-N-SL-BD-1',
  'KL-BD-KL-0','KL-KL-BD-1',
  'WL-M-ZN-CH-0','WL-M-CH-ZN-1',
  'WL-C-CH-ZN-0','WL-C-ZN-CH-1',
  'WL-S-CH-ZY-0','WL-S-CH-ZY-1',
  'YL-BD-SA-0','YL-SA-BD-1',
  'BH-SX-HL-0','BH-HL-SX-1',
  'TL-0','TL-1',
  'SK-0','SK-1',
  'PT-0','PT-1',
  'SH-0','SH-1',
  'NW-0','NW-1',
  'LJ-0','LJ-1',
  'JJ-0','JJ-1',
  'CZ-0','CZ-1',
  'PX-0','PX-1',
  'SA-RF-BD-0','SA-BD-RF-1',
];

export function useStaticData(): StaticData {
  const [data, setData] = useState<StaticData>({
    stations: null,
    stationsSnapped: null,
    tracks: null,
    loading: true,
  });

  useEffect(() => {
    async function load() {
      const [stationsRes, snappedRes] = await Promise.all([
        fetch('/data/tra/stations.geojson').then(r => r.json()),
        fetch('/data/tra/stations_snapped.geojson').then(r => r.json()),
      ]);

      // 載入所有軌道
      const trackFeatures: GeoJSON.Feature<GeoJSON.LineString, TrackProperties>[] = [];
      await Promise.all(
        TRACK_FILES.map(async id => {
          try {
            const res = await fetch(`/data/tra/tracks_golden/${id}.geojson`);
            if (!res.ok) return;
            const geo = await res.json();
            if (geo.type === 'Feature') {
              trackFeatures.push(geo);
            } else if (geo.features?.[0]) {
              trackFeatures.push(geo.features[0]);
            }
          } catch {
            // skip
          }
        })
      );

      setData({
        stations: stationsRes,
        stationsSnapped: snappedRes,
        tracks: { type: 'FeatureCollection', features: trackFeatures },
        loading: false,
      });
    }
    load();
  }, []);

  return data;
}
