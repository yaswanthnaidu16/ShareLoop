import { MapPin, Phone, Users, Heart, ExternalLink, Send } from "lucide-react";

interface OrganizationCardProps {
  organization: {
    _id: string;
    name: string;
    address: string;
    contact: string;
    type: string;
    capacity?: number;
    needs: string[];
    distance: number;
    location: {
      type: string;
      coordinates: number[];
    };
  };
}

export default function OrganizationCard({ organization }: OrganizationCardProps) {
  const badgeColor =
    organization.type === "Old Age Home"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-500"
      : organization.type === "Orphanage"
      ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-500"
      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-500";

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${badgeColor}`}>
          {organization.type}
        </span>
        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
          <MapPin className="w-3 h-3" /> {organization.distance} km away
        </span>
      </div>

      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2 group-hover:text-[var(--color-brand-pink)] transition-colors">
        {organization.name}
      </h3>

      <div className="space-y-2 mb-4">
        <p className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
          <MapPin className="w-4 h-4 mt-0.5 text-slate-400" /> {organization.address}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2">
          <Phone className="w-4 h-4 text-slate-400" /> {organization.contact}
        </p>
        {organization.capacity && (
          <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" /> Can support: {organization.capacity} people
          </p>
        )}
      </div>

      <div className="mb-6">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Immediate Needs</p>
        <div className="flex flex-wrap gap-2">
          {organization.needs.map((need) => (
            <span
              key={need}
              className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-1 rounded-md capitalize"
            >
              {need}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button className="flex items-center justify-center gap-2 py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-xl text-sm font-bold transition-all">
          <ExternalLink className="w-4 h-4" /> Details
        </button>
        <button className="flex items-center justify-center gap-2 py-2 px-4 bg-[var(--color-brand-pink)] hover:bg-[var(--color-brand-pink-dark)] text-white rounded-xl text-sm font-bold shadow-lg shadow-pink-500/20 transition-all">
          <Send className="w-4 h-4" /> Donate
        </button>
      </div>
    </div>
  );
}
