"use client";

import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Utensils, Shirt, BookOpen, AlertCircle, CalendarRange, HeartHandshake, Activity, Map } from "lucide-react";
import ImpactDashboardClient from "@/components/analytics/ImpactDashboardClient";

export default function DashboardPage() {
  const { data: session } = useSession();
  const isPartner = session?.user?.role === "partner";

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <div className="space-y-12">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-4xl font-extrabold text-[var(--foreground)] tracking-tight mb-2">
            {isPartner ? "Partner Workspace" : "Make an Impact"}
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl leading-relaxed">
            {isPartner 
              ? "Manage incoming donations, respond to SOS alerts, and track community impact." 
              : "Choose what you want to donate today. Every contribution brings hope and earns you ShareLoop Coins."}
          </p>
        </div>
        {!isPartner && (
          <div className="flex bg-gradient-to-r from-[var(--color-brand-pink)] to-[var(--color-brand-blue)] rounded-2xl p-0.5 shadow-lg max-w-xs w-full md:w-auto">
            <div className="bg-white dark:bg-slate-900 rounded-[14px] px-6 py-4 w-full flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Total Helped</p>
                <p className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-brand-pink)] to-[var(--color-brand-blue)]">
                  15 People
                </p>
              </div>
              <HeartHandshake className="w-10 h-10 text-[var(--color-brand-pink)]" />
            </div>
          </div>
        )}
      </div>

      {/* Main Action Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {/* FOOD CARD */}
        <motion.div variants={itemVariants}>
          <div className="group relative bg-white dark:bg-slate-900 rounded-3xl p-8 border border-red-100 dark:border-red-900/30 shadow-xl shadow-red-500/5 hover:-translate-y-2 transition-all flex flex-col h-full overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-bl-full -z-10 transition-transform group-hover:scale-125"></div>
            
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shadow-lg mb-6 group-hover:rotate-6 transition-transform">
              <Utensils className="w-8 h-8" />
            </div>
            
            <h2 className="text-2xl font-black mb-3 text-slate-800 dark:text-slate-100">Food Donation</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8 flex-1">
              {isPartner ? "View surplus food reports and schedule pickups from restaurants." : "Schedule food donations for events or report SOS surplus food instantly."}
            </p>
            
            <div className="flex flex-col gap-3">
              {!isPartner ? (
                <>
                  <Link href="/dashboard/user/food/donate" className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold bg-white dark:bg-slate-800 text-red-600 border-2 border-red-100 hover:border-red-200 dark:border-red-900 shadow-sm transition-colors">
                    <CalendarRange className="w-5 h-5" /> Pre-Book Donation
                  </Link>
                  <Link href="/dashboard/user/food/sos" className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold bg-red-500 text-white shadow-lg shadow-red-500/30 hover:bg-red-600 transition-colors">
                    <AlertCircle className="w-5 h-5" /> SOS Surplus Food
                  </Link>
                </>
              ) : (
                <Link href="/dashboard/user/food/manage" className="flex items-center justify-center py-3.5 px-6 rounded-xl font-bold bg-red-500 text-white shadow-lg shadow-red-500/30 hover:bg-red-600 transition-colors">
                  Manage Food Alerts
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* CLOTHES CARD */}
        <motion.div variants={itemVariants}>
          <div className="group relative bg-white dark:bg-slate-900 rounded-3xl p-8 border border-blue-100 dark:border-blue-900/30 shadow-xl shadow-blue-500/5 hover:-translate-y-2 transition-all flex flex-col h-full overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-bl-full -z-10 transition-transform group-hover:scale-125"></div>
            
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-[var(--color-brand-blue)] flex items-center justify-center text-white shadow-lg mb-6 group-hover:rotate-6 transition-transform">
              <Shirt className="w-8 h-8" />
            </div>
            
            <h2 className="text-2xl font-black mb-3 text-slate-800 dark:text-slate-100">Clothes Donation</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8 flex-1">
              Give your old clothes a new life. Donate warm winter wear or casuals directly to shelters.
            </p>
            
            <div className="mt-auto">
              <Link href="/dashboard/user/clothes" className="w-full flex items-center justify-center py-3.5 px-6 rounded-xl font-bold bg-[var(--color-brand-blue)] text-white shadow-lg shadow-blue-500/30 hover:bg-[var(--color-brand-blue-dark)] transition-colors">
                Donate Clothes
              </Link>
            </div>
          </div>
        </motion.div>

        {/* BOOKS CARD */}
        <motion.div variants={itemVariants}>
          <div className="group relative bg-white dark:bg-slate-900 rounded-3xl p-8 border border-yellow-100 dark:border-yellow-900/30 shadow-xl shadow-yellow-500/5 hover:-translate-y-2 transition-all flex flex-col h-full overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-bl-full -z-10 transition-transform group-hover:scale-125"></div>
            
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-[#FFC107] flex items-center justify-center text-white shadow-lg mb-6 group-hover:rotate-6 transition-transform">
              <BookOpen className="w-8 h-8" />
            </div>
            
            <h2 className="text-2xl font-black mb-3 text-slate-800 dark:text-slate-100">Books & Education</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8 flex-1">
              Empower minds. Donate textbooks, competitive exam books, or educational materials to NGOs.
            </p>
            
            <div className="mt-auto">
              <Link href="/dashboard/user/books" className="w-full flex items-center justify-center py-3.5 px-6 rounded-xl font-bold bg-[#FFC107] text-yellow-950 shadow-lg shadow-yellow-500/30 hover:bg-yellow-500 transition-colors">
                Donate Books
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Secondary Dashboard Sections (Rewards and Leaderboard) */}
      {!isPartner && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10"
        >
          {/* Recent Impact */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Activity className="w-6 h-6 text-[var(--color-brand-pink)]" /> Your Recent Impact
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">+2</div>
                <div>
                  <p className="font-bold text-sm">Donated Food to City Orphanage</p>
                  <p className="text-xs text-slate-500">2 days ago • Earned 20 Coins</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-[var(--color-brand-blue)] flex items-center justify-center font-bold">+5</div>
                <div>
                  <p className="font-bold text-sm">Shared Winter Clothes</p>
                  <p className="text-xs text-slate-500">1 week ago • Earned 50 Coins</p>
                </div>
              </div>
            </div>
          </div>

          {/* Map Teaser */}
          <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 shadow-xl overflow-hidden shadow-slate-900/40 border border-slate-700">
            <div className="relative z-10 flex flex-col h-full text-white">
              <h3 className="text-2xl font-black mb-2 flex items-center gap-2 text-white">
                <Map className="w-6 h-6 text-emerald-400" /> Community Map
              </h3>
              <p className="text-slate-300 font-medium mb-8 leading-relaxed">
                See real-time SOS alerts and find homeless individuals needing help in your neighborhood. Drop a pin and build trust.
              </p>
              
              <div className="mt-auto">
                <Link href="/dashboard/user/map" className="inline-flex items-center justify-center py-3 px-8 rounded-xl font-bold bg-white text-slate-900 hover:bg-slate-100 transition-colors">
                  Open Help Map
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Impact Dashboard Section */}
      <div className="pt-10 border-t border-slate-200 dark:border-slate-800">
        <ImpactDashboardClient role="user" />
      </div>
    </div>
  );
}
