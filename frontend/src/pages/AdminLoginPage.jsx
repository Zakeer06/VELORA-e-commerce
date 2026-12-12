import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { loginAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await loginAdmin({ email, password });
      showToast("Administrator session authenticated.");
      navigate("/admin", { replace: true });
    } catch (err) {
      showToast(err.message || "Invalid admin credentials.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail("admin@velora.com");
    setPassword("Admin@123");
  };

  return (
    <div className="min-h-[82vh] bg-neutral-950 text-white py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 p-8 sm:p-10 shadow-2xl animate-fade-up">
        <div className="text-center mb-8">
          <div className="w-11 h-11 mx-auto mb-4 bg-velora-accent/20 border border-velora-accent/40 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-amber-200" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-amber-200 font-semibold">
            VELORA Operations
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-white mt-1">
            Administrator Portal
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@velora.com"
              className="w-full bg-neutral-950 border border-neutral-700 text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-200"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full bg-neutral-950 border border-neutral-700 text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-200"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full bg-white text-neutral-950 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-velora-sand transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting ? "Verifying..." : "Enter Console"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-7 pt-6 border-t border-neutral-800 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-400">Demo Admin Credentials</p>
            <p className="text-xs text-neutral-300 mt-0.5">admin@velora.com / Admin@123</p>
          </div>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="text-[11px] uppercase tracking-[0.14em] border border-neutral-600 px-3 py-1.5 hover:border-white transition-colors"
          >
            Fill
          </button>
        </div>
      </div>
    </div>
  );
}
