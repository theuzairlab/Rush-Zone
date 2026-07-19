"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, AlertCircle, Mail } from "lucide-react";
import { api, setAccessToken } from "@/lib/api/client";
import { toast } from "@/lib/notify";
import { setAdminAuthenticated } from "@/lib/auth/admin-session";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.login(email, password);
      if (res.user.role !== "superadmin" && res.user.role !== "support" && res.user.role !== "admin") {
        setError("Unauthorized. Admin role required.");
        toast.error("Unauthorized. Admin role required.");
        setLoading(false);
        return;
      }
      setAccessToken(res.accessToken);
      setAdminAuthenticated(true, res.accessToken);
      toast.success("Welcome back, admin");
      router.replace("/admin/overview");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Login failed";
      setError(message);
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[var(--bg)]">
      <div
        className="pointer-events-none absolute h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          top: "50%",
          left: "50%",
          background:
            "radial-gradient(circle, rgba(255,107,44,0.1) 0%, rgba(0,0,0,0) 70%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="card relative z-10 w-full max-w-[400px] border border-[rgba(255,107,44,0.3)] p-10 text-center shadow-2xl"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--spark-gradient)] shadow-lg shadow-[rgba(255,107,44,0.4)]">
          <ShieldCheck size={32} color="#FFF" />
        </div>

        <h1 className="mb-2 text-2xl font-black tracking-wide">RUSH ZONE</h1>
        <p className="mb-8 text-[13px] font-bold uppercase tracking-[2px] text-[var(--spark)]">
          Secure Admin Gateway
        </p>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-[rgba(255,69,0,0.3)] bg-[rgba(255,69,0,0.1)] p-3 text-left text-[13px] font-semibold text-[#FF4500]">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-3)]"
            />
            <input
              type="email"
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[rgba(0,0,0,0.5)] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition-colors focus:border-[var(--spark)]"
            />
          </div>
          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-3)]"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[rgba(0,0,0,0.5)] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition-colors focus:border-[var(--spark)]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[var(--spark-gradient)] py-3.5 text-sm font-extrabold uppercase tracking-wide text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Authenticating…" : "Authorize Access"}
          </button>
        </form>

        <p className="mt-6 text-[11px] text-[var(--text-3)]">
          Protected by Supabase Auth & Row Level Security. All access attempts are
          logged.
        </p>
      </motion.div>
    </div>
  );
}
