# 台鐵脈動 TRA Pulse

> 這是給維護者看的技術文件，專案介紹請看 [README](../README.md)。

台灣鐵路時刻表視覺化靜態網站。以預先抓取的 TDX 時刻表 JSON 為資料來源，前端衍生統計數據，呈現全台 244 座車站的停靠頻率、時段分佈與路線結構。

## 技術棧

- React 19 + TypeScript + Vite
- Mapbox GL JS v3（暗色底圖）
- React Router v7
- Inline styles（無 CSS 框架）

## 啟動

```bash
npm install
# 在 .env 填入 Mapbox token
echo "VITE_MAPBOX_TOKEN=your_token_here" > .env
npm run dev
```

## 頁面

| 路徑 | 畫面 | 說明 |
|------|------|------|
| `/` | 總覽首頁 | 左側 8 段路線頻率清單 + 右側 Mapbox 全台地圖 |
| `/poster` | 頻率海報 | 3600×1600 全景 SVG，西部+海線+東部，可下載 PNG/SVG |
| `/route-map` | 路線地圖 | 8 條路線選擇 + 地圖高亮篩選 + 統計面板 |
| `/route-map/:routeId/station/:stationId` | 站點放大 | flyTo 到站 + 右側詳情面板 |
| `/station/:stationId` | 站點詳情 | 統計卡片 + 24hr 直方圖 + 時刻表（方向篩選） |

## 資料

所有資料位於 `public/data/tra/`，來自 TDX 開放資料：

| 檔案 | 內容 |
|------|------|
| `stations.geojson` | 244 座車站座標與基本資訊 |
| `stations_snapped.geojson` | 車站對齊軌道座標 + matched_line_id |
| `tracks_golden/*.geojson` | 38 條精修顯示軌道 |
| `schedules_real/master_schedule.json` | 992 班定期時刻表 |
| `schedules_real/daily/*.json` | 每日時刻表（3 日） |

## 專案結構

```
src/
├── constants/       # designTokens, traInfo, traTrainTypes, routeSegments
├── types/           # TypeScript 型別定義
├── utils/           # 時刻解析、站名查詢、索引建立
├── hooks/           # useStaticData, useTimetable, useStationStats, useMapbox
├── map/             # Mapbox 軌道層 + 站點層
├── components/      # PosterSVG, NavBar, StatCard, HourlyBarChart 等共用元件
└── pages/           # 5 個頁面元件
```

## Phase 2 預留

- `mapRef` 獨立可取用，第二階段可直接加入動態列車圖層
- 時刻表 JSON 格式與 TraTrainEngine 相容
- NavBar 保留「即時動態」入口（目前 disabled）
