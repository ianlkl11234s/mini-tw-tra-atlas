import { Routes, Route } from 'react-router-dom';
import NavBar from './components/shared/NavBar';
import OverviewPage from './pages/OverviewPage';
import StationDetailPage from './pages/StationDetailPage';
import PosterPage from './pages/PosterPage';
import RouteMapPage from './pages/RouteMapPage';
import StationZoomPage from './pages/StationZoomPage';

export default function App() {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <NavBar />
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/poster" element={<PosterPage />} />
          <Route path="/route-map" element={<RouteMapPage />} />
          <Route path="/route-map/:routeId" element={<RouteMapPage />} />
          <Route path="/route-map/:routeId/station/:stationId" element={<StationZoomPage />} />
          <Route path="/station/:stationId" element={<StationDetailPage />} />
        </Routes>
      </div>
    </div>
  );
}
