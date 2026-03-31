import React, { useEffect } from "react";
import { MapContainer, TileLayer, Circle, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Zone } from "@workspace/api-client-react/src/generated/api.schemas";

// Fix missing marker icons natively in Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  zones: Zone[];
  height?: string;
  zoom?: number;
  center?: [number, number];
}

function MapUpdater({ zones, center, zoom }: { zones: Zone[], center: [number, number], zoom: number }) {
  const map = useMap();
  
  useEffect(() => {
    if (zones.length > 0 && !center) {
      const bounds = L.latLngBounds(zones.map(z => [z.centerLat, z.centerLng]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    } else if (center) {
      map.setView(center, zoom);
    }
  }, [zones, map, center, zoom]);

  return null;
}

export function CoverageMap({ zones, height = "400px", zoom = 2, center }: MapProps) {
  const defaultCenter: [number, number] = center || (zones.length > 0 ? [zones[0].centerLat, zones[0].centerLng] : [20, 0]);

  return (
    <div style={{ height, width: "100%" }} className="rounded-lg overflow-hidden border border-border shadow-sm z-0 relative">
      <MapContainer 
        center={defaultCenter} 
        zoom={zoom} 
        scrollWheelZoom={false} 
        style={{ height: "100%", width: "100%", zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles grayscale contrast-75 brightness-110" // Mutes the map to make colors pop
        />
        <MapUpdater zones={zones} center={defaultCenter} zoom={zoom} />
        
        {zones.map((zone) => (
          <Circle
            key={zone.id}
            center={[zone.centerLat, zone.centerLng]}
            pathOptions={{ 
              fillColor: zone.ngoColor || "#f97316", 
              color: zone.ngoColor || "#f97316",
              fillOpacity: 0.3,
              weight: 2
            }}
            radius={zone.radiusKm * 1000}
          >
            <Popup>
              <div className="p-1">
                <div className="font-bold text-sm mb-1">{zone.name}</div>
                <div className="text-xs text-muted-foreground mb-2">{zone.disasterType}</div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: zone.ngoColor }}></div>
                  <span className="text-xs font-medium">{zone.ngoName}</span>
                </div>
                <div className="text-xs mt-2">
                  <span className="font-semibold">{zone.populationAffected?.toLocaleString() || "Unknown"}</span> affected
                </div>
              </div>
            </Popup>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
}
