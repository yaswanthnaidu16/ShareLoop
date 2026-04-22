"use client";

import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Phone, Send } from "lucide-react";

// Leaflet setup is now handled inside useEffect to prevent repeated global side effects

interface DiscoveryMapProps {
  organizations: any[];
  userLocation: [number, number];
}

export default function DiscoveryMap({ organizations, userLocation }: DiscoveryMapProps) {
  const initialized = useRef(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      const DefaultIcon = L.icon({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
      L.Marker.prototype.options.icon = DefaultIcon;
    }
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="w-full h-full min-h-[400px] lg:min-h-[500px] rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm relative z-0">
      <MapContainer
        center={userLocation}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User Marker */}
        <Marker position={userLocation}>
          <Popup>
            <div className="p-2 text-center">
              <p className="font-bold">You are here</p>
            </div>
          </Popup>
        </Marker>

        {/* Organization Markers */}
        {organizations.map((org) => (
          <Marker
            key={org._id}
            position={[org.location.coordinates[1], org.location.coordinates[0]]}
          >
            <Popup>
              <div className="p-3 max-w-[200px]">
                <h3 className="font-bold text-slate-900 border-b pb-1 mb-2">
                  {org.name}
                </h3>
                <p className="text-xs text-slate-600 mb-2">{org.address}</p>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-1 rounded-md">
                    <MapPin className="w-3 h-3" /> {org.distance} km away
                  </div>
                  <button className="flex items-center justify-center gap-1 w-full bg-[var(--color-brand-pink)] text-white text-[10px] font-bold py-1 px-2 rounded-md transition-all hover:bg-pink-600">
                    <Send className="w-3 h-3" /> Donate Now
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
