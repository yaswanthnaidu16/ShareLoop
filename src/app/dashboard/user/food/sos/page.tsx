"use client";

import { submitDonation } from "@/actions/donate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Send } from "lucide-react";

export default function SOSFoodPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAction(formData: FormData) {
    setLoading(true);
    formData.append("type", "food_sos");
    // Default immediate SOS pickup time
    formData.append("pickupTime", new Date().toISOString()); 
    const res = await submitDonation(formData);
    setLoading(false);

    if (res.success) {
      alert("SOS Broadcast Sent! Nearby NGOs have been alerted.");
      router.push("/dashboard");
    } else {
      alert("Error: " + res.error);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-red-50 dark:bg-red-950/20 border-2 border-red-500 rounded-3xl p-8 shadow-2xl shadow-red-500/20">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-red-200 dark:border-red-900/50">
          <div className="p-3 bg-red-600 text-white rounded-xl shadow-lg animate-pulse">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-red-600 dark:text-red-500">SOS Surplus Food</h1>
            <p className="text-red-800/70 dark:text-red-200/50 mt-1 font-medium">Broadcast leftover food to nearby orphanages and NGOs for immediate pickup.</p>
          </div>
        </div>

        <form action={handleAction} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-red-900 dark:text-red-100 mb-2">Food Quantity</label>
              <input type="text" name="quantity" required placeholder="e.g. 50 Plates of Buffet" className="w-full px-4 py-3 rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-sm font-bold text-red-900 dark:text-red-100 mb-2">People it can serve</label>
              <input type="number" name="peopleServed" required min="1" className="w-full px-4 py-3 rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-red-900 dark:text-red-100 mb-2">Urgent Pickup Location</label>
            <input type="text" name="pickupLocation" required placeholder="Full address or landmark" className="w-full px-4 py-3 rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-red-500" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-lg bg-red-600 hover:bg-red-700 text-white rounded-xl font-black shadow-lg shadow-red-600/40 flex justify-center items-center gap-2 transition-all"
          >
            {loading ? "Broadcasting SOS..." : <><Send className="w-5 h-5" /> BROADCAST NOW</>}
          </button>
        </form>
      </div>
    </div>
  );
}
