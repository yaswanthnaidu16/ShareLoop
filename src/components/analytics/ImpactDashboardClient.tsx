"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  BarChart3, Heart, Users, AlertTriangle, Coins, CheckCircle2, Loader2,
  Calendar, Filter, Sparkles, TrendingUp,
} from "lucide-react";
import StatCard from "./StatCard";
import {
  CategoryBarChart,
  ContributionPieChart,
  ActivityAreaChart,
  StatusDonutChart,
} from "./ImpactCharts";
import {
  getAnalyticsDashboard,
  seedDemoDonations,
  type AnalyticsData,
} from "@/actions/analytics";

interface ImpactDashboardClientProps {
  role: "user" | "organization";
}

export default function ImpactDashboardClient({ role }: ImpactDashboardClientProps) {
  const { data: session } = useSession();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState("30d");
  const [seeding, setSeeding] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    const userId = (session?.user as any)?.id;
    if (!userId) return;

    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      if (mounted.current) {
        setLoading(false);
        setError("Unable to load analytics. Please try again.");
      }
    }, 10000);

    getAnalyticsDashboard(userId, role, dateRange)
      .then((result) => {
        if (!mounted.current) return;
        clearTimeout(timer);
        if (result.success && result.data) {
          setData(result.data);
        } else {
          setError(result.error || "Failed to load analytics.");
        }
      })
      .catch((err) => {
        if (!mounted.current) return;
        clearTimeout(timer);
        setError(err?.message || "An unexpected error occurred.");
      })
      .finally(() => {
        if (mounted.current) setLoading(false);
      });

    return () => clearTimeout(timer);
  }, [session, role, dateRange]);

  const handleSeedDemo = async () => {
    const userId = (session?.user as any)?.id;
    if (!userId) return;
    setSeeding(true);
    try {
      const result = await seedDemoDonations(userId);
      if (result.success) {
        // Re-fetch after seeding
        const fresh = await getAnalyticsDashboard(userId, role, dateRange);
        if (fresh.success && fresh.data) setData(fresh.data);
      }
    } catch (e) {
      console.error("Seed error:", e);
    } finally {
      setSeeding(false);
    }
  };

  const dateRangeOptions = [
    { value: "7d", label: "Last 7 Days" },
    { value: "30d", label: "Last 30 Days" },
    { value: "all", label: "All Time" },
  ];

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="space-y-8 mt-12">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-[var(--color-brand-pink)]" />
          <h2 className="text-3xl font-black text-slate-900 dark:text-white">Impact Dashboard</h2>
        </div>
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="w-12 h-12 text-[var(--color-brand-pink)] animate-spin" />
          <p className="text-slate-500 font-bold animate-pulse uppercase tracking-[0.5em] text-[10px]">
            Loading Analytics...
          </p>
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (error && !data) {
    return (
      <div className="space-y-8 mt-12">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-[var(--color-brand-pink)]" />
          <h2 className="text-3xl font-black text-slate-900 dark:text-white">Impact Dashboard</h2>
        </div>
        <div className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900 rounded-3xl p-8 text-center max-w-2xl mx-auto">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Could Not Load Analytics</h3>
          <p className="text-slate-500 font-medium mb-4">{error}</p>
        </div>
      </div>
    );
  }

  const summary = data?.summary;
  const isEmpty = (summary?.totalDonations || 0) === 0;

  return (
    <div className="space-y-8 mt-14">
      {/* ── Section Header ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-brand-pink)] to-purple-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/20">
            <BarChart3 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Impact Dashboard
            </h2>
            <p className="text-slate-500 font-medium text-sm">
              {role === "user" ? "Track your donation journey" : "Your organization's impact overview"}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-2xl p-1">
            {dateRangeOptions.map((opt) => (
              <button
                key={opt.value}
                id={`date-filter-${opt.value}`}
                onClick={() => setDateRange(opt.value)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  dateRange === opt.value
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Empty state with seed button ────────────────────────────────── */}
      {isEmpty && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-[2.5rem] p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-700"
        >
          <div className="w-20 h-20 mx-auto mb-6 bg-white dark:bg-slate-800 rounded-full shadow-lg flex items-center justify-center">
            <TrendingUp className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
            No Data Available Yet
          </h3>
          <p className="text-slate-500 font-medium max-w-md mx-auto mb-8">
            Make your first donation to start tracking your impact! Or generate demo data to preview the charts.
          </p>
          <button
            onClick={handleSeedDemo}
            disabled={seeding}
            className="px-8 py-4 bg-gradient-to-r from-[var(--color-brand-pink)] to-purple-600 text-white rounded-2xl font-bold shadow-xl shadow-pink-500/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 mx-auto"
          >
            {seeding ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            {seeding ? "Generating..." : "Generate Demo Data"}
          </button>
        </motion.div>
      )}

      {/* ── Stat Cards ─────────────────────────────────────────────────── */}
      {!isEmpty && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              label="Total Donations"
              value={summary?.totalDonations || 0}
              icon={<Heart className="w-6 h-6" />}
              color="pink"
              bgGradient="from-pink-500 to-rose-600"
              delay={0}
            />
            <StatCard
              label="People Served"
              value={summary?.totalPeopleServed || 0}
              icon={<Users className="w-6 h-6" />}
              color="blue"
              bgGradient="from-blue-400 to-blue-600"
              delay={0.1}
            />
            <StatCard
              label="Active NGOs"
              value={summary?.activeNGOs || 0}
              icon={<CheckCircle2 className="w-6 h-6" />}
              color="green"
              bgGradient="from-emerald-400 to-emerald-600"
              delay={0.2}
            />
            <StatCard
              label={role === "user" ? "ShareLoop Coins" : "SOS Alerts"}
              value={role === "user" ? summary?.totalCoins || 0 : summary?.totalAlerts || 0}
              icon={role === "user" ? <Coins className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              color={role === "user" ? "yellow" : "red"}
              bgGradient={role === "user" ? "from-amber-400 to-amber-600" : "from-red-400 to-red-600"}
              delay={0.3}
            />
          </div>

          {/* ── Charts Grid ──────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <CategoryBarChart data={data?.categoryBreakdown || []} />
            <ContributionPieChart data={data?.categoryBreakdown || []} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <ActivityAreaChart data={data?.activityOverTime || []} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <StatusDonutChart data={data?.statusBreakdown || []} />

            {/* Recent Donations Table */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/30 dark:shadow-none p-8 overflow-hidden">
              <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1">
                Recent Donations
              </h3>
              <p className="text-xs text-slate-400 font-medium mb-6">Your latest contributions</p>

              {(data?.recentDonations?.length || 0) === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-slate-400 font-medium text-sm">
                  No recent donations
                </div>
              ) : (
                <div className="space-y-3">
                  {data?.recentDonations.map((d) => (
                    <div
                      key={d._id}
                      className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-sm ${
                            d.type === "Food"
                              ? "bg-red-500"
                              : d.type === "Clothes"
                              ? "bg-blue-500"
                              : "bg-amber-500"
                          }`}
                        >
                          {d.type[0]}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900 dark:text-white">
                            {d.quantity}
                          </p>
                          <p className="text-xs text-slate-500">{d.createdAt}</p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg ${
                          d.status === "completed"
                            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : d.status === "pending"
                            ? "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400"
                            : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
