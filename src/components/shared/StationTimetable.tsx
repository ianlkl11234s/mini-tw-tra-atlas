import { useState, useMemo } from 'react';
import type { TraDeparture } from '../../types/tra';
import { getArrivalAtStation, secondsToHHMM, inferDirection } from '../../utils/scheduleUtils';
import { getTrainColor } from '../../constants/traTrainTypes';
import { C, FONTS } from '../../constants/designTokens';

interface Props {
  stationId: string;
  departures: TraDeparture[];
  pageSize?: number;
  showDirectionFilter?: boolean;
}

export default function StationTimetable({
  stationId,
  departures,
  pageSize = 20,
  showDirectionFilter = false,
}: Props) {
  const [page, setPage] = useState(0);
  const [dirFilter, setDirFilter] = useState<'all' | 'northbound' | 'southbound'>('all');

  const sorted = useMemo(() => {
    let list = [...departures];
    if (dirFilter !== 'all') {
      list = list.filter(d => inferDirection(d, stationId) === dirFilter);
    }
    list.sort((a, b) => {
      const ta = getArrivalAtStation(a, stationId) ?? 0;
      const tb = getArrivalAtStation(b, stationId) ?? 0;
      return ta - tb;
    });
    return list;
  }, [departures, stationId, dirFilter]);

  const paged = sorted.slice(0, (page + 1) * pageSize);
  const hasMore = paged.length < sorted.length;

  return (
    <div>
      {showDirectionFilter && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          {(['all', 'northbound', 'southbound'] as const).map(d => (
            <button
              key={d}
              onClick={() => { setDirFilter(d); setPage(0); }}
              style={{
                background: dirFilter === d ? C.bg3 : 'none',
                border: `1px solid ${dirFilter === d ? C.border2 : 'transparent'}`,
                color: dirFilter === d ? C.textPrimary : C.textMuted,
                fontSize: 11,
                fontFamily: FONTS.zh,
                padding: '3px 10px',
                borderRadius: 4,
                cursor: 'pointer',
              }}
            >
              {d === 'all' ? '全部' : d === 'northbound' ? '北上' : '南下'}
            </button>
          ))}
        </div>
      )}

      <div style={{ fontSize: 12, fontFamily: FONTS.label }}>
        {paged.map(dep => {
          const arrival = getArrivalAtStation(dep, stationId);
          const time = arrival !== null ? secondsToHHMM(arrival) : '--:--';
          return (
            <div
              key={dep.train_id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 0',
                borderBottom: `1px solid ${C.border1}`,
              }}
            >
              <span style={{ width: 44, color: C.textValue }}>{time}</span>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: getTrainColor(dep.train_type_code),
                flexShrink: 0,
              }} />
              <span style={{ color: C.textSecondary, width: 50, fontSize: 11 }}>
                {dep.train_type_code}
              </span>
              <span style={{ color: C.textMuted, fontSize: 11 }}>
                {dep.train_no}
              </span>
              <span style={{ color: C.textMuted, fontSize: 10, marginLeft: 'auto' }}>
                {dep.origin_station} → {dep.destination_station}
              </span>
            </div>
          );
        })}
      </div>

      {hasMore && (
        <button
          onClick={() => setPage(p => p + 1)}
          style={{
            display: 'block',
            width: '100%',
            marginTop: 8,
            padding: '6px 0',
            background: 'none',
            border: `1px solid ${C.border1}`,
            color: C.textSecondary,
            fontSize: 11,
            fontFamily: FONTS.zh,
            cursor: 'pointer',
            borderRadius: 4,
          }}
        >
          顯示更多（{sorted.length - paged.length} 筆）
        </button>
      )}
    </div>
  );
}
