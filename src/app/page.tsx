"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Activity, Globe, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center bg-[var(--background)]">
      {/* Navbar Placeholder */}
      <header className="w-full max-w-7xl mx-auto flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="ShareLoop Logo" width={48} height={48} className="rounded-full shadow-lg" />
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">ShareLoop</h1>
        </div>
        <nav className="hidden md:flex gap-6">
          <Link href="#about" className="font-medium hover:text-[var(--color-brand-pink)] transition-colors">About</Link>
          <Link href="#impact" className="font-medium hover:text-[var(--color-brand-blue)] transition-colors">Impact</Link>
          <Link href="/dashboard" className="font-medium text-[var(--color-brand-pink)]">Dashboard</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center w-full px-4 text-center mt-16 md:mt-24 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-pink)] to-[var(--color-brand-blue)]">
            Give. Care. Support.
          </h2>
          <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            ShareLoop connects surplus resources with people in need through technology, community engagement, and NGO partnerships.
          </p>
        </motion.div>

        {/* Dual Login System */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-6 w-full max-w-xl justify-center"
        >
          <Link
            href="/login?type=user"
            className="flex-1 flex flex-col items-center justify-center gap-2 px-8 py-5 rounded-2xl bg-gradient-to-br from-[var(--color-brand-pink)] to-[var(--color-brand-pink-dark)] text-white shadow-xl shadow-pink-500/20 hover:shadow-pink-500/40 hover:-translate-y-1 transition-all group"
          >
            <Users className="w-8 h-8 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-lg">General User Login</span>
            <span className="text-sm text-pink-100 opacity-80">Donate & Track Impact</span>
          </Link>

          <Link
            href="/login?type=partner"
            className="flex-1 flex flex-col items-center justify-center gap-2 px-8 py-5 rounded-2xl bg-gradient-to-br from-[var(--color-brand-blue)] to-[var(--color-brand-blue-dark)] text-white shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-1 transition-all group"
          >
            <Globe className="w-8 h-8 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-lg">Partner Login</span>
            <span className="text-sm text-blue-100 opacity-80">NGOs & Restaurants</span>
          </Link>
        </motion.div>

        {/* Impact Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="w-full max-w-6xl mt-32 grid grid-cols-2 lg:grid-cols-4 gap-8 py-12 border-t border-slate-200 dark:border-slate-800"
          id="impact"
        >
          {[
            { label: "Meals Delivered", value: "24,500+", icon: Activity, color: "text-[var(--color-brand-red)]" },
            { label: "Clothes Donated", value: "12,300+", icon: Heart, color: "text-[var(--color-brand-pink)]" },
            { label: "Books Shared", value: "8,900+", icon: Globe, color: "text-[var(--color-brand-yellow)]" },
            { label: "People Helped", value: "10,000+", icon: Users, color: "text-[var(--color-brand-blue)]" },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <div className={`p-4 rounded-full bg-slate-50 dark:bg-slate-900 ${stat.color}`}>
                <stat.icon className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-extrabold">{stat.value}</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
