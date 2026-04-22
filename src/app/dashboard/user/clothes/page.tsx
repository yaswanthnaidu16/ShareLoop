"use client";

import { submitDonation } from "@/actions/donate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shirt, Send } from "lucide-react";

export default function DonateClothesPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAction(formData: FormData) {
    setLoading(true);
    formData.append("type", "clothes");
    // Generate an estimated number of people helped (1 person per 5 items)
    const quantity = parseInt(formData.get("quantity") as string) || 5;
    formData.append("peopleServed", Math.ceil(quantity / 5).toString());
    
    // Pickup time defaulted if not provided
    if (!formData.get("pickupTime")) {
      formData.append("pickupTime", new Date().toISOString());
    }

    const res = await submitDonation(formData);
    setLoading(false);

    if (res.success) {
      alert(res.message);
      router.push("/dashboard");
    } else {
      alert("Error: " + res.error);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="p-3 bg-blue-100 text-[var(--color-brand-blue)] rounded-xl">
            <Shirt className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Donate Clothes</h1>
            <p className="text-slate-500">Provide warmth and dignity. Schedule a pickup for your unused clothes.</p>
          </div>
        </div>

        <form action={handleAction} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Category</label>
              <select name="category" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2">
                <option value="Winter clothes">Winter clothes</option>
                <option value="Casual clothes">Casual clothes</option>
                <option value="Children's clothes">Children's clothes</option>
                <option value="Blankets">Blankets</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Quantity (Approx items)</label>
              <input type="number" name="quantity" required min="1" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
            </div>
          </div>
          <div>
              <label className="block text-sm font-semibold mb-2">Preferred Pickup Time</label>
              <input type="datetime-local" name="pickupTime" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Pickup Location</label>
            <input type="text" name="pickupLocation" required placeholder="Full address" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-white rounded-xl font-bold shadow-lg flex justify-center items-center gap-2 transition-all bg-[var(--color-brand-blue)] shadow-[var(--color-brand-blue)]/30 hover:bg-[var(--color-brand-blue-dark)]"
          >
            {loading ? "Processing..." : <><Send className="w-5 h-5" /> Schedule Pickup</>}
          </button>
        </form>
      </div>
    </div>
  );
}
