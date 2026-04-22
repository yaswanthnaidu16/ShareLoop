"use client";

import { submitDonation } from "@/actions/donate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Send } from "lucide-react";

export default function DonateBooksPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAction(formData: FormData) {
    setLoading(true);
    formData.append("type", "books");
    
    // Books quantity (e.g. 10 books equals 2 people served in education)
    const quantity = parseInt(formData.get("quantity") as string) || 10;
    formData.append("peopleServed", Math.ceil(quantity / 5).toString());
    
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
          <div className="p-3 bg-yellow-100 text-[#FFC107] rounded-xl">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Donate Books</h1>
            <p className="text-slate-500">Provide education. Share school textbooks, story books, or notes.</p>
          </div>
        </div>

        <form action={handleAction} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Category</label>
              <select name="category" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2">
                <option value="School textbooks">School textbooks</option>
                <option value="Competitive exam books">Competitive exam books</option>
                <option value="Story books">Story books</option>
                <option value="Educational material">Educational material</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Total number of books</label>
              <input type="number" name="quantity" min="1" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
            </div>
          </div>
          <div>
              <label className="block text-sm font-semibold mb-2">Pickup Date & Time</label>
              <input type="datetime-local" name="pickupTime" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Pickup Location (or School drop-off center)</label>
            <input type="text" name="pickupLocation" required placeholder="Full Address" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2" />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-yellow-950 rounded-xl font-bold shadow-lg flex justify-center items-center gap-2 transition-all bg-[#FFC107] hover:bg-yellow-500 shadow-yellow-500/30"
          >
            {loading ? "Processing..." : <><Send className="w-5 h-5" /> Schedule Collection</>}
          </button>
        </form>
      </div>
    </div>
  );
}
