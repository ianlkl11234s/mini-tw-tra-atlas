import type { Map as MapboxMap, GeoJSONSource } from 'mapbox-gl';

const SOURCE_ID = 'rail-tracks';
const LAYER_ID = 'rail-tracks-line';

export function updateRailTracks(
  map: MapboxMap,
  geojson: GeoJSON.FeatureCollection,
) {
  const source = map.getSource(SOURCE_ID) as GeoJSONSource | undefined;

  if (source) {
    source.setData(geojson);
  } else {
    map.addSource(SOURCE_ID, { type: 'geojson', data: geojson });
    map.addLayer({
      id: LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': [
          'interpolate', ['linear'], ['zoom'],
          6, 1, 10, 2.5, 13, 4, 16, 7,
        ],
        'line-opacity': 0.75,
      },
    });
  }
}

export function removeRailTracks(map: MapboxMap) {
  if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
  if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
}

/** 設定所有軌道 opacity（用於路線篩選時） */
export function setTrackOpacity(map: MapboxMap, opacity: number) {
  if (map.getLayer(LAYER_ID)) {
    map.setPaintProperty(LAYER_ID, 'line-opacity', opacity);
  }
}

/** 設定軌道顏色 filter（高亮特定路線） */
export function setTrackFilter(map: MapboxMap, lineIds: string[] | null) {
  if (!map.getLayer(LAYER_ID)) return;
  if (!lineIds) {
    map.setFilter(LAYER_ID, null);
    map.setPaintProperty(LAYER_ID, 'line-opacity', 0.75);
  } else {
    map.setFilter(LAYER_ID, null);
    map.setPaintProperty(LAYER_ID, 'line-opacity', [
      'case',
      ['in', ['get', 'line_id'], ['literal', lineIds]],
      0.9,
      0.15,
    ]);
  }
}
