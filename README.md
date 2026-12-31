# TRA Pulse

**See how often trains stop at each station of Taiwan Railway.**

The app counts scheduled trains at about 240 stations and shows the result on maps and charts. Taiwan Railway (TRA) is the island's main conventional rail network. The interface is mostly in Chinese.

**English** · [繁體中文](README.zh-TW.md) · [Report a problem](https://github.com/ianlkl11234s/mini-tw-tra-atlas/issues)

This is a small experiment, and it has no public website. To watch trains move on a map, try [Mini Taiwan Pulse](https://mini-taiwan-pulse.itsmigu.com/?lang=en).

## What you can do

- **Compare stations**: see train counts for eight line sections next to a map of Taiwan.
- **Make a poster**: view a wide frequency chart, and download it as PNG or SVG.
- **Explore a line**: highlight it on the map and zoom in to its stations.
- **Open a station**: see trains by hour and by type, and filter the timetable by direction.

## Before you use it

- **These are scheduled times, not live times.** Delays and cancellations are not shown.
- **The timetable is a fixed copy.** It was generated on 31 January 2026 and does not update.
- **The "live" tab is turned off.** It was planned but not built.

Check [Taiwan Railway](https://www.railway.gov.tw/) before you travel.

## Where the data comes from

| Data | Source |
|---|---|
| Stations and timetable | TDX, the transport data service of Taiwan's Ministry of Transportation and Communications |
| Track lines | Files in `public/data/tra/tracks_golden/` |
| Base map | Mapbox |

## How it works

- **Count in the browser, no server**: the app loads one timetable file, [groups trains by station](src/utils/scheduleUtils.ts), and [counts them by hour, type and direction](src/hooks/useStationStats.ts).
- **Guess direction from station numbers**: the app [compares the number of this station with the next or previous stop](src/utils/scheduleUtils.ts), with one rule for western lines and another for eastern lines. It is a simple rule and may be wrong in places.
- **Stations that sit on the tracks**: the repository holds [station points moved onto the track lines](public/data/tra/stations_snapped.geojson), most tagged with a line ID. The map [uses that ID to show one line's stations](src/map/stationLayer.ts).
- **A poster drawn in code**: the chart is SVG (a drawing that stays sharp at any size) that you can drag and zoom. The browser also [turns it into a PNG at twice the size](src/components/PosterSVG.tsx).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or later. The railway data is in the repository. For the maps, you also need a free [Mapbox](https://account.mapbox.com/) access token (a key for loading the map). **Without a token, the map areas stay blank.** The poster and the station numbers still work.

```bash
git clone --depth 1 https://github.com/ianlkl11234s/mini-tw-tra-atlas.git
cd mini-tw-tra-atlas
npm ci
npm run dev
```

Before `npm run dev`, create a file named `.env` with this line: `VITE_MAPBOX_TOKEN=your_token`. Then open the address shown in the terminal.

Built with React, TypeScript, Vite and Mapbox GL JS. For pages, data files and folders, see the [technical guide](docs/TECHNICAL.md) (in Chinese).

## License

This repository doesn't have a license yet. You can read the code, but please [ask first](https://github.com/ianlkl11234s/mini-tw-tra-atlas/issues) if you want to reuse it.

---

A personal project by Migu. Say hello on [Threads](https://www.threads.com/@ianlkl1314).
