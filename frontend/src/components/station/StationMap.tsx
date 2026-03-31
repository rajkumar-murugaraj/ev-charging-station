import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap, ZoomControl } from 'react-leaflet';
import { DivIcon, LatLngBounds } from 'leaflet';
import { StationResponse } from '../../types';
import 'leaflet/dist/leaflet.css';

interface StationMapProps {
  stations: StationResponse[];
  center?: [number, number];
  zoom?: number;
  className?: string;
  onStationClick?: (stationId: number) => void;
  selectable?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  selectedPosition?: [number, number];
  showUserLocation?: boolean;
  userLocation?: [number, number];
  darkMode?: boolean;
  autoFit?: boolean;
}

/* ── Tile providers ─────────────────────────────── */
const TILES = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  light: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
};

/* ── Animated station marker (CSS class-driven) ── */
function createStationIcon(available: number, total: number, index: number) {
  const ratio = total > 0 ? available / total : 0;
  let color = '#ef4444';
  let glow = 'rgba(239,68,68,0.4)';
  let ring = '#fecaca';
  if (ratio > 0.5) { color = '#10b981'; glow = 'rgba(16,185,129,0.4)'; ring = '#d1fae5'; }
  else if (ratio > 0) { color = '#f59e0b'; glow = 'rgba(245,158,11,0.4)'; ring = '#fef3c7'; }

  const delay = Math.min(index * 80, 600);

  return new DivIcon({
    className: '',
    html: `
      <div class="map-marker-wrapper" style="animation-delay:${delay}ms">
        <div class="map-marker-glow" style="background:${glow}"></div>
        <div class="map-marker-dot" style="background:${color};border-color:${ring};box-shadow:0 4px 14px ${glow}">
          <span style="color:white;font-weight:800;font-size:11px;text-shadow:0 1px 2px rgba(0,0,0,0.3)">${available}</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="white" style="margin-top:-1px;opacity:0.8">
            <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
        </div>
      </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -24],
  });
}

/* ── User location marker ─────────────────────── */
const userLocationIcon = new DivIcon({
  className: '',
  html: `
    <div class="map-user-marker">
      <div class="map-user-ring"></div>
      <div class="map-user-dot"></div>
    </div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

/* ── Selected location marker ─────────────────── */
const selectedLocationIcon = new DivIcon({
  className: '',
  html: `
    <div class="map-selected-marker">
      <div class="map-selected-ring"></div>
      <div class="map-selected-dot"></div>
      <div class="map-selected-pin"></div>
    </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

/* ── Internal helpers ─────────────────────────── */
function FlyToLocation({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom ?? map.getZoom(), { duration: 1.5, easeLinearity: 0.25 });
  }, [center[0], center[1]]);
  return null;
}

function AutoFitBounds({ stations, userLocation }: { stations: StationResponse[]; userLocation?: [number, number] }) {
  const map = useMap();
  const fitted = useRef(false);
  useEffect(() => {
    if (fitted.current || stations.length === 0) return;
    const points: [number, number][] = stations.map(s => [s.latitude, s.longitude]);
    if (userLocation) points.push(userLocation);
    if (points.length === 1) {
      map.flyTo(points[0], 14, { duration: 1.5 });
    } else {
      const bounds = new LatLngBounds(points);
      map.flyToBounds(bounds, { padding: [50, 50], duration: 1.5, maxZoom: 15 });
    }
    fitted.current = true;
  }, [stations.length]);
  return null;
}

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({ click(e) { onLocationSelect(e.latlng.lat, e.latlng.lng); } });
  return null;
}

/* ── Custom controls ──────────────────────────── */
function LocateButton({ userLocation }: { userLocation?: [number, number] }) {
  const map = useMap();
  return (
    <button
      onClick={() => {
        if (userLocation) map.flyTo(userLocation, 14, { duration: 1.2 });
        else map.locate({ setView: true, maxZoom: 14 });
      }}
      className="map-control-btn"
      style={{ bottom: 24, right: 14 }}
      title="My Location"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>
      </svg>
    </button>
  );
}

function ThemeToggle({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="map-control-btn"
      style={{ bottom: 68, right: 14 }}
      title={isDark ? 'Light map' : 'Dark map'}
    >
      {isDark ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      )}
    </button>
  );
}

function FitAllButton({ stations, userLocation }: { stations: StationResponse[]; userLocation?: [number, number] }) {
  const map = useMap();
  const handleFit = () => {
    const points: [number, number][] = stations.map(s => [s.latitude, s.longitude]);
    if (userLocation) points.push(userLocation);
    if (points.length === 0) return;
    if (points.length === 1) {
      map.flyTo(points[0], 14, { duration: 1.2 });
    } else {
      map.flyToBounds(new LatLngBounds(points), { padding: [50, 50], duration: 1.2, maxZoom: 15 });
    }
  };
  if (stations.length < 2) return null;
  return (
    <button
      onClick={handleFit}
      className="map-control-btn"
      style={{ bottom: 112, right: 14 }}
      title="Fit all stations"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
      </svg>
    </button>
  );
}

/* ── Main Component ───────────────────────────── */
export default function StationMap({
  stations,
  center,
  zoom = 12,
  className,
  onStationClick,
  selectable,
  onLocationSelect,
  selectedPosition,
  showUserLocation,
  userLocation,
  darkMode = true,
  autoFit = false,
}: StationMapProps) {
  const [isDark, setIsDark] = useState(darkMode);
  const [mapReady, setMapReady] = useState(false);
  const tile = isDark ? TILES.dark : TILES.light;

  const mapCenter = center || (stations.length > 0
    ? [stations[0].latitude, stations[0].longitude] as [number, number]
    : [20.5937, 78.9629] as [number, number]); // Default: India center

  return (
    <div className={className || 'map-container-default'}>
      {/* Loading shimmer */}
      {!mapReady && (
        <div className="absolute inset-0 z-10 bg-slate-900 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="map-loading-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-emerald-400">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="10" r="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-xs text-gray-400 font-medium tracking-wider uppercase">Loading Map</span>
          </div>
        </div>
      )}

      <MapContainer
        center={mapCenter}
        zoom={zoom}
        className="h-full w-full"
        zoomControl={false}
        zoomAnimation={true}
        markerZoomAnimation={true}
        fadeAnimation={true}
        whenReady={() => setMapReady(true)}
      >
        <TileLayer url={tile.url} attribution={tile.attribution} />
        <ZoomControl position="topleft" />

        {center && <FlyToLocation center={center} zoom={zoom} />}
        {autoFit && <AutoFitBounds stations={stations} userLocation={userLocation} />}

        {selectable && onLocationSelect && (
          <MapClickHandler onLocationSelect={onLocationSelect} />
        )}

        {/* Station markers with staggered animation */}
        {stations.map((station, i) => (
          <Marker
            key={station.id}
            position={[station.latitude, station.longitude]}
            icon={createStationIcon(station.availableSlots, station.totalSlots, i)}
            eventHandlers={{ click: () => onStationClick?.(station.id) }}
          >
            <Popup className="map-popup-custom">
              <div className="map-popup-content">
                <div className="flex items-start gap-3">
                  <div className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center ${
                    station.availableSlots > 0 ? 'bg-emerald-500' : 'bg-red-500'
                  }`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-900 text-sm leading-tight">{station.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                        <circle cx="12" cy="10" r="3" fill="white"/>
                      </svg>
                      {station.address}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                      station.availableSlots > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${station.availableSlots > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      {station.availableSlots}/{station.totalSlots}
                    </span>
                    {station.averageRating > 0 && (
                      <span className="text-xs text-amber-600 font-semibold flex items-center gap-0.5">
                        ★ {station.averageRating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {onStationClick && (
                    <button
                      onClick={() => onStationClick(station.id)}
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                    >
                      Details →
                    </button>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* User location */}
        {showUserLocation && userLocation && (
          <Marker position={userLocation} icon={userLocationIcon}>
            <Popup><span className="text-sm font-semibold text-blue-600">📍 You are here</span></Popup>
          </Marker>
        )}

        {/* Selected location */}
        {selectedPosition && (
          <Marker position={selectedPosition} icon={selectedLocationIcon}>
            <Popup><span className="text-sm font-semibold text-emerald-600">📌 Selected location</span></Popup>
          </Marker>
        )}

        {/* Controls */}
        <ThemeToggle isDark={isDark} onToggle={() => setIsDark(!isDark)} />
        <LocateButton userLocation={userLocation} />
        <FitAllButton stations={stations} userLocation={userLocation} />
      </MapContainer>
    </div>
  );
}
