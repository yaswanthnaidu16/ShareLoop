"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, Phone, UserCircle, MapPin, Loader2, ArrowLeft, Activity } from "lucide-react";
import { registerUser } from "@/actions/registration";

export default function UserRegister() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    age: "",
    address: "",
    pincode: "",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    if (parseInt(formData.age) < 18) {
      alert("You must be at least 18 years old to register.");
      return;
    }

    setLoading(true);
    const res = await registerUser(formData);
    setLoading(false);

    if (res.success) {
      alert("Registration successful! You can now log in.");
      router.push("/login?type=user");
    } else {
      alert(res.error || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row">
      {/* Left side visual */}
      <div className="hidden md:flex flex-col flex-1 bg-gradient-to-br from-[var(--color-brand-pink)] to-[var(--color-brand-pink-dark)] text-white p-16 justify-center">
        <div className="max-w-md">
          <Link href="/register">
            <div className="inline-flex items-center gap-2 mb-12 text-white/80 hover:text-white transition-colors cursor-pointer group">
              <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
              <span className="font-bold">Back to Role Selection</span>
            </div>
          </Link>
          <div className="w-24 h-24 bg-white/10 rounded-3xl backdrop-blur-md flex items-center justify-center mb-8 shadow-2xl">
            <UserCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-black mb-6 leading-tight">Join as a Donor</h1>
          <p className="text-xl opacity-90 leading-relaxed font-medium">
            Start your journey of giving. Donate surplus food, clothes, or books and make a real impact in someone's life today.
          </p>
          
          <div className="mt-12 space-y-6">
            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">1</div>
              <p className="font-semibold">Quick & Secure registration</p>
            </div>
            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">2</div>
              <p className="font-semibold">Discover nearby organizations</p>
            </div>
            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">3</div>
              <p className="font-semibold">Earn ShareLoop Coins for every donation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side form */}
      <div className="flex-1 p-8 sm:p-16 flex flex-col justify-center items-center">
        <div className="w-full max-w-lg">
          <div className="md:hidden flex flex-col items-center mb-10">
            <Link href="/">
              <Image src="/logo.png" alt="Logo" width={64} height={64} className="rounded-full shadow-lg mb-4 hover:scale-110 transition-transform" />
            </Link>
          </div>

          <h3 className="text-3xl font-black mb-2 text-slate-900 dark:text-white tracking-tight">Create Your Profile</h3>
          <p className="text-slate-500 mb-10 font-medium">Please fill in your details to get started.</p>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Full Name</label>
                <div className="relative group">
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                    placeholder="John Doe"
                  />
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Gmail Address</label>
                <div className="relative group">
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                    placeholder="john@gmail.com"
                  />
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Phone Number</label>
                <div className="relative group">
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                    placeholder="+91 1234567890"
                  />
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Age</label>
                <div className="relative group">
                  <input
                    type="number"
                    name="age"
                    required
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                    placeholder="18+"
                  />
                  <Activity className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Password</label>
                <div className="relative group">
                  <input
                    type="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Confirm Password</label>
                <div className="relative group">
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Full Address</label>
              <div className="relative group">
                <textarea
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full pl-11 pr-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-medium min-h-[100px]"
                  placeholder="Your full residential address"
                />
                <MapPin className="absolute left-4 top-6 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Pincode</label>
              <div className="relative group">
                <input
                  type="text"
                  name="pincode"
                  required
                  value={formData.pincode}
                  onChange={handleChange}
                  className="w-full pl-11 pr-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all placeholder:text-slate-400 font-bold"
                  placeholder="123456"
                />
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[var(--color-brand-pink)] transition-colors" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[var(--color-brand-pink)] hover:bg-[var(--color-brand-pink-dark)] text-white rounded-2xl font-black text-lg tracking-wide shadow-xl shadow-pink-500/20 active:scale-[0.98] transition-all flex justify-center items-center gap-3"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Complete Registration"}
            </button>

            <p className="text-center text-slate-500 font-medium">
              Already have an account? <Link href="/login?type=user" className="text-[var(--color-brand-pink)] font-bold hover:underline">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

