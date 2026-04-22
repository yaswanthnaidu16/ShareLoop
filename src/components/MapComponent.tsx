"use client";

import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { submitAlert } from "@/actions/map";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Send, MapPin, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

// Leaflet setup is now handled inside useEffect to prevent repeated global side effects during HMR/re-renders

function MapClickHandler({ setPosition }: { setPosition: (pos: [number, number]) => void }) {
  const events = useMemo(() => ({
    click(e: any) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  }), [setPosition]);

  useMapEvents(events);
  return null;
}

export default function MapComponent({ alerts: initialAlerts }: { alerts: any[] }) {
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const initialized = useRef(false);

  // Initialize Leaflet icons once per component lifecycle
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    }
    console.log("[CommunityMap] Mounted with", initialAlerts.length, "alerts:", initialAlerts);
  }, [initialAlerts.length]);
  
  // Default to a central location (e.g. New York or India, depending on demo target)
  // We'll use a generic starting view (Geographical center or typical demo view)
  // Memoize center to prevent MapContainer from re-triggering on every render
  const center = useMemo<[number, number]>(() => [28.6139, 77.2090], []); // New Delhi

  const handlePostAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!position || !description) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("lat", position[0].toString());
    formData.append("lng", position[1].toString());
    formData.append("description", description);

    try {
      const res = await submitAlert(formData);
      if (res.success) {
        alert(res.message);
        setPosition(null);
        setDescription("");
        router.refresh();
      } else {
        console.error("[CommunityMap] submitAlert error:", res.error);
        alert("Error: " + res.error);
      }
    } catch (err: any) {
      console.error("[CommunityMap] Unexpected error:", err);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false); // always clear loading, even on exception
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[75vh]">
      {/* Map Area */}
      <div className="flex-1 rounded-3xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 relative z-0">
        <MapContainer center={center} zoom={12} scrollWheelZoom={true} className="w-full h-full min-h-[400px]">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler setPosition={setPosition} />
          
          {/* Render existing alerts — guard against malformed coords */}
          {initialAlerts
            .filter((alert) => typeof alert.lat === "number" && typeof alert.lng === "number")
            .map((alert) => (
              <Marker key={alert._id} position={[alert.lat, alert.lng]}>
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-slate-900 border-b pb-1 mb-2">Needs Help</h3>
                    <p className="text-slate-700 text-sm mb-2">{alert.description}</p>
                    <p className="text-xs text-slate-500 italic">
                      Reported by: {(alert.userId as any)?.name || "Anonymous"}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          
          {/* Render new position pin */}
          {position && (
            <Marker position={position}>
              <Popup>Dropping Pin Here</Popup>
            </Marker>
          )}
        </MapContainer>
        
        {/* Overlay Instructions if no pin dropped */}
        {!position && (
          <div className="absolute top-4 left-0 right-0 z-[1000] flex justify-center pointer-events-none">
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 py-3 rounded-full shadow-lg border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[var(--color-brand-pink)]" />
              <span className="font-medium">Click anywhere on the map to place an SOS pin</span>
            </div>
          </div>
        )}
      </div>

      {/* Feed Area / Create Alert */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
        {/* Post Form */}
        <div className={`p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all ${position ? 'ring-2 ring-[var(--color-brand-pink)] shadow-pink-500/10' : 'opacity-75 pointer-events-none'}`}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[var(--color-brand-pink)]" />
            Report Sighting
          </h2>
          <form onSubmit={handlePostAlert} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. Family of 4 needing winter clothes under the bridge."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 min-h-[120px] focus:ring-2"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading || !position}
              className="w-full py-3 bg-[var(--color-brand-pink)] hover:bg-[var(--color-brand-pink-dark)] text-white rounded-xl font-bold shadow-lg shadow-pink-500/30 flex justify-center items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Post Alert (+5 Coins)</>}
            </button>
          </form>
        </div>

        {/* Live Feed */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 overflow-y-auto max-h-[400px] lg:max-h-none">
          <h2 className="text-xl font-bold mb-4">Live Community Feed</h2>
          <div className="space-y-4">
            {initialAlerts.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No active alerts. The community is safe!</p>
            ) : (
              initialAlerts.map(alert => (
                <div key={alert._id} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-[var(--color-brand-pink)] bg-pink-100 dark:bg-pink-950/40 px-2 py-1 rounded-md">SOS Request</span>
                    <span className="text-xs text-slate-500">{new Date(alert.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-2">{alert.description}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {(alert.userId as any)?.name} reported this
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
