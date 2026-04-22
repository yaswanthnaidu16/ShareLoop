"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: string;       // e.g. "pink", "blue", "red", "green"
  bgGradient: string;  // e.g. "from-pink-500 to-rose-600"
  delay?: number;
}

const colorMap: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  pink: {
    bg: "bg-pink-50 dark:bg-pink-950/30",
    text: "text-[var(--color-brand-pink)]",
    border: "border-pink-200 dark:border-pink-900/40",
    glow: "shadow-pink-500/10",
  },
  blue: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-[var(--color-brand-blue)]",
    border: "border-blue-200 dark:border-blue-900/40",
    glow: "shadow-blue-500/10",
  },
  red: {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-[var(--color-brand-red)]",
    border: "border-red-200 dark:border-red-900/40",
    glow: "shadow-red-500/10",
  },
  green: {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    text: "text-emerald-500",
    border: "border-emerald-200 dark:border-emerald-900/40",
    glow: "shadow-emerald-500/10",
  },
  yellow: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    text: "text-amber-500",
    border: "border-amber-200 dark:border-amber-900/40",
    glow: "shadow-amber-500/10",
  },
  purple: {
    bg: "bg-purple-50 dark:bg-purple-950/30",
    text: "text-purple-500",
    border: "border-purple-200 dark:border-purple-900/40",
    glow: "shadow-purple-500/10",
  },
};

export default function StatCard({ label, value, icon, color, bgGradient, delay = 0 }: StatCardProps) {
  const scheme = colorMap[color] || colorMap.pink;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, type: "spring", stiffness: 100 }}
      className={`relative bg-white dark:bg-slate-900 rounded-[2rem] p-7 border ${scheme.border} shadow-xl ${scheme.glow} overflow-hidden group hover:-translate-y-1 transition-transform`}
    >
      {/* Background accent */}
      <div className={`absolute top-0 right-0 w-28 h-28 ${scheme.bg} rounded-bl-[3rem] -z-0 transition-transform group-hover:scale-110`} />

      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${bgGradient} flex items-center justify-center text-white shadow-lg mb-5`}>
          {icon}
        </div>
        <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tabular-nums">
          {typeof value === "number" ? value.toLocaleString() : value}
        </h3>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">
          {label}
        </p>
      </div>
    </motion.div>
  );
}
