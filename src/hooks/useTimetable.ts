import { useState, useEffect, useMemo } from 'react';
import type { TraDeparture, MasterSchedule } from '../types/tra';
import { buildByStationIndex } from '../utils/scheduleUtils';

interface TimetableData {
  schedules: TraDeparture[];
  byStation: Map<string, TraDeparture[]>;
  loading: boolean;
}

/**
 * 載入時刻表：master 或 daily
 * @param date - 如 "2026-02-15"，為 null 則載入 master
 */
export function useTimetable(date: string | null = null): TimetableData {
  const [schedules, setSchedules] = useState<TraDeparture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = date
      ? `/data/tra/schedules_real/daily/${date}.json`
      : '/data/tra/schedules_real/master_schedule.json';

    fetch(url)
      .then(r => r.json())
      .then((data: MasterSchedule | { schedules: TraDeparture[] }) => {
        setSchedules(data.schedules || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [date]);

  const byStation = useMemo(() => buildByStationIndex(schedules), [schedules]);

  return { schedules, byStation, loading };
}
