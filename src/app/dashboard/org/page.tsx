import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { Building2, Users, Heart, MapPin, ExternalLink, ArrowRight, Bell, History } from "lucide-react";
import Image from "next/image";
import ImpactDashboardClient from "@/components/analytics/ImpactDashboardClient";

export default async function OrgDashboard() {
  const session = await getServerSession(authOptions);

  // Strict role check
  if (!session?.user || session.user.role !== "organization") {
    redirect("/login");
  }

  const user = session.user;

  return (
    <div className="space-y-10">
      {/* Welcome Header */}
      <div className="relative bg-slate-900 rounded-[2.5rem] p-10 overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-50"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-black text-white mb-2">Welcome Back, {user.name}!</h1>
            <p className="text-slate-400 font-medium text-lg">Your organization is currently making a massive impact in your community.</p>
          </div>
          <div className="flex gap-4">
            <button className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-bold hover:scale-105 transition-all shadow-xl shadow-white/10">
              View Profile
            </button>
            <button className="px-6 py-3 bg-blue-500 text-white rounded-2xl font-bold hover:scale-105 transition-all shadow-xl shadow-blue-500/20">
              Verify Needs
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Families Supported", value: "128", icon: <Users className="w-6 h-6" />, color: "text-blue-500", bg: "bg-blue-50" },
          { label: "Pending Donations", value: "12", icon: <Heart className="w-6 h-6" />, color: "text-pink-500", bg: "bg-pink-50" },
          { label: "Community SOS", value: "05", icon: <Bell className="w-6 h-6" />, color: "text-amber-500", bg: "bg-amber-50" },
          { label: "Partners Active", value: "34", icon: <Building2 className="w-6 h-6" />, color: "text-emerald-500", bg: "bg-emerald-50" },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-6`}>
              {stat.icon}
            </div>
            <h3 className="text-4xl font-black text-slate-900 dark:text-white mb-2">{stat.value}</h3>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Donor Feed */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm p-10">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Recent Donor Activity</h2>
            <button className="text-blue-500 font-bold text-sm flex items-center gap-1 hover:underline">
              View History <History className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map((_, idx) => (
              <div key={idx} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative text-slate-400 font-bold flex items-center justify-center">
                    U
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Donor #{idx + 1342}</h4>
                    <p className="text-sm text-slate-500">Donated Fresh Food & Winter Clothes</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-emerald-500 font-black text-sm uppercase tracking-tighter">Verified</span>
                  <p className="text-xs text-slate-400">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Widgets */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-[var(--color-brand-pink)] to-[var(--color-brand-pink-dark)] rounded-[2.5rem] p-8 text-white shadow-xl shadow-pink-500/20">
            <h3 className="text-2xl font-black mb-4">Request Surplus Food</h3>
            <p className="text-white/80 font-medium mb-8 leading-relaxed">Broadcast your immediate needs to local restaurants or surplus donors in real-time.</p>
            <button className="w-full py-4 bg-white text-[var(--color-brand-pink)] rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all">
              Broadcast SOS
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
            <h3 className="text-xl font-black mb-4">Organization Hub</h3>
            <div className="space-y-4">
              <button className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
                <span className="font-bold">Manage Volunteers</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
                <span className="font-bold">Submit Impact Report</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Impact Dashboard Section */}
      <div className="pt-10 mt-10 border-t border-slate-200 dark:border-slate-800">
        <ImpactDashboardClient role="organization" />
      </div>
    </div>
  );
}