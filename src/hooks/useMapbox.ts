import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

interface UseMapboxOptions {
  center?: [number, number];
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
}

const DEFAULT_CENTER: [number, number] = [120.9, 23.6];
const DEFAULT_ZOOM = 7.5;

export function useMapbox(
  containerRef: React.RefObject<HTMLDivElement | null>,
  options?: UseMapboxOptions,
) {
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    if (!token) {
      console.warn('Missing VITE_MAPBOX_TOKEN');
      return;
    }
    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: options?.center ?? DEFAULT_CENTER,
      zoom: options?.zoom ?? DEFAULT_ZOOM,
      minZoom: options?.minZoom ?? 6,
      maxZoom: options?.maxZoom ?? 18,
      attributionControl: false,
    });

    map.on('load', () => {
      mapRef.current = map;
      setReady(true);
    });

    return () => {
      mapRef.current = null;
      setReady(false);
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { mapRef, ready };
}
