"use client";

import { submitDonation } from "@/actions/donate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarRange, Send } from "lucide-react";

export default function DonateFoodPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAction(formData: FormData) {
    setLoading(true);
    
    // Extract values to store temporarily
    const data = {
      type: "food_prebook",
      quantity: formData.get("quantity") as string,
      peopleServed: formData.get("peopleServed") as string,
      pickupTime: formData.get("pickupTime") as string,
      pickupLocation: formData.get("pickupLocation") as string,
    };

    // Store in sessionStorage
    sessionStorage.setItem("pendingDonation", JSON.stringify(data));

    // Redirect to select-receiver
    router.push("/dashboard/user/select-receiver");
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="p-3 bg-red-100 text-red-600 rounded-xl">
            <CalendarRange className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Pre-Book Food Donation</h1>
            <p className="text-slate-500">Step 1: Enter your donation details.</p>
          </div>
        </div>

        <form action={handleAction} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Quantity (e.g. 5kg Rice)</label>
              <input type="text" name="quantity" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 disabled:opacity-50" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">People it can serve</label>
              <input type="number" name="peopleServed" required min="1" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Pickup Date & Time</label>
              <input type="datetime-local" name="pickupTime" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Pickup Location</label>
              <input type="text" name="pickupLocation" required placeholder="Full Address" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-500/30 flex justify-center items-center gap-2 transition-all"
          >
            {loading ? "Processing..." : <>Next <Send className="w-5 h-5 ml-2" /></>}
          </button>
        </form>
      </div>
    </div>
  );
}
