"use client";

import { Input } from "../ui/input";
import { useEffect, useRef, useState } from "react";
import { emailRegex, hasCapital, hasSymbol } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { authClient } from "@/lib/auth/client";
import { toast } from "sonner";
import { redirect } from "next/navigation";
import Link from "next/link";

type Mode = "signin" | "signup";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const EyeOpen = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
    <path d="M7.5 11C4.80285 11 2.52952 9.62184 1.09622 7.50001C2.52952 5.37816 4.80285 4 7.5 4C10.1971 4 12.4705 5.37816 13.9038 7.50001C12.4705 9.62183 10.1971 11 7.5 11ZM7.5 3C4.30786 3 1.65639 4.70638 0.0760002 7.23501C-0.0253338 7.39715 -0.0253334 7.60288 0.0760014 7.76501C1.65639 10.2936 4.30786 12 7.5 12C10.6921 12 13.3436 10.2936 14.924 7.76501C15.0253 7.60288 15.0253 7.39715 14.924 7.23501C13.3436 4.70638 10.6921 3 7.5 3ZM7.5 9.5C8.60457 9.5 9.5 8.60457 9.5 7.5C9.5 6.39543 8.60457 5.5 7.5 5.5C6.39543 5.5 5.5 6.39543 5.5 7.5C5.5 8.60457 6.39543 9.5 7.5 9.5Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
  </svg>
);

const EyeClosed = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
    <path d="M14.7649 6.07596C14.9991 6.22231 15.0703 6.53079 14.9239 6.76495C14.4849 7.46743 13.9632 8.10645 13.3702 8.66305L14.5712 9.86406C14.7664 10.0593 14.7664 10.3759 14.5712 10.5712C14.3759 10.7664 14.0593 10.7664 13.8641 10.5712L12.6011 9.30817C11.805 9.90283 10.9089 10.3621 9.93375 10.651L10.383 12.3277C10.4544 12.5944 10.2961 12.8685 10.0294 12.94C9.76267 13.0115 9.4885 12.8532 9.41704 12.5865L8.95917 10.8775C8.48743 10.958 8.00036 10.9999 7.50001 10.9999C6.99965 10.9999 6.51257 10.958 6.04082 10.8775L5.58299 12.5864C5.51153 12.8532 5.23737 13.0115 4.97064 12.94C4.7039 12.8686 4.5456 12.5944 4.61706 12.3277L5.06625 10.651C4.09111 10.3621 3.19503 9.90282 2.3989 9.30815L1.1359 10.5712C0.940638 10.7664 0.624058 10.7664 0.428798 10.5712C0.233537 10.3759 0.233537 10.0593 0.428798 9.86405L1.62982 8.66303C1.03682 8.10643 0.515113 7.46742 0.0760677 6.76495C-0.0702867 6.53079 0.000898544 6.22231 0.235065 6.07596C0.469231 5.9296 0.777703 6.00079 0.924058 6.23496C1.40354 7.00213 1.989 7.68057 2.66233 8.2427C2.67315 8.25096 2.6837 8.25972 2.69397 8.26898C4.00897 9.35527 5.65537 9.99991 7.50001 9.99991C10.3078 9.99991 12.6564 8.5063 14.076 6.23495C14.2223 6.00079 14.5308 5.9296 14.7649 6.07596Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
  </svg>
);

function CheckRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <motion.div
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
    >
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
        className={`mt-[1px] shrink-0 transition-colors duration-300 ${ok ? "text-violet-400" : "text-white/15"}`}>
        <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1" />
        <AnimatePresence>
          {ok && (
            <motion.path
              d="M3.5 6.5L5.5 8.5L9.5 4.5"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ pathLength: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
        </AnimatePresence>
      </svg>
      <span className={`text-xs transition-colors duration-300 ${ok ? "text-violet-400" : "text-white/30"}`}>
        {label}
      </span>
    </motion.div>
  );
}

export default function LoginComponent() {
  const [mode, setMode] = useState<Mode>("signin");
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checks, setChecks] = useState({ length: false, capital: false, symbol: false });

  const validEmail = !emailTouched || emailRegex.test(email);
  const validPassword = checks.length && checks.capital && checks.symbol;
  const canSubmit = emailRegex.test(email) && (mode === "signin" || validPassword) && !loading;

  function updatePassword(val: string) {
    setPassword(val);
    setChecks({
      length: val.length >= 8,
      capital: hasCapital(val),
      symbol: hasSymbol(val),
    });
  }

  useEffect(() => {
    authClient.getSession().then((data) => {
      if (data?.data) redirect("/app");
    });
  }, []);

  async function handleSignIn() {
    if (!canSubmit) return;
    setLoading(true);
    await authClient.signIn.email(
      { email, password, callbackURL: "/app" },
      {
        onRequest: () => { toast.info("Signing in…"); },
        onSuccess: (ctx) => {
          const token = ctx.response.headers.get("set-auth-token");
          if (token) localStorage.setItem("bearer_token", token);
          toast.success("Welcome back!");
        },
        onError: (ctx) => {
          toast.error(ctx.error.message);
          setLoading(false);
        },
      }
    );
  }

  async function handleSignUp() {
    if (!canSubmit || !validPassword) return;
    setLoading(true);
    await authClient.signUp.email(
      {
        email: email.trim(),
        password,
        name: name.trim() || email.split("@")[0],
        callbackURL: "/app",
      },
      {
        onRequest: () => { toast.info("Creating account…"); },
        onSuccess: (ctx) => {
          const token = ctx.response.headers.get("set-auth-token");
          if (token) localStorage.setItem("bearer_token", token);
          toast.success("Account created!");
        },
        onError: (ctx) => {
          toast.error(ctx.error.message);
          setLoading(false);
        },
      }
    );
  }

  async function handleForgotPassword() {
    if (!emailRegex.test(email)) {
      toast.error("Enter a valid email first.");
      return;
    }
    await authClient.forgetPassword({ email, redirectTo: "/reset-password" });
    toast.success("Reset email sent.");
  }

  return (
    <div
      className="min-h-screen flex flex-col text-white overflow-hidden"
      style={{ background: "oklch(0.18 0.005 285)" }}
    >
      {/* Background glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-40"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full opacity-30"
          style={{ background: "radial-gradient(circle, rgba(236,72,153,0.25) 0%, transparent 70%)" }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* Nav */}
      <nav className="relative z-10 px-8 py-6 flex items-center justify-between max-w-6xl mx-auto w-full">
        <Link
          href="/"
          className="text-sm font-medium text-white/35 hover:text-white transition-colors flex items-center gap-1.5"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M13 7H1M7 13L1 7l6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Mylo
        </Link>
      </nav>

      {/* Card */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-16">
        <motion.div
          className="w-full max-w-[390px]"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease }}
        >
          {/* Header */}
          <div className="mb-8 text-center">
            <motion.h1
              key={mode + "-title"}
              className="text-2xl font-semibold tracking-tight"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease }}
            >
              {mode === "signin" ? "Welcome back" : "Create your family"}
            </motion.h1>
            <motion.p
              key={mode + "-sub"}
              className="text-sm text-white/35 mt-1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: 0.05 }}
            >
              {mode === "signin"
                ? "Sign in to manage your family's chores"
                : "Get started free — no credit card needed"}
            </motion.p>
          </div>

          {/* Tab switcher — pure left-position animation, no layout prop */}
          <div className="relative flex rounded-xl border border-white/[0.07] bg-white/[0.04] p-1 mb-7">
            <motion.div
              className="absolute top-1 bottom-1 rounded-lg border border-white/[0.09]"
              style={{
                width: "calc(50% - 4px)",
                background: "linear-gradient(135deg, rgba(124,58,237,0.25) 0%, rgba(219,39,119,0.15) 100%)",
              }}
              initial={false}
              animate={{ left: mode === "signin" ? "4px" : "calc(50%)" }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            />
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`relative z-10 flex-1 text-sm py-2 rounded-lg transition-colors duration-200 ${
                mode === "signin" ? "text-white" : "text-white/35 hover:text-white/60"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`relative z-10 flex-1 text-sm py-2 rounded-lg transition-colors duration-200 ${
                mode === "signup" ? "text-white" : "text-white/35 hover:text-white/60"
              }`}
            >
              Create account
            </button>
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            {/* Name — signup only */}
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease }}
                >
                  <AuthField label="Name">
                    <AuthInput
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </AuthField>
                </motion.div>
              )}
            </AnimatePresence>

            <AuthField label="Email">
              <AuthInput
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmailTouched(true)}
                state={
                  emailTouched && email
                    ? validEmail ? "valid" : "invalid"
                    : "neutral"
                }
              />
            </AuthField>

            <AuthField label="Password">
              <div className="relative">
                <AuthInput
                  type={showPassword ? "text" : "password"}
                  placeholder={mode === "signup" ? "8+ chars, 1 capital, 1 symbol" : "Password"}
                  value={password}
                  onChange={(e) => updatePassword(e.target.value)}
                  className="pr-10"
                  state={
                    password && mode === "signup"
                      ? validPassword ? "valid" : "invalid"
                      : "neutral"
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
                >
                  {showPassword ? <EyeOpen /> : <EyeClosed />}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {mode === "signup" && password.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="mt-3 space-y-1.5 overflow-hidden"
                  >
                    <CheckRow ok={checks.length} label="At least 8 characters" />
                    <CheckRow ok={checks.capital} label="One uppercase letter" />
                    <CheckRow ok={checks.symbol} label="One symbol" />
                  </motion.div>
                )}
              </AnimatePresence>
            </AuthField>

            {/* Submit */}
            <motion.button
              type="button"
              onClick={mode === "signin" ? handleSignIn : handleSignUp}
              disabled={!canSubmit || (mode === "signup" && !validPassword)}
              className="w-full mt-1 py-2.5 rounded-lg text-white text-sm font-medium transition-opacity disabled:opacity-35 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
                boxShadow: canSubmit ? "0 0 20px rgba(124,58,237,0.3)" : "none",
              }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.1 }}
            >
              {loading
                ? mode === "signin" ? "Signing in…" : "Creating account…"
                : mode === "signin" ? "Sign in" : "Create account"}
            </motion.button>

            {/* Forgot password */}
            <AnimatePresence initial={false}>
              {mode === "signin" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-center overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-white/25 hover:text-white/50 transition-colors"
                  >
                    Forgot password?
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function AuthField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] text-white/30 font-medium tracking-widest uppercase">
        {label}
      </label>
      {children}
    </div>
  );
}

function AuthInput({
  state = "neutral",
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  state?: "valid" | "invalid" | "neutral";
}) {
  const borderColor =
    state === "valid"
      ? "rgba(167,139,250,0.4)"
      : state === "invalid"
      ? "rgba(248,113,113,0.4)"
      : "rgba(255,255,255,0.08)";

  return (
    <input
      className={`w-full h-9 px-3 rounded-md text-sm text-white placeholder:text-white/20 outline-none transition-all duration-200 ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${borderColor}`,
        boxShadow:
          state === "valid"
            ? "0 0 0 3px rgba(139,92,246,0.1)"
            : state === "invalid"
            ? "0 0 0 3px rgba(248,113,113,0.08)"
            : undefined,
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor =
          state !== "neutral" ? borderColor : "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.1)";
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = borderColor;
        e.currentTarget.style.boxShadow =
          state === "valid" ? "0 0 0 3px rgba(139,92,246,0.1)" : "none";
        props.onBlur?.(e);
      }}
      {...props}
    />
  );
}
