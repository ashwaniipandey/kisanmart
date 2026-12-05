"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";
import TopographicBackground from "@/components/layout/TopographicBackground";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();
      if (!res.ok) {
        const message = json.error || "Invalid admin credentials";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Admin session verified.");
      router.push(json.redirect || "/admin");
      router.refresh();
    } catch {
      const message = "Network error during admin authentication.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#FBF9F4] px-4 text-[#1C271E]">
      <TopographicBackground />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#E8E2D5] bg-white p-7 shadow-[0_12px_30px_-4px_rgba(45,55,45,0.08)]">
        <div className="flex items-center gap-3 border-b border-[#ECE7DC] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1EC] text-[#4D7055]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-editorial text-lg font-bold text-[#1C271E]">
              KisanMart Admin Console
            </h1>
            <p className="text-xs text-[#7D887E]">
              Restricted operational access only
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-[#B85343]/30 bg-[#FDF3F1] px-3.5 py-2.5 text-xs font-medium text-[#B85343]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]"
            >
              <Mail className="h-3.5 w-3.5 text-[#4D7055]" />
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              placeholder="admin@kisanmart.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]"
            >
              <Lock className="h-3.5 w-3.5 text-[#4D7055]" />
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4D7055] py-3 text-sm font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Authenticate"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
