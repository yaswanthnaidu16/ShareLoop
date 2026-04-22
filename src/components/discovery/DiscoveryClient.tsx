"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Loader2, Search, Crosshair, Map as MapIcon, Grid, Heart, PlusCircle,
} from "lucide-react";
import { getNearbyOrganizations, seedOrganizations } from "@/actions/discovery";
import OrganizationCard from "./OrganizationCard";

const DiscoveryMap = dynamic(() => import("./DiscoveryMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] lg:min-h-[500px] flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-3xl animate-pulse border border-dashed border-slate-300 dark:border-slate-700">
      <Loader2 className="w-12 h-12 text-[var(--color-brand-pink)] animate-spin mb-4" />
      <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">
        Loading Interactive Map...
      </span>
    </div>
  ),
});

const DEFAULT_LOC: [number, number] = [28.6139, 77.209]; // New Delhi fallback

export default function DiscoveryClient() {
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "map">("grid");
  const [searchType, setSearchType] = useState("All");
  const [searchNeed, setSearchNeed] = useState("All");

  /**
   * Single ref object for all mutable values that need to be read inside
   * async callbacks without stale-closure risk.
   * This is the ONLY source of truth for imperative / async code.
   */
  const ctx = useRef<{
    mounted: boolean;
    loc: [number, number] | null;
    type: string;
    need: string;
    timerId: ReturnType<typeof setTimeout> | null;
  }>({ mounted: false, loc: null, type: "All", need: "All", timerId: null });

  // ─── Core fetch — reads everything from ctx ref, zero deps required ───────
  const doFetch = (lat: number, lng: number, type: string, need: string) => {
    if (!ctx.current.mounted) return;

    // Cancel any in-flight timeout from a previous call
    if (ctx.current.timerId) clearTimeout(ctx.current.timerId);

    setLoading(true);
    setError(null);
    console.log("[Discovery] Fetching:", lat, lng, type, need);

    // Hard timeout — always clears spinner after 7s regardless of server state
    ctx.current.timerId = setTimeout(() => {
      if (!ctx.current.mounted) return;
      console.warn("[Discovery] 7s timeout hit");
      setLoading(false);
      setError("Unable to load map data. Please try again.");
    }, 7000);

    // Run the server action
    getNearbyOrganizations(lat, lng, type, need)
      .then((result) => {
        if (!ctx.current.mounted) return;
        clearTimeout(ctx.current.timerId!);
        ctx.current.timerId = null;
        console.log("[Discovery] Result:", result);

        if (result.success && result.data) {
          setOrganizations(result.data);
        } else {
          setError(result.error || "Failed to load nearby organizations.");
        }
      })
      .catch((err) => {
        if (!ctx.current.mounted) return;
        clearTimeout(ctx.current.timerId!);
        ctx.current.timerId = null;
        console.error("[Discovery] Error:", err);
        setError(err?.message || "An unexpected error occurred.");
      })
      .finally(() => {
        if (ctx.current.mounted) setLoading(false);
      });
  };

  // ─── Geolocation with 5s browser timeout + default fallback ──────────────
  const doGeolocate = () => {
    setLoading(true);
    setError(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      ctx.current.loc = DEFAULT_LOC;
      setUserLocation(DEFAULT_LOC);
      doFetch(DEFAULT_LOC[0], DEFAULT_LOC[1], ctx.current.type, ctx.current.need);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!ctx.current.mounted) return;
        const loc: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ];
        ctx.current.loc = loc;
        setUserLocation(loc);
        // Fire-and-forget seed — must NOT block or await
        seedOrganizations(loc[0], loc[1]).catch((e) =>
          console.warn("[Discovery] Seed (non-fatal):", e)
        );
        doFetch(loc[0], loc[1], ctx.current.type, ctx.current.need);
      },
      (geoErr) => {
        if (!ctx.current.mounted) return;
        console.warn("[Discovery] Geo denied:", geoErr.message);
        setError(
          "Location access required to load nearby communities. Showing default region."
        );
        ctx.current.loc = DEFAULT_LOC;
        setUserLocation(DEFAULT_LOC);
        doFetch(DEFAULT_LOC[0], DEFAULT_LOC[1], ctx.current.type, ctx.current.need);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 30_000 }
    );
  };

  // ─── Mount ONCE — absolutely no way for this to re-trigger ───────────────
  useEffect(() => {
    ctx.current.mounted = true;
    doGeolocate();

    return () => {
      ctx.current.mounted = false;
      if (ctx.current.timerId) clearTimeout(ctx.current.timerId);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // ← intentionally empty — doGeolocate only runs on mount

  // ─── Filter handlers: call doFetch directly, no useEffect for filters ────
  const handleTypeChange = (value: string) => {
    setSearchType(value);
    ctx.current.type = value;
    if (ctx.current.loc) {
      doFetch(ctx.current.loc[0], ctx.current.loc[1], value, ctx.current.need);
    }
  };

  const handleNeedChange = (value: string) => {
    setSearchNeed(value);
    ctx.current.need = value;
    if (ctx.current.loc) {
      doFetch(ctx.current.loc[0], ctx.current.loc[1], ctx.current.type, value);
    }
  };

  return (
    <div className="space-y-8">
      {/* ── Header & Filters ──────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-xl shadow-slate-200/50 dark:shadow-none relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-32 -mb-32" />

        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 mb-2 tracking-tight">
              Discover Discovery Hub
            </h1>
            <p className="text-slate-500 font-medium">
              Find nearby NGOs, orphanages, and old age homes to platform support.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="view-grid-btn"
              onClick={() => setView("grid")}
              className={`p-3 rounded-2xl transition-all duration-300 shadow-sm ${
                view === "grid"
                  ? "bg-[var(--color-brand-pink)] text-white shadow-pink-500/20"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"
              }`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              id="view-map-btn"
              onClick={() => setView("map")}
              className={`p-3 rounded-2xl transition-all duration-300 shadow-sm ${
                view === "map"
                  ? "bg-[var(--color-brand-pink)] text-white shadow-pink-500/20"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"
              }`}
            >
              <MapIcon className="w-5 h-5" />
            </button>
            <button
              id="relocate-btn"
              onClick={doGeolocate}
              disabled={loading}
              className="px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-900/10 flex items-center gap-2 disabled:opacity-50 disabled:scale-100"
            >
              <Crosshair className="w-4 h-4" /> Relocate
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="relative mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800 pt-8">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">
              Organization Type
            </label>
            <select
              id="filter-type"
              value={searchType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-3 text-sm font-bold focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all"
            >
              <option value="All">All Types</option>
              <option value="NGO">NGO</option>
              <option value="Orphanage">Orphanage</option>
              <option value="Old Age Home">Old Age Home</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">
              Special Needs
            </label>
            <select
              id="filter-need"
              value={searchNeed}
              onChange={(e) => handleNeedChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-3 text-sm font-bold focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all"
            >
              <option value="All">Any Support Needs</option>
              <option value="food">Food</option>
              <option value="clothes">Clothes</option>
              <option value="books">Books</option>
              <option value="medicine">Medicine</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="w-full relative group">
              <input
                id="search-name"
                type="text"
                placeholder="Search by name..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 pl-12 py-3 text-sm font-bold focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Loading ───────────────────────────────────────────────────────── */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="w-12 h-12 text-[var(--color-brand-pink)] animate-spin" />
          <p className="text-slate-500 font-bold animate-pulse uppercase tracking-[0.5em] text-[10px]">
            Scanning Proximity...
          </p>
        </div>
      )}

      {/* ── Error ─────────────────────────────────────────────────────────── */}
      {error && !loading && (
        <div className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900 rounded-3xl p-8 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2">
            {error.includes("Location") ? "Location Not Detected" : "Something Went Wrong"}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 font-medium mb-6">{error}</p>
          <button
            id="retry-btn"
            onClick={doGeolocate}
            className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold shadow-xl shadow-slate-900/20 active:scale-95 transition-all"
          >
            Try Again
          </button>
        </div>
      )}

      {/* ── Results ───────────────────────────────────────────────────────── */}
      {!loading && !error && (
        <>
          {view === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {organizations.length > 0 ? (
                organizations.map((org) => (
                  <OrganizationCard key={org._id} organization={org} />
                ))
              ) : (
                <div className="col-span-full bg-slate-50 dark:bg-slate-950 rounded-[3rem] p-32 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-full shadow-lg flex items-center justify-center mb-8">
                    <PlusCircle className="w-12 h-12 text-slate-300" />
                  </div>
                  <h3 className="text-3xl font-black mb-4">No Organizations Nearby</h3>
                  <p className="text-slate-500 max-w-md mx-auto font-medium">
                    Try broadening your search or modifying filters to find organizations in need.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="h-[600px] rounded-3xl overflow-hidden shadow-2xl relative">
              {userLocation ? (
                <DiscoveryMap
                  organizations={organizations}
                  userLocation={userLocation}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-3xl">
                  <Loader2 className="w-10 h-10 text-[var(--color-brand-pink)] animate-spin mb-4" />
                  <p className="text-slate-500 font-medium">Waiting for location...</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
