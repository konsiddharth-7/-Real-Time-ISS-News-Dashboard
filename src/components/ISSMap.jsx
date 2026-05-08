import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ISS_ICON = L.divIcon({
  html: `<div style="
    width:36px;height:36px;
    background:linear-gradient(135deg,#6382ff,#00d4aa);
    border-radius:50%;
    display:flex;align-items:center;justify-content:center;
    font-size:18px;
    box-shadow:0 0 16px rgba(99,130,255,0.7),0 0 32px rgba(99,130,255,0.3);
    animation:pulse 1.5s ease infinite;
    border:2px solid rgba(255,255,255,0.3);
  ">🛸</div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -20],
});

export default function ISSMap({ position, trajectory }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    mapInstance.current = L.map(mapRef.current, {
      center: [0, 0],
      zoom: 2,
      zoomControl: true,
      attributionControl: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(mapInstance.current);
    L.control.attribution({ prefix: '© OSM' }).addTo(mapInstance.current);
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !position) return;
    const { lat, lon } = position;

    if (!markerRef.current) {
      markerRef.current = L.marker([lat, lon], { icon: ISS_ICON })
        .addTo(mapInstance.current)
        .bindPopup(`<b>🛸 ISS</b><br>Lat: ${lat.toFixed(4)}<br>Lon: ${lon.toFixed(4)}`);
    } else {
      markerRef.current.setLatLng([lat, lon]);
      markerRef.current.setPopupContent(
        `<b>🛸 ISS</b><br>Lat: ${lat.toFixed(4)}<br>Lon: ${lon.toFixed(4)}`
      );
    }

    mapInstance.current.setView([lat, lon], mapInstance.current.getZoom(), { animate: true });

    if (pathRef.current) mapInstance.current.removeLayer(pathRef.current);
    if (trajectory.length > 1) {
      pathRef.current = L.polyline(trajectory, {
        color: '#6382ff',
        weight: 2.5,
        opacity: 0.7,
        dashArray: '6, 4',
      }).addTo(mapInstance.current);
    }
  }, [position, trajectory]);

  return (
    <div
      ref={mapRef}
      className="map-container"
      style={{ width: '100%', height: '420px' }}
    />
  );
}
