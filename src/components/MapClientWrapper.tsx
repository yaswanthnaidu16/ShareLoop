"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

// ssr: false is only allowed inside Client Components — this file is "use client"
const MapComponent = dynamic(() => import("@/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[75vh] flex items-center justify-center bg-slate-100 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 animate-pulse">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-[var(--color-brand-pink)]" />
        <p className="text-slate-500 font-bold">Loading Community Map...</p>
      </div>
    </div>
  ),
});

interface MapClientWrapperProps {
  alerts: any[];
}

export default function MapClientWrapper({ alerts }: MapClientWrapperProps) {
  return <MapComponent alerts={alerts} />;
}
