"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Building2, Mail, Lock, Phone, MapPin, 
  Users, Fingerprint, FileUp, Loader2, 
  ArrowLeft, ArrowRight, CheckCircle2 
} from "lucide-react";
import { registerOrganization } from "@/actions/registration";

export default function OrgRegister() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    type: "NGO",
    email: "",
    password: "",
    confirmPassword: "",
    address: "",
    contact: "",
    capacity: "",
    govId: "",
    documentUrl: "",
    lat: 28.6139, // Default New Delhi for demo
    lng: 77.2090,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        setFormData({ ...formData, documentUrl: result.url });
      } else {
        alert("Upload failed: " + result.error);
      }
    } catch (err) {
      alert("Error uploading file");
    } finally {
      setUploading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    if (!formData.documentUrl) {
      alert("Please upload Government ID Proof");
      return;
    }

    setLoading(true);
    const res = await registerOrganization(formData);
    setLoading(false);

    if (res.success) {
      setStep(4); // Success step
    } else {
      alert(res.error || "Registration failed");
    }
  };

  const steps = [
    { id: 1, title: "Basic Info", icon: <Building2 className="w-5 h-5" /> },
    { id: 2, title: "Location & Capacity", icon: <MapPin className="w-5 h-5" /> },
    { id: 3, title: "Verification", icon: <Fingerprint className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center py-12 px-6">
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className="flex flex-col items-center mb-12">
          <Link href="/register">
            <div className="inline-flex items-center gap-2 mb-8 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer group font-bold">
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back</span>
            </div>
          </Link>
          <div className="w-16 h-16 bg-[var(--color-brand-pink)] rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-pink-500/20">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Organization Registration</h1>
          <p className="text-slate-500 font-medium">Join ShareLoop to empower your community.</p>
        </div>

        {step < 4 && (
          <>
            {/* Progress Bar */}
            <div className="flex items-center justify-between mb-12 px-4 relative">
              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0 hidden sm:block"></div>
              {steps.map((s) => (
                <div key={s.id} className="relative z-10 flex flex-col items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg border-2 ${step >= s.id ? 'bg-[var(--color-brand-pink)] border-[var(--color-brand-pink)] text-white' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'}`}>
                    {step > s.id ? <CheckCircle2 className="w-6 h-6" /> : s.icon}
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-widest hidden sm:block ${step >= s.id ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{s.title}</span>
                </div>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleRegister} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 sm:p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>

              {step === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Organization Name</label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                        placeholder="Save the Children"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Organization Type</label>
                      <select
                        name="type"
                        required
                        value={formData.type}
                        onChange={handleChange}
                        className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                      >
                        <option value="NGO">NGO</option>
                        <option value="Orphanage">Orphanage</option>
                        <option value="Old Age Home">Old Age Home</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Gmail Address</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                      placeholder="org@gmail.com"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Password</label>
                      <input
                        type="password"
                        name="password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Confirm Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Full Address</label>
                    <textarea
                      name="address"
                      required
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-medium min-h-[100px]"
                      placeholder="Full geographical address"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Contact Number</label>
                      <input
                        type="tel"
                        name="contact"
                        required
                        value={formData.contact}
                        onChange={handleChange}
                        className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                        placeholder="+91 12345 67890"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Capacity</label>
                      <input
                        type="number"
                        name="capacity"
                        required
                        value={formData.capacity}
                        onChange={handleChange}
                        className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                        placeholder="Number of people supported"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Govt ID Number (80G/Registration No.)</label>
                    <input
                      type="text"
                      name="govId"
                      required
                      value={formData.govId}
                      onChange={handleChange}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-[var(--color-brand-pink)] outline-none transition-all font-bold"
                      placeholder="ABC-123456789"
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1 block">Upload ID Proof (PDF/JPG)</label>
                    <div className={`relative border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center transition-all ${formData.documentUrl ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900' : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800'}`}>
                      {uploading ? (
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="w-10 h-10 animate-spin text-[var(--color-brand-pink)]" />
                          <p className="text-slate-500 font-bold text-sm">Uploading document...</p>
                        </div>
                      ) : formData.documentUrl ? (
                        <div className="flex flex-col items-center gap-3 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-12 h-12" />
                          <p className="font-bold">ID Document Uploaded Successfully!</p>
                          <button type="button" onClick={() => setFormData({...formData, documentUrl: ""})} className="text-xs underline text-slate-500">Change file</button>
                        </div>
                      ) : (
                        <>
                          <FileUp className="w-12 h-12 text-slate-300 mb-4" />
                          <p className="text-slate-500 font-bold mb-2">Drag and drop or click to upload</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-widest">Max file size: 5MB</p>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center mt-12 pt-8 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={step === 1 || loading}
                  className={`px-8 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 shadow-xl transition-all"
                  >
                    Next Step <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading || !formData.documentUrl}
                    className="px-10 py-4 bg-[var(--color-brand-pink)] hover:bg-[var(--color-brand-pink-dark)] text-white rounded-2xl font-black text-lg tracking-wide shadow-xl shadow-pink-500/20 active:scale-[0.98] transition-all flex justify-center items-center gap-3 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Submit for Approval"}
                  </button>
                )}
              </div>
            </form>
          </>
        )}

        {step === 4 && (
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-12 shadow-2xl text-center space-y-8 animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto shadow-xl">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white">Registration Received!</h2>
              <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-md mx-auto">
                Thank you for joining ShareLoop. Your application has been sent for verification. We will notify you via email once your account is <span className="text-emerald-600 font-bold uppercase tracking-widest text-sm">Approved</span>.
              </p>
            </div>
            <div className="pt-8">
              <Link href="/login" className="px-12 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all inline-block">
                Back to Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
