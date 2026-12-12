import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { loginUser, registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        await loginUser({ email, password });
        showToast("Welcome back to VELORA.");
      } else {
        await registerUser({ full_name: fullName, email, password, phone });
        showToast("Your VELORA account has been created.");
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      showToast(err.message || "Authentication failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCustomer = () => {
    setMode("login");
    setEmail("claire@velora.com");
    setPassword("Velora@123");
  };

  return (
    <div className="min-h-[82vh] bg-velora-stone/60 py-14 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-neutral-200 p-8 sm:p-10 shadow-sm animate-fade-up">
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-velora-accent font-semibold">
            VELORA Client Access
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-neutral-950 mt-1">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-neutral-200 mb-7">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`py-3 text-xs uppercase tracking-[0.2em] font-medium transition-colors border-b-2 ${
              mode === "login"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent text-neutral-400 hover:text-neutral-700"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`py-3 text-xs uppercase tracking-[0.2em] font-medium transition-colors border-b-2 ${
              mode === "register"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent text-neutral-400 hover:text-neutral-700"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-600 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Claire Laurent"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-600 mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (212) 555-0194"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-600 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-600 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full bg-neutral-950 text-white py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Customer Helper */}
        <div className="mt-7 pt-6 border-t border-neutral-200 bg-velora-stone/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-neutral-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-velora-accent" /> Demo Client Account
              </p>
              <p className="text-xs text-neutral-500 mt-0.5">claire@velora.com / Velora@123</p>
            </div>
            <button
              type="button"
              onClick={fillDemoCustomer}
              className="text-[11px] uppercase tracking-[0.14em] border border-neutral-950 px-3 py-1.5 hover:bg-neutral-950 hover:text-white transition-colors"
            >
              Fill
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/admin/login"
            className="text-xs text-neutral-500 hover:text-neutral-950 underline underline-offset-4"
          >
            Are you a store administrator? Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}
