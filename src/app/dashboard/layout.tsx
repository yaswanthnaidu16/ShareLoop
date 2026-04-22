"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { LogOut, Coins, Map, Activity, Bell, Search, Trophy } from "lucide-react";
import { useEffect } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?type=user");
    }
  }, [status, router]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="animate-pulse flex flex-col items-center">
          <Image src="/logo.png" alt="Loading" width={64} height={64} className="rounded-full mb-4" />
          <p className="text-slate-500 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  const isOrganization = (session?.user as any)?.role === "organization";
  const dashboardPath = isOrganization ? "/dashboard/org" : "/dashboard/user";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href={dashboardPath} className="flex items-center gap-3 group">
              <Image src="/logo.png" alt="ShareLoop Logo" width={40} height={40} className="rounded-full group-hover:scale-110 transition-transform" />
              <span className="font-bold text-xl text-[var(--foreground)] hidden sm:block">ShareLoop</span>
            </Link>

            <nav className="hidden md:flex gap-8">
              <Link href={dashboardPath} className="font-medium text-[var(--color-brand-blue)] hover:text-[var(--color-brand-blue-dark)] transition-colors flex items-center gap-2">
                <Activity className="w-4 h-4" /> Dashboard
              </Link>
              
              {!isOrganization ? (
                <>
                  <Link href="/dashboard/user/discover" className="font-medium text-slate-500 hover:text-[var(--foreground)] transition-colors flex items-center gap-2">
                    <Search className="w-4 h-4" /> Discover
                  </Link>
                  <Link href="/dashboard/user/map" className="font-medium text-slate-500 hover:text-[var(--foreground)] transition-colors flex items-center gap-2">
                    <Map className="w-4 h-4" /> Community Map
                  </Link>
                  <Link href="/dashboard/user/leaderboard" className="font-medium text-slate-500 hover:text-[var(--foreground)] transition-colors flex items-center gap-2">
                    <Trophy className="w-4 h-4" /> Leaderboard
                  </Link>
                </>
              ) : (
                <>
                  <button className="font-medium text-slate-500 hover:text-[var(--foreground)] transition-colors flex items-center gap-2">
                    <Bell className="w-4 h-4" /> Manage SOS
                  </button>
                  <button className="font-medium text-slate-500 hover:text-[var(--foreground)] transition-colors flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Impact Logs
                  </button>
                </>
              )}
            </nav>

            <div className="flex items-center gap-4">
              {/* Rewards (Only for Donors) */}
              {!isOrganization && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-pink-100 dark:bg-pink-900/30 text-[var(--color-brand-pink)] rounded-full font-bold">
                  <Coins className="w-4 h-4" />
                  <span>150 Coins</span>
                </div>
              )}
              <button className="p-2 text-slate-400 hover:text-[var(--color-brand-pink)] transition-colors relative">
                <Bell className="w-6 h-6" />
                <span className="absolute top-1.5 right-2 w-2 h-2 bg-[var(--color-brand-pink)] rounded-full border-2 border-white dark:border-slate-900"></span>
              </button>
              
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>

              {/* User Profile */}
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-[var(--foreground)] truncate max-w-[150px]">{session?.user?.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{isOrganization ? "Organization" : "Donor"}</p>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors tooltip"
                  title="Sign Out"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {children}
      </main>
    </div>
  );
}
