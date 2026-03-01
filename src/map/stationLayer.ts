import type { Map as MapboxMap, GeoJSONSource, MapMouseEvent } from 'mapbox-gl';
import type { StationProperties } from '../types/tra';

const SOURCE_ID = 'stations';
const LAYER_ID = 'stations-circle';
const LABEL_LAYER = 'stations-label';

export function updateStationLayer(
  map: MapboxMap,
  geojson: GeoJSON.FeatureCollection<GeoJSON.Point, StationProperties>,
  stationCounts?: Map<string, number>,
) {
  // 如有停靠次數，加入 properties
  if (stationCounts) {
    for (const f of geojson.features) {
      (f.properties as any).count = stationCounts.get(f.properties.station_id) || 0;
    }
  }

  const source = map.getSource(SOURCE_ID) as GeoJSONSource | undefined;

  if (source) {
    source.setData(geojson);
  } else {
    map.addSource(SOURCE_ID, { type: 'geojson', data: geojson });

    map.addLayer({
      id: LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      paint: {
        'circle-radius': [
          'interpolate', ['linear'], ['zoom'],
          6, 2, 10, 4, 13, 7, 16, 10,
        ],
        'circle-color': '#C0C0C0',
        'circle-opacity': stationCounts
          ? ['interpolate', ['linear'], ['get', 'count'], 0, 0.2, 50, 0.5, 200, 0.9]
          : 0.6,
        'circle-stroke-width': 0.5,
        'circle-stroke-color': '#555555',
      },
    });

    map.addLayer({
      id: LABEL_LAYER,
      type: 'symbol',
      source: SOURCE_ID,
      minzoom: 11,
      layout: {
        'text-field': ['get', 'name'],
        'text-size': 11,
        'text-offset': [0, 1.5],
        'text-font': ['Noto Sans CJK TC Regular'],
      },
      paint: {
        'text-color': '#AAAAAA',
        'text-halo-color': '#050505',
        'text-halo-width': 1,
      },
    });
  }
}

export function removeStationLayer(map: MapboxMap) {
  if (map.getLayer(LABEL_LAYER)) map.removeLayer(LABEL_LAYER);
  if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
  if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
}

export function onStationClick(
  map: MapboxMap,
  callback: (stationId: string) => void,
): () => void {
  const handler = (e: MapMouseEvent) => {
    const features = map.queryRenderedFeatures(e.point, { layers: [LAYER_ID] });
    if (features.length > 0) {
      const stationId = features[0].properties?.station_id;
      if (stationId) callback(stationId);
    }
  };
  map.on('click', LAYER_ID, handler);
  map.on('mouseenter', LAYER_ID, () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', LAYER_ID, () => { map.getCanvas().style.cursor = ''; });
  return () => map.off('click', LAYER_ID, handler);
}

/** 高亮特定站點（用於選取狀態） */
export function highlightStation(map: MapboxMap, stationId: string | null) {
  if (!map.getLayer(LAYER_ID)) return;
  if (!stationId) {
    map.setPaintProperty(LAYER_ID, 'circle-stroke-width', 0.5);
    map.setPaintProperty(LAYER_ID, 'circle-stroke-color', '#555555');
    return;
  }
  map.setPaintProperty(LAYER_ID, 'circle-stroke-width', [
    'case', ['==', ['get', 'station_id'], stationId], 3, 0.5,
  ]);
  map.setPaintProperty(LAYER_ID, 'circle-stroke-color', [
    'case', ['==', ['get', 'station_id'], stationId], '#FFFFFF', '#555555',
  ]);
}

/** 根據路線過濾站點 opacity */
export function setStationFilter(map: MapboxMap, lineIds: string[] | null) {
  if (!map.getLayer(LAYER_ID)) return;
  if (!lineIds) {
    map.setPaintProperty(LAYER_ID, 'circle-opacity', 0.6);
  } else {
    map.setPaintProperty(LAYER_ID, 'circle-opacity', [
      'case',
      ['in', ['get', 'matched_line_id'], ['literal', lineIds]],
      0.9, 0.1,
    ]);
  }
}
