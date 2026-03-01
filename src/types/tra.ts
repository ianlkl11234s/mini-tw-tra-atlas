/** 時刻表中的停靠站 */
export interface ScheduleStop {
  station_id: string;
  arrival: number;   // 秒偏移（相對 departure_time）
  departure: number; // 秒偏移
}

/** 單班列車時刻 */
export interface TraDeparture {
  train_id: string;
  train_no: string;
  train_type: string;
  train_type_code: string;
  departure_time: string; // "HH:MM:SS"
  od_track_id: string;
  origin_station: string;
  destination_station: string;
  total_travel_time: number; // 秒
  stations: ScheduleStop[];
}

/** master_schedule.json 頂層結構 */
export interface MasterSchedule {
  metadata: {
    title: string;
    total_trains: number;
    total_od_tracks: number;
    generated_at: string;
    source: string;
  };
  schedules: TraDeparture[];
}

/** 站點統計 */
export interface StationStats {
  stationId: string;
  total: number;
  byType: Record<string, number>;
  byHour: number[];  // 24 個元素
  northbound: number;
  southbound: number;
}

/** GeoJSON Feature 的 station properties */
export interface StationProperties {
  station_id: string;
  name: string;
  name_en: string;
  name_zh: string;
  class: string;
  address?: string;
  phone?: string;
  original_coords?: [number, number];
  snapped_distance?: number;
  matched_line_id?: string;
  track_progress?: number;
}

/** GeoJSON Feature 的 track properties */
export interface TrackProperties {
  track_id: string;
  line_id: string;
  direction: number;
  name: string;
  origin: string;
  destination: string;
  color?: string;
}
