import { getAlerts } from "@/actions/map";
import MapClientWrapper from "@/components/MapClientWrapper";

export const metadata = {
  title: "Community Help Map | ShareLoop",
};

export default async function MapDashboard() {
  const alerts = await getAlerts();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--foreground)] tracking-tight">Community Help Map</h1>
          <p className="text-slate-500">Live tracker of homeless individuals and distress signals. Drop a pin to help.</p>
        </div>
      </div>
      <MapClientWrapper alerts={alerts} />
    </div>
  );
}
