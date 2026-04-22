"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getActiveOrganizations } from "@/actions/organizations";
import { submitDonation } from "@/actions/donate";
import { MapPin, Users, Send, Loader2, AlertCircle, Building2 } from "lucide-react";

export default function SelectReceiverPage() {
  const router = useRouter();
  const [donationData, setDonationData] = useState<any>(null);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null); // holds the ID of the org we are submitting to

  useEffect(() => {
    // 1. Check if we have pending donation data
    const storedData = sessionStorage.getItem("pendingDonation");
    if (!storedData) {
      alert("Please fill donation details first.");
      router.push("/dashboard/user/food/donate");
      return;
    }

    try {
      setDonationData(JSON.parse(storedData));
    } catch (e) {
      router.push("/dashboard/user/food/donate");
      return;
    }

    // 2. Fetch Organizations
    getActiveOrganizations()
      .then((res) => {
        if (res.success && res.data) {
          // Sort by our pseudo-distance
          const sorted = res.data.sort((a: any, b: any) => a.distance - b.distance);
          setOrganizations(sorted);
        }
      })
      .catch((err) => console.error("Error fetching orgs:", err))
      .finally(() => setLoading(false));
      
  }, [router]);

  async function handleSelect(orgId: string) {
    if (!donationData) return;
    setSubmitting(orgId);

    // Convert standard JSON data back to FormData to reuse the submitDonation action
    const formData = new FormData();
    Object.keys(donationData).forEach((key) => {
      formData.append(key, donationData[key]);
    });
    
    // Assign the selected receiver!
    formData.append("assignedPartnerId", orgId);
    
    // Optional status update could happen here, or let default "pending" happen.
    // formData.append("status", "matched");

    const res = await submitDonation(formData);
    
    if (res.success) {
      sessionStorage.removeItem("pendingDonation");
      alert(res.message || "Donation confirmed! Thank you.");
      router.push("/dashboard/user/impact"); // Or wherever makes sense
    } else {
      alert("Error: " + res.error);
      setSubmitting(null);
    }
  }

  if (loading || !donationData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <Loader2 className="w-12 h-12 text-[var(--color-brand-pink)] animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Recipients...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Select a Receiver</h1>
          <p className="text-slate-500 font-medium mt-1">
            Step 2: Choose a verified NGO or Orphanage to assign your donation to.
          </p>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Your Donation</p>
          <p className="font-bold text-sm text-[var(--color-brand-pink)]">
            {donationData.quantity} • Serves {donationData.peopleServed}
          </p>
        </div>
      </div>

      {organizations.length === 0 ? (
        <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center">
          <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">No Organizations Found</h3>
          <p className="text-slate-500">We couldn't find any approved NGOs right now. Try again later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {organizations.map((org) => (
            <div 
              key={org._id} 
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-[var(--color-brand-blue)] flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg">
                  {org.distance} km away
                </span>
              </div>
              
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">{org.name}</h3>
              
              <div className="space-y-2 mb-6 flex-1">
                <p className="text-sm font-medium text-slate-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" /> {org.address}
                </p>
                <p className="text-sm font-medium text-slate-500 flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" /> {org.type} • Capacity: {org.capacity || "N/A"}
                </p>
              </div>

              <button
                onClick={() => handleSelect(org._id)}
                disabled={submitting !== null}
                className="w-full py-3.5 bg-slate-900 dark:bg-slate-100 hover:bg-[var(--color-brand-blue)] dark:hover:bg-[var(--color-brand-blue)] text-white dark:text-slate-900 dark:hover:text-white rounded-xl font-bold transition-all shadow-md flex justify-center items-center gap-2"
              >
                {submitting === org._id ? (
                  <>Assigning <Loader2 className="w-4 h-4 animate-spin ml-2" /></>
                ) : (
                  <>Select Receiver <Send className="w-4 h-4 ml-1" /></>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
