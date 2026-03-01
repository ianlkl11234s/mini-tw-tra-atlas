import { TRA_STATION_NAMES } from '../constants/traInfo';
import type { TraDeparture, ScheduleStop } from '../types/tra';

/** 解析 "HH:MM:SS" 為當日秒數 */
export function parseTimeToSeconds(time: string): number {
  const [h, m, s] = time.split(':').map(Number);
  return h * 3600 + m * 60 + (s || 0);
}

/** 秒數轉 "HH:MM" */
export function secondsToHHMM(seconds: number): string {
  const h = Math.floor(seconds / 3600) % 24;
  const m = Math.floor((seconds % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** 取得列車在某站的絕對到站時間（秒） */
export function getArrivalAtStation(dep: TraDeparture, stationId: string): number | null {
  const baseSeconds = parseTimeToSeconds(dep.departure_time);
  const stop = dep.stations.find(s => s.station_id === stationId);
  if (!stop) return null;
  return baseSeconds + stop.arrival;
}

/** 取得列車在某站的絕對發車時間（秒） */
export function getDepartureAtStation(dep: TraDeparture, stationId: string): number | null {
  const baseSeconds = parseTimeToSeconds(dep.departure_time);
  const stop = dep.stations.find(s => s.station_id === stationId);
  if (!stop) return null;
  return baseSeconds + stop.departure;
}

/** 判斷列車在某站的方向 (簡易版：看 station_id 在 stations 陣列中的位置) */
export function inferDirection(dep: TraDeparture, stationId: string): 'northbound' | 'southbound' {
  const idx = dep.stations.findIndex(s => s.station_id === stationId);
  if (idx < 0) return 'southbound';
  // 看前後站 ID 的大小關係
  const prevId = idx > 0 ? parseInt(dep.stations[idx - 1].station_id) : null;
  const nextId = idx < dep.stations.length - 1 ? parseInt(dep.stations[idx + 1].station_id) : null;
  const curId = parseInt(stationId);

  // 東部路線 (6xxx, 7xxx): ID 遞減 = 南下
  if (curId >= 6000) {
    if (nextId !== null) return nextId < curId ? 'southbound' : 'northbound';
    if (prevId !== null) return prevId > curId ? 'southbound' : 'northbound';
  }
  // 西部路線: ID 遞增 = 南下
  if (nextId !== null) return nextId > curId ? 'southbound' : 'northbound';
  if (prevId !== null) return prevId < curId ? 'southbound' : 'northbound';
  return 'southbound';
}

/** 取得列車經過某站的小時 (0-23) */
export function getHourAtStation(dep: TraDeparture, stationId: string): number | null {
  const seconds = getArrivalAtStation(dep, stationId);
  if (seconds === null) return null;
  return Math.floor(seconds / 3600) % 24;
}

/** 取得站名 */
export function getStationName(stationId: string): string {
  return TRA_STATION_NAMES[stationId] || stationId;
}

/** 從 stops 判斷列車是否停靠某站 */
export function stopsAtStation(dep: TraDeparture, stationId: string): boolean {
  return dep.stations.some(s => s.station_id === stationId);
}

/** 建立 byStation 索引 */
export function buildByStationIndex(
  schedules: TraDeparture[]
): Map<string, TraDeparture[]> {
  const map = new Map<string, TraDeparture[]>();
  for (const dep of schedules) {
    for (const stop of dep.stations) {
      const existing = map.get(stop.station_id);
      if (existing) {
        existing.push(dep);
      } else {
        map.set(stop.station_id, [dep]);
      }
    }
  }
  return map;
}
