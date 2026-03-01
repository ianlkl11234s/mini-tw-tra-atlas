import { useRef, useState, useCallback, useEffect } from 'react';
import type { StationStats } from '../types/tra';
import { getTraStationName } from '../constants/traInfo';
import { C, FONTS } from '../constants/designTokens';

/* ─── Canvas 常數 (對齊 Pencil 設計) ─── */
const W = 3600;
const H = 1600;
const CONTENT_LEFT = 100;
const LEGEND_X = 3320;

/* 西部幹線 */
const WEST_BASELINE = 950;
const WEST_LABEL_Y = 968;
const WEST_SPACING = 27;

/* 海線獨立區域 */
const COAST_BASELINE = 550;
const COAST_LABEL_Y = 568;
const COAST_SPACING = 32;
const COAST_X_START = 1120;

/* 東部幹線 */
const EAST_BASELINE = 1380;
const EAST_LABEL_Y = 1398;
const EAST_SPACING = 44;

/* Bar 高度公式: barH = count * SCALE */
const BAR_SCALE = 1.8;

/* ─── 站序定義 ─── */

// 西部主線（不含海線站點，共約 103 站）
const WEST_MAIN: string[] = [
  // 基隆→竹南
  '0900','0910','0920','0930','0940','0950','0960','0970',
  '0980','0990','1000','1010','1020','1030','1040','1050',
  '1060','1070','1075','1080','1090','1100','1110','1120',
  '1130','1140','1150','1160','1170','1180','1190','1210',
  '1220','1230','1240','1250',
  // 山線 竹南→彰化
  '3140','3150','3160','3170','3180','3190','3210','3220',
  '3230','3232','3240','3243','3245','3247','3249',
  '3300','3305','3310','3320','3325','3330','3360',
  // 南段 彰化→屏東
  '3370','3380','3390','3400','3410','3420','3430','3450',
  '3460','3470','3480','3490','4050','4060','4070','4080',
  '4090','4100','4110','4120','4130','4140','4150','4160',
  '4170','4180','4190','4200','4210','4220','4250','4260',
  '4270','4290','4300','4310','4320','4330','4340','4350',
  '4360','4370','4380','4390','4400','4410','4420','4430',
  '4440','4450','4460','4470','5000',
];

// 海線
const COASTAL: string[] = [
  '2110','2120','2130','2140','2150','2160','2170','2180',
  '2190','2200','2210','2220','2230','2240','2250','2260',
];

// 東部全線
const EAST_ALL: string[] = [
  // 宜蘭線
  '7390','7380','7360','7350','7330','7320','7310','7300',
  '7290','7280','7270','7260','7250','7240','7230','7220',
  '7210','7200','7190','7180','7170','7160','7150','7140',
  '7130','7120',
  // 北迴線
  '7110','7100','7090','7080','7070','7060','7050','7040',
  '7030','7020','7010','7000',
  // 花東線
  '6250','6240','6230','6220','6210','6200','6190','6180',
  '6170','6160','6150','6140','6130','6120','6110','6100',
  '6090','6080','6070','6060','6050','6040','6030','6020',
  '6010','6000',
  // 南迴線
  '5240','5230','5220','5210','5200','5190','5170','5160',
  '5140','5130',
];

/* 路段分界站 index（東部線） */
const EAST_SECTIONS = [
  { startIdx: 0, label: '宜蘭線 YILAN LINE' },
  { startIdx: 26, label: '北迴線 NORTH-LINK LINE' },
  { startIdx: 38, label: '花東線 TAITUNG LINE' },
  { startIdx: 64, label: '南迴線 SOUTH-LINK LINE' },
];

/* 西部路段分界 */
const WEST_SECTIONS = [
  { startIdx: 0, label: '縱貫線北段 NORTHERN SECTION' },
  { startIdx: 36, label: '山線 MOUNTAIN LINE' },
  { startIdx: 58, label: '縱貫線南段 SOUTHERN SECTION' },
];

/* ─── Bar 外觀規則 ─── */
function getBarStyle(count: number): { w: number; fill: string } {
  if (count >= 200) return { w: 10, fill: '#C0C0C0' };
  if (count >= 100) return { w: 7, fill: '#808080' };
  if (count >= 50) return { w: 5, fill: '#505050' };
  return { w: 3, fill: '#303030' };
}

function getLabelStyle(count: number): { size: number; fill: string; weight: string } {
  if (count >= 200) return { size: 7, fill: '#D8D8D8', weight: 'bold' };
  if (count >= 100) return { size: 6, fill: '#A0A0A0', weight: 'normal' };
  if (count >= 50) return { size: 6, fill: '#707070', weight: 'normal' };
  return { size: 5, fill: '#505050', weight: 'normal' };
}

/* ─── Component ─── */
interface Props {
  statsMap: Map<string, StationStats>;
  globalMax: number;
  navigate: (path: string) => void;
}

export default function PosterSVG({ statsMap, globalMax, navigate }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // 初始化：fit to screen
  useEffect(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scaleX = rect.width / W;
    const scaleY = rect.height / H;
    const scale = Math.min(scaleX, scaleY) * 0.95;
    const x = (rect.width - W * scale) / 2;
    const y = (rect.height - H * scale) / 2;
    setTransform({ x, y, scale });
  }, []);

  // 平移
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y };
  }, [transform]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setTransform(t => ({ ...t, x: dragStart.current.tx + dx, y: dragStart.current.ty + dy }));
  }, [dragging]);

  const onMouseUp = useCallback(() => setDragging(false), []);

  // 縮放
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform(t => {
      const newScale = Math.max(0.1, Math.min(5, t.scale * factor));
      const x = mx - (mx - t.x) * (newScale / t.scale);
      const y = my - (my - t.y) * (newScale / t.scale);
      return { x, y, scale: newScale };
    });
  }, []);

  // 下載 PNG
  const downloadPNG = useCallback(() => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;  // 2x for retina
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(2, 2);
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      const link = document.createElement('a');
      link.download = 'tra-pulse-poster.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);
  }, []);

  // 下載 SVG
  const downloadSVG = useCallback(() => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.download = 'tra-pulse-poster.svg';
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  }, []);

  /* ─── 算出 bar 資料 ─── */
  const getCount = (sid: string) => statsMap.get(sid)?.total || 0;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* 下載按鈕 */}
      <div style={{
        position: 'absolute', top: 12, right: 20, zIndex: 10,
        display: 'flex', gap: 6,
      }}>
        <button onClick={downloadPNG} style={btnStyle}>下載 PNG</button>
        <button onClick={downloadSVG} style={btnStyle}>下載 SVG</button>
      </div>

      {/* 可平移縮放的容器 */}
      <div
        ref={containerRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onWheel={onWheel}
        style={{
          width: '100%', height: '100%', overflow: 'hidden',
          cursor: dragging ? 'grabbing' : 'grab',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          xmlns="http://www.w3.org/2000/svg"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: '0 0',
          }}
        >
          <rect width={W} height={H} fill="#0A0A0A" />

          {/* ── Header ── */}
          <text x={60} y={70} fill="#E0E0E0" fontFamily="Noto Sans TC" fontSize={36} fontWeight={700}>
            台鐵全線
          </text>
          <text x={60} y={92} fill="#555555" fontFamily="Space Mono" fontSize={12} letterSpacing={3}>
            TAIWAN RAILWAY — ALL TRUNK LINES
          </text>
          <text x={60} y={114} fill="#444444" fontFamily="Noto Sans TC" fontSize={11}>
            每日停靠車次分佈圖  │  條形高度 = 停靠車次數
          </text>
          <line x1={50} y1={130} x2={3150} y2={130} stroke="#333333" strokeWidth={2} />

          {/* ── Grid lines (西部) ── */}
          <line x1={90} y1={WEST_BASELINE - 200 * BAR_SCALE} x2={3300} y2={WEST_BASELINE - 200 * BAR_SCALE} stroke="#151515" strokeWidth={1} />
          <text x={60} y={WEST_BASELINE - 200 * BAR_SCALE - 4} fill="#222222" fontFamily="JetBrains Mono" fontSize={8}>200</text>
          <line x1={90} y1={WEST_BASELINE - 300 * BAR_SCALE} x2={3300} y2={WEST_BASELINE - 300 * BAR_SCALE} stroke="#151515" strokeWidth={1} />
          <text x={60} y={WEST_BASELINE - 300 * BAR_SCALE - 4} fill="#222222" fontFamily="JetBrains Mono" fontSize={8}>300</text>

          {/* ── Baseline (西部) ── */}
          <line x1={60} y1={WEST_BASELINE} x2={3140} y2={WEST_BASELINE} stroke="#1A1A1A" strokeWidth={1} />

          {/* ── 西部主線 bars ── */}
          {WEST_MAIN.map((sid, i) => {
            const count = getCount(sid);
            const x = CONTENT_LEFT + i * WEST_SPACING;
            const barH = Math.max(count * BAR_SCALE, 2);
            const bar = getBarStyle(count);
            const lbl = getLabelStyle(count);
            return (
              <g key={sid} onClick={() => navigate(`/station/${sid}`)} style={{ cursor: 'pointer' }}>
                <rect
                  x={x - bar.w / 2} y={WEST_BASELINE - barH}
                  width={bar.w} height={barH}
                  fill={bar.fill}
                />
                <text
                  x={x} y={WEST_LABEL_Y}
                  fill={lbl.fill} fontFamily="Noto Sans TC"
                  fontSize={lbl.size} fontWeight={lbl.weight}
                  textAnchor="middle"
                >
                  {getTraStationName(sid)}
                </text>
              </g>
            );
          })}

          {/* ── 西部路段標籤 ── */}
          {WEST_SECTIONS.map((sec, i) => (
            <text
              key={i}
              x={CONTENT_LEFT + sec.startIdx * WEST_SPACING}
              y={WEST_BASELINE + 30}
              fill="#333333" fontFamily="Space Mono" fontSize={9} letterSpacing={1}
            >
              ← {sec.label}
            </text>
          ))}

          {/* ── 海線 split area ── */}
          <line x1={COAST_X_START - 20} y1={700} x2={COAST_X_START + COASTAL.length * COAST_SPACING + 20} y2={700} stroke="#111111" strokeWidth={1} />
          <line x1={COAST_X_START - 20} y1={600} x2={COAST_X_START + COASTAL.length * COAST_SPACING + 20} y2={600} stroke="#111111" strokeWidth={1} />
          <text x={COAST_X_START - 10} y={240} fill="#333333" fontFamily="Space Mono" fontSize={10} letterSpacing={1}>
            海線 COASTAL LINE
          </text>
          <line x1={COAST_X_START - 10} y1={COAST_BASELINE} x2={COAST_X_START + COASTAL.length * COAST_SPACING + 10} y2={COAST_BASELINE} stroke="#1A1A1A" strokeWidth={1} />

          {COASTAL.map((sid, i) => {
            const count = getCount(sid);
            const x = COAST_X_START + i * COAST_SPACING;
            const barH = Math.max(count * BAR_SCALE, 2);
            const bar = getBarStyle(count);
            const lbl = getLabelStyle(count);
            return (
              <g key={sid} onClick={() => navigate(`/station/${sid}`)} style={{ cursor: 'pointer' }}>
                <rect
                  x={x - bar.w / 2} y={COAST_BASELINE - barH}
                  width={bar.w} height={barH}
                  fill={bar.fill}
                />
                <text
                  x={x} y={COAST_LABEL_Y}
                  fill={lbl.fill} fontFamily="Noto Sans TC"
                  fontSize={lbl.size} fontWeight={lbl.weight}
                  textAnchor="middle"
                >
                  {getTraStationName(sid)}
                </text>
              </g>
            );
          })}

          {/* ── 東部幹線 divider ── */}
          <line x1={50} y1={1080} x2={3200} y2={1080} stroke="#1A1A1A" strokeWidth={1} />
          <text x={60} y={1118} fill="#E0E0E0" fontFamily="Noto Sans TC" fontSize={24} fontWeight={700}>
            東部幹線
          </text>
          <text x={60} y={1140} fill="#555555" fontFamily="Space Mono" fontSize={11} letterSpacing={2}>
            EASTERN TRUNK LINE  │  宜蘭線 + 北迴線 + 花東線 + 南迴線
          </text>
          <line x1={60} y1={EAST_BASELINE} x2={CONTENT_LEFT + EAST_ALL.length * EAST_SPACING + 20} y2={EAST_BASELINE} stroke="#1A1A1A" strokeWidth={1} />

          {/* Grid (東部) */}
          <line x1={90} y1={EAST_BASELINE - 200 * BAR_SCALE} x2={3200} y2={EAST_BASELINE - 200 * BAR_SCALE} stroke="#151515" strokeWidth={1} />
          <text x={60} y={EAST_BASELINE - 200 * BAR_SCALE - 4} fill="#222222" fontFamily="JetBrains Mono" fontSize={8}>200</text>

          {/* ── 東部 bars ── */}
          {EAST_ALL.map((sid, i) => {
            const count = getCount(sid);
            const x = CONTENT_LEFT + i * EAST_SPACING;
            const barH = Math.max(count * BAR_SCALE, 2);
            const bar = getBarStyle(count);
            const lbl = getLabelStyle(count);
            return (
              <g key={sid} onClick={() => navigate(`/station/${sid}`)} style={{ cursor: 'pointer' }}>
                <rect
                  x={x - bar.w / 2} y={EAST_BASELINE - barH}
                  width={bar.w} height={barH}
                  fill={bar.fill}
                />
                <text
                  x={x} y={EAST_LABEL_Y}
                  fill={lbl.fill} fontFamily="Noto Sans TC"
                  fontSize={lbl.size} fontWeight={lbl.weight}
                  textAnchor="middle"
                >
                  {getTraStationName(sid)}
                </text>
              </g>
            );
          })}

          {/* ── 東部路段標籤 ── */}
          {EAST_SECTIONS.map((sec, i) => (
            <text
              key={i}
              x={CONTENT_LEFT + sec.startIdx * EAST_SPACING}
              y={EAST_BASELINE + 28}
              fill="#333333" fontFamily="Space Mono" fontSize={9} letterSpacing={1}
            >
              ← {sec.label}
            </text>
          ))}

          {/* ── Legend ── */}
          <text x={LEGEND_X} y={58} fill="#777777" fontFamily="Space Mono" fontSize={10} letterSpacing={2}>
            LEGEND 圖例
          </text>
          {[
            { w: 10, fill: '#C0C0C0', label: '≥200 車次/日 大站' },
            { w: 7, fill: '#808080', label: '100-199 車次/日 中站' },
            { w: 5, fill: '#505050', label: '50-99 車次/日 小站' },
            { w: 3, fill: '#303030', label: '<50 車次/日 迷你站' },
          ].map((item, i) => (
            <g key={i}>
              <rect x={LEGEND_X} y={78 + i * 22} width={item.w} height={16} fill={item.fill} />
              <text x={LEGEND_X + 20} y={78 + i * 22 + 12} fill="#555555" fontFamily="Noto Sans TC" fontSize={9}>
                {item.label}
              </text>
            </g>
          ))}
          <text x={LEGEND_X} y={180} fill="#444444" fontFamily="Noto Sans TC" fontSize={8}>
            條形高度與每日停靠車次數成正比
          </text>

          {/* Stats */}
          <text x={LEGEND_X} y={220} fill="#333333" fontFamily="Space Mono" fontSize={24} fontWeight={700}>
            {statsMap.size}+ STATIONS
          </text>
          <text x={LEGEND_X} y={245} fill="#333333" fontFamily="JetBrains Mono" fontSize={10}>
            MAX {globalMax} 車次/日
          </text>

          {/* Credit */}
          <text x={60} y={H - 30} fill="#222222" fontFamily="Space Mono" fontSize={9} letterSpacing={1}>
            DATA SOURCE: TRA OPEN DATA  │  台灣鐵路開放資料  │  2026
          </text>
        </svg>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: C.bg2,
  border: `1px solid ${C.border2}`,
  color: C.textSecondary,
  fontSize: 11,
  fontFamily: FONTS.zh,
  padding: '5px 12px',
  borderRadius: 4,
  cursor: 'pointer',
};
