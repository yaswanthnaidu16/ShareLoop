"use client";

import Link from "next/link";
import Image from "next/image";
import { User, Building2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const roles = [
    {
      id: "user",
      title: "General User",
      subtitle: "Donor / Volunteer",
      description: "Join as an individual to donate food, clothes, or books and help those in need.",
      icon: <User className="w-10 h-10" />,
      href: "/register/user",
      color: "from-[var(--color-brand-pink)] to-[var(--color-brand-pink-dark)]",
      shadow: "shadow-pink-500/20",
    },
    {
      id: "org",
      title: "Organization",
      subtitle: "NGO / Orphanage / Old Age Home",
      description: "Register your organization to receive donations and manage community support.",
      icon: <Building2 className="w-10 h-10" />,
      href: "/register/org",
      color: "from-[var(--color-brand-blue)] to-[var(--color-brand-navy)]",
      shadow: "shadow-blue-500/20",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-pink-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full text-center relative z-10"
      >
        <Link href="/" className="inline-block mb-12">
          <Image src="/logo.png" alt="ShareLoop" width={80} height={80} className="rounded-full shadow-xl" />
        </Link>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">
          Join the <span className="text-[var(--color-brand-pink)]">ShareLoop</span> Community
        </h1>
        <p className="text-slate-500 text-lg mb-12 max-w-2xl mx-auto font-medium">
          Whether you're looking to give back or manage a community haven, choose your role to get started.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {roles.map((role, idx) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, x: idx === 0 ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Link href={role.href} className="group block h-full">
                <div className={`h-full bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 border border-slate-200 dark:border-slate-800 shadow-xl ${role.shadow} hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden`}>
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
                  
                  <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${role.color} text-white flex items-center justify-center mb-8 shadow-lg transition-transform group-hover:scale-110 duration-500`}>
                    {role.icon}
                  </div>
                  
                  <div className="text-left mb-6">
                    <h3 className="text-2xl font-bold mb-1 text-slate-900 dark:text-white">{role.title}</h3>
                    <p className="text-sm font-bold text-[var(--color-brand-pink)] uppercase tracking-wider mb-4 opacity-80">{role.subtitle}</p>
                    <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold group-hover:gap-4 transition-all">
                    Get Started <ArrowRight className="w-5 h-5 text-[var(--color-brand-pink)]" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="mt-12 text-slate-500 font-medium">
          Already have an account? <Link href="/login" className="text-[var(--color-brand-pink)] font-bold hover:underline">Log in here</Link>
        </p>
      </motion.div>
    </div>
  );
}
