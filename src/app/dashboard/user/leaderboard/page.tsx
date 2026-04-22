"use client";

import { useEffect, useState, useCallback } from "react";
import { getLeaderboard, LeaderboardEntry } from "@/actions/leaderboard";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Search, Loader2, Coins, Medal, Award, Crown, Star } from "lucide-react";

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all-time" | "monthly" | "weekly">("all-time");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    const res = await getLeaderboard(filter, searchQuery, 50);
    if (res.success) {
      setData(res.leaderboard);
      setCurrentUser(res.currentUser || null);
    }
    setLoading(false);
  }, [filter, searchQuery]);

  // Debounced search effect
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchLeaderboard();
    }, 300);
    return () => clearTimeout(handler);
  }, [fetchLeaderboard]);

  const top3 = data.slice(0, 3);
  const restList = data.slice(3);

  // Helper for rendering podium styles
  const getPodiumStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-t from-yellow-100 to-yellow-50 dark:from-yellow-900/30 dark:to-yellow-800/10 border-yellow-200 dark:border-yellow-700/50 shadow-yellow-500/20 shadow-xl h-64";
      case 2:
        return "bg-gradient-to-t from-slate-100 to-slate-50 dark:from-slate-800/60 dark:to-slate-800/30 border-slate-200 dark:border-slate-700 shadow-slate-500/10 shadow-lg h-56";
      case 3:
        return "bg-gradient-to-t from-orange-100 to-orange-50 dark:from-amber-900/20 dark:to-amber-800/10 border-orange-200 dark:border-amber-800/30 shadow-orange-500/10 shadow-lg h-48";
      default:
        return "";
    }
  };

  const getBadgeIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-8 h-8 text-yellow-500" />;
      case 2: return <Medal className="w-7 h-7 text-slate-400" />;
      case 3: return <Award className="w-7 h-7 text-orange-500" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 relative pb-24">
      {/* ── Header & Controls ───────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-sm border border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center text-yellow-600 shadow-inner">
              <Trophy className="w-6 h-6" />
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white">Leaderboard</h1>
          </div>
          <p className="text-slate-500 font-medium">Rank up by donating food and items. Every action counts.</p>
        </div>

        <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
            {["weekly", "monthly", "all-time"].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t as any)}
                className={`flex-1 sm:flex-none px-4 py-2 capitalize font-bold text-sm rounded-lg transition-all ${
                  filter === t
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                {t.replace("-", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="w-12 h-12 text-[var(--color-brand-pink)] animate-spin" />
          <p className="text-slate-500 font-bold tracking-widest text-xs uppercase animate-pulse">Calculating Ranks...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] p-16 text-center">
          <Star className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-2xl font-black mb-2">No rankings available yet</h3>
          <p className="text-slate-500 font-medium">Be the first to step onto the podium by making a donation!</p>
        </div>
      ) : (
        <>
          {/* ── Podium Section (Top 3) ────────────────────────────────────── */}
          {!searchQuery && top3.length > 0 && (
            <div className="flex flex-col md:flex-row items-end justify-center gap-4 lg:gap-8 pt-10 pb-8 px-4">
              {/* Order: 2nd, 1st, 3rd visually */}
              {[1, 0, 2].map((idx) => {
                const user = top3[idx];
                if (!user) return null;
                
                return (
                  <motion.div
                    key={user.userId}
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, type: "spring", stiffness: 100 }}
                    className={`relative w-full md:w-64 rounded-t-3xl border-t border-l border-r p-6 flex flex-col justify-between text-center overflow-hidden ${
                      user.isCurrentUser ? "ring-2 ring-[var(--color-brand-blue)] ring-offset-4 dark:ring-offset-slate-950" : ""
                    } ${getPodiumStyle(user.rank)}`}
                  >
                    {/* Badge Absolute Position */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 rounded-full p-2 shadow-lg z-10 border border-slate-100 dark:border-slate-800">
                      {getBadgeIcon(user.rank)}
                    </div>

                    <div className="mt-8 relative z-10">
                      <div className="w-16 h-16 mx-auto bg-slate-200 dark:bg-slate-800 text-slate-500 font-black text-2xl flex items-center justify-center rounded-full mb-3 shadow-inner">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <h3 className="font-black text-slate-900 dark:text-white text-lg truncate px-2" title={user.name}>
                        {user.name}
                      </h3>
                      {user.isCurrentUser && (
                        <span className="text-[10px] font-black uppercase text-[var(--color-brand-blue)] tracking-wider block mt-1">
                          You
                        </span>
                      )}
                    </div>
                    
                    <div className="bg-white/50 dark:bg-slate-950/50 backdrop-blur-md rounded-xl py-3 px-2 mt-4 flex items-center justify-center gap-2">
                      <Coins className="w-5 h-5 text-amber-500" />
                      <span className="font-black text-xl tabular-nums">{user.coins.toLocaleString()}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* ── Remaining List (4+) ───────────────────────────────────────── */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="grid grid-cols-12 gap-4 px-8 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-xs font-bold uppercase tracking-widest text-slate-400">
              <div className="col-span-2 md:col-span-1 text-center">Rank</div>
              <div className="col-span-6 md:col-span-8">Member</div>
              <div className="col-span-4 md:col-span-3 text-right">Coins Earned</div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <AnimatePresence>
                {(searchQuery ? data : restList).map((user, i) => (
                  <motion.div
                    key={user.userId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`grid grid-cols-12 gap-4 px-8 py-5 items-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      user.isCurrentUser ? "bg-blue-50/50 dark:bg-blue-900/10" : ""
                    }`}
                  >
                    <div className="col-span-2 md:col-span-1 text-center">
                      <span className="font-black text-slate-400">#{user.rank}</span>
                    </div>
                    
                    <div className="col-span-6 md:col-span-8 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 shrink-0">
                         {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <h4 className="font-bold text-slate-900 dark:text-white truncate">{user.name}</h4>
                        {user.isCurrentUser && (
                          <span className="text-[10px] font-black uppercase text-[var(--color-brand-blue)] tracking-wider">
                            You
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="col-span-4 md:col-span-3 flex justify-end items-center gap-2">
                       <span className="font-black text-lg tabular-nums">{user.coins.toLocaleString()}</span>
                       <Coins className="w-4 h-4 text-amber-500" />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </>
      )}

      {/* ── Current User Sticky Bar ─────────────────────────────────────── */}
      {currentUser && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 sm:ml-64 pointer-events-none"
        >
          <div className="max-w-4xl mx-auto bg-slate-900 dark:bg-slate-800 text-white rounded-2xl shadow-2xl p-4 md:px-8 border border-slate-700 flex items-center justify-between pointer-events-auto filter drop-shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center font-black">
                {currentUser.rank > 0 ? `#${currentUser.rank}` : "-"}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">Your Standing</p>
                <p className="font-bold text-lg">{currentUser.name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="text-right">
                 <p className="text-sm font-medium text-slate-400">Total Coins</p>
                 <p className="font-black text-xl flex flex-row items-center justify-end gap-1"><Coins className="w-5 h-5 text-amber-400"/> {currentUser.coins.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
