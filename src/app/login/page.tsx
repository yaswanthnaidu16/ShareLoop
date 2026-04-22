"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Mail, Lock, ArrowRight, ShieldCheck, Heart } from "lucide-react";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "organization">("user"); // New role state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        role, // Pass selected role
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        // Redirect to specific dashboard based on role
        router.push(role === "user" ? "/dashboard/user" : "/dashboard/org");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Left side visual */}
      <div className="hidden md:flex flex-col flex-1 bg-slate-900 text-white p-20 justify-center items-start relative border-r border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 via-transparent to-blue-500/20 opacity-50 z-0"></div>
        
        <div className="relative z-10 max-w-lg">
          <Link href="/">
            <div className="inline-flex items-center gap-3 mb-16 p-3 bg-white/5 rounded-3xl backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all cursor-pointer group">
              <Image src="/logo.png" alt="Logo" width={48} height={48} className="rounded-full shadow-2xl group-hover:scale-110 transition-transform" />
              <span className="font-black text-2xl tracking-tight">ShareLoop</span>
            </div>
          </Link>
          
          <h2 className="text-6xl font-black mb-8 leading-[1.1] tracking-tight">
            Welcome back to the <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-pink-600">Circle of Good</span>.
          </h2>
          
          <p className="text-xl text-slate-400 leading-relaxed font-medium mb-12">
            Log in to continue your impact. Whether you're donating or managing community support, every action counts.
          </p>

          <div className="grid grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Heart className="w-8 h-8 text-pink-500 mb-4" />
              <h4 className="font-bold text-lg mb-1">Impact First</h4>
              <p className="text-sm text-slate-500">Helping those in need has never been easier.</p>
            </div>
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <ShieldCheck className="w-8 h-8 text-blue-400 mb-4" />
              <h4 className="font-bold text-lg mb-1">Secure & Trust</h4>
              <p className="text-sm text-slate-500">Dual-role registration ensuring safe donations.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 sm:p-20 relative bg-white dark:bg-slate-900">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none"></div>
        
        <div className="w-full max-w-md relative z-10">
          <div className="md:hidden flex justify-center mb-12">
            <Link href="/">
              <Image src="/logo.png" alt="Logo" width={64} height={64} className="rounded-full shadow-2xl" />
            </Link>
          </div>

          <div className="mb-12">
            <h3 className="text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">
              {role === "user" ? "User Sign In" : "Organization Sign In"}
            </h3>
            <p className="text-slate-500 font-medium">Enter your credentials to manage your {role === "user" ? "donations" : "community support"}.</p>
          </div>

          {/* Role Selection Toggle */}
          <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-8 space-x-1">
            <button
              onClick={() => setRole("user")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${role === "user" ? "bg-white dark:bg-slate-900 text-[var(--color-brand-pink)] shadow-md" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Heart className={`w-4 h-4 ${role === "user" ? "fill-[var(--color-brand-pink)]" : ""}`} /> Donor
            </button>
            <button
              onClick={() => setRole("organization")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${role === "organization" ? "bg-white dark:bg-slate-900 text-blue-500 shadow-md" : "text-slate-500 hover:text-slate-700"}`}
            >
              <ShieldCheck className={`w-4 h-4 ${role === "organization" ? "fill-blue-500" : ""}`} /> Organization
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-600 dark:text-rose-400 text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}


            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Gmail Address</label>
              <div className="relative group">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                  placeholder="name@gmail.com"
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest">Password</label>
                <Link href="#" className="text-xs font-bold text-[var(--color-brand-pink)] hover:underline">Forgot password?</Link>
              </div>
              <div className="relative group">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                  placeholder="••••••••"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full py-4 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-2xl font-black text-lg tracking-wide shadow-2xl active:scale-[0.98] transition-all flex justify-center items-center gap-3 mt-10"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Sign In <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-slate-500 font-medium mb-4">New to ShareLoop?</p>
            <Link href="/register" className="inline-flex items-center gap-2 px-8 py-3 bg-[var(--color-brand-pink)] text-white font-black rounded-2xl shadow-xl shadow-pink-500/20 hover:scale-105 active:scale-95 transition-all">
              Create an Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        
        <p className="absolute bottom-8 text-slate-400 text-sm font-medium tracking-wide">
          &copy; 2026 ShareLoop Impact platform. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-950"><Loader2 className="w-12 h-12 animate-spin text-[var(--color-brand-pink)]" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
