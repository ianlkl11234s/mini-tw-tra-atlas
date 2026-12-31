# 台鐵脈動

**看台鐵每一站有多少班車停靠。**

程式統計約 240 個車站的表定班次，用地圖和圖表呈現。介面以中文為主。

[English](README.md) · **繁體中文** · [回報問題](https://github.com/ianlkl11234s/mini-tw-tra-atlas/issues)

這是一個小實驗，沒有公開網站。想在地圖上看列車移動，可以試試 [Mini Taiwan Pulse](https://mini-taiwan-pulse.itsmigu.com/)。

## 你可以做什麼

- **比較車站**：八個路線區段的班次數，旁邊是全台地圖。
- **做海報**：看一張橫幅的班次頻率圖，可下載 PNG 或 SVG。
- **看一條路線**：在地圖上凸顯路線，再放大到車站。
- **打開一個車站**：看各時段和各車種的班次，時刻表可依方向篩選。

## 使用前請先知道

- **這是表定時間，不是即時動態。** 不會顯示誤點和停駛。
- **時刻表是固定的一份。** 產生於 2026 年 1 月 31 日，不會更新。
- **「即時動態」按鈕沒有開放。** 原本有規劃，但沒有做。

出門前請查[台鐵官網](https://www.railway.gov.tw/)。

## 資料從哪裡來

| 資料 | 來源 |
|---|---|
| 車站和時刻表 | 交通部 TDX 運輸資料流通服務 |
| 軌道線 | `public/data/tra/tracks_golden/` 裡的檔案 |
| 底圖 | Mapbox |

## 怎麼做到的

- **在瀏覽器裡統計，不需要伺服器**：程式載入一份時刻表，[把班次依車站分組](src/utils/scheduleUtils.ts)，再[依時段、車種和方向計數](src/hooks/useStationStats.ts)。
- **用車站編號推方向**：程式[比較本站和下一站或上一站的編號](src/utils/scheduleUtils.ts)，西部和東部路線各有一套規則。這是簡化的判斷，有些地方可能不準。
- **車站點落在軌道上**：repo 裡放了[移到軌道線上的車站座標](public/data/tra/stations_snapped.geojson)，多數標有路線代號。地圖[用代號挑出某條路線的車站](src/map/stationLayer.ts)。
- **用程式畫海報**：圖表是 SVG（放大也不會糊的向量圖），可以拖曳和縮放。瀏覽器也能[把它轉成兩倍尺寸的 PNG](src/components/PosterSVG.tsx)。

## 在自己的電腦執行

你需要 [Node.js](https://nodejs.org) 22.12 以上版本。鐵路資料已經放在 repo 裡。要看地圖，還需要免費的 [Mapbox](https://account.mapbox.com/) access token（載入地圖用的金鑰）。**沒有 token，地圖區塊會是空白的**；海報和車站數字仍然可以看。

```bash
git clone --depth 1 https://github.com/ianlkl11234s/mini-tw-tra-atlas.git
cd mini-tw-tra-atlas
npm ci
npm run dev
```

執行 `npm run dev` 之前，先建立一個 `.env` 檔案，內容是 `VITE_MAPBOX_TOKEN=你的_token`。然後打開終端機顯示的網址。

使用 React、TypeScript、Vite 和 Mapbox GL JS 製作。頁面、資料檔和資料夾請看[技術文件](docs/TECHNICAL.md)。

## 授權

這個 repo 目前還沒有授權條款。你可以閱讀程式碼；如果想拿去使用，請[先詢問](https://github.com/ianlkl11234s/mini-tw-tra-atlas/issues)。

---

Migu 的個人專案。歡迎到 [Threads](https://www.threads.com/@ianlkl1314) 打招呼。
