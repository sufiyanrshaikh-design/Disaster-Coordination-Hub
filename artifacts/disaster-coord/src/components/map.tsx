import React, { useEffect } from "react";
import { MapContainer, TileLayer, Circle, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Area } from "@workspace/api-client-react";
import { StatusBadge } from "./status-badge";
import { Button } from "./ui/button";

function MapUpdater({ areas }: { areas: Area[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (areas.length > 0) {
      const bounds = L.latLngBounds(areas.map(a => [a.latitude, a.longitude]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [areas, map]);

  return null;
}

interface CoverageMapProps {
  areas: Area[];
  height?: string;
  onClaimClick?: (areaId: number) => void;
}

export function CoverageMap({ areas, height = "400px", onClaimClick }: CoverageMapProps) {
  const getStatusColor = (status: string) => {
    if (status === "RED") return "#ef4444";
    if (status === "YELLOW") return "#f59e0b";
    if (status === "GREEN") return "#22c55e";
    return "#3b82f6";
  };

  return (
    <div style={{ height, width: "100%" }} className="rounded-lg overflow-hidden border border-border shadow-sm z-0 relative">
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        scrollWheelZoom={true} 
        style={{ height: "100%", width: "100%", zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater areas={areas} />
        
        {areas.map((area) => {
          const radius = Math.max(8000, area.population / 10);
          const color = getStatusColor(area.status);
          return (
            <Circle
              key={area.id}
              center={[area.latitude, area.longitude]}
              pathOptions={{ 
                fillColor: color, 
                color: color,
                fillOpacity: 0.5,
                weight: 2
              }}
              radius={radius}
            >
              <Popup>
                <div className="p-1 space-y-2 min-w-[200px]">
                  <div className="font-bold text-base">{area.name}</div>
                  <div className="flex gap-2 items-center">
                    <StatusBadge status={area.status} />
                  </div>
                  <div className="text-sm text-muted-foreground">{area.disasterType}</div>
                  <div className="text-sm">
                    <span className="font-semibold">{area.population.toLocaleString()}</span> affected
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold">{area.ngoCount}</span> NGOs deployed
                  </div>
                  {onClaimClick && (
                    <Button size="sm" className="w-full mt-2" onClick={() => onClaimClick(area.id)}>
                      Claim This Area
                    </Button>
                  )}
                </div>
              </Popup>
            </Circle>
          );
        })}
      </MapContainer>
    </div>
  );
}