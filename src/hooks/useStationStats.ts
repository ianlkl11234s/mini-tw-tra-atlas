import { useMemo } from 'react';
import type { TraDeparture, StationStats } from '../types/tra';
import { getHourAtStation, inferDirection } from '../utils/scheduleUtils';

/**
 * 計算所有站的統計資料
 */
export function useStationStats(
  byStation: Map<string, TraDeparture[]>
): Map<string, StationStats> {
  return useMemo(() => {
    const result = new Map<string, StationStats>();

    for (const [stationId, deps] of byStation) {
      const byType: Record<string, number> = {};
      const byHour = new Array(24).fill(0);
      let northbound = 0;
      let southbound = 0;

      for (const dep of deps) {
        // by type
        const code = dep.train_type_code || 'OTHER';
        byType[code] = (byType[code] || 0) + 1;

        // by hour
        const hour = getHourAtStation(dep, stationId);
        if (hour !== null) byHour[hour]++;

        // direction
        const dir = inferDirection(dep, stationId);
        if (dir === 'northbound') northbound++;
        else southbound++;
      }

      result.set(stationId, {
        stationId,
        total: deps.length,
        byType,
        byHour,
        northbound,
        southbound,
      });
    }

    return result;
  }, [byStation]);
}
