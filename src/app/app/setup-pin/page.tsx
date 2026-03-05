"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

function PinInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full h-10 px-3 rounded-lg text-sm text-white placeholder:text-white/20 outline-none transition-all"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.09)",
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.1)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
        e.currentTarget.style.boxShadow = "none";
      }}
    />
  );
}

export default function SetupPinPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");

  // If PIN is already set, bounce back to the app
  const { data: pinData } = useQuery({
    queryKey: ["parentPinStatus"],
    queryFn: () => gqlFetch<{ parentPinStatus: boolean }>(`query { parentPinStatus }`),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (pinData?.parentPinStatus === true) {
      router.replace("/app");
    }
  }, [pinData, router]);

  const mutation = useMutation({
    mutationFn: () =>
      gqlFetch(`mutation SetupPin($newPin: String!) { updateParentPin(newPin: $newPin) }`, {
        newPin: pin,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["parentPinStatus"] });
      toast.success("PIN set — welcome to Mylo!");
      router.replace("/app");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (pin.length < 4) { toast.error("PIN must be at least 4 digits"); return; }
    if (pin !== confirm) { toast.error("PINs don't match"); return; }
    mutation.mutate();
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "oklch(0.20 0.005 285)" }}
    >
      {/* Subtle dot grid */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Glow */}
      <div
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]"
        style={{ background: "radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)" }}
      />

      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease }}
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(124,58,237,0.25) 0%, rgba(219,39,119,0.15) 100%)",
              border: "1px solid rgba(139,92,246,0.25)",
            }}
          >
            <ShieldCheck className="w-7 h-7" style={{ color: "rgba(167,139,250,1)" }} />
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Set your parent PIN</h1>
          <p className="text-sm text-white/35 mt-2 leading-relaxed">
            This PIN protects your parent controls. You&apos;ll need it to access the dashboard
            from the family panel.
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-[11px] text-white/30 font-medium tracking-widest uppercase">
              PIN (4–8 digits)
            </label>
            <PinInput
              type="password"
              inputMode="numeric"
              placeholder="Enter PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-white/30 font-medium tracking-widest uppercase">
              Confirm PIN
            </label>
            <PinInput
              type="password"
              inputMode="numeric"
              placeholder="Confirm PIN"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value.replace(/\D/g, "").slice(0, 8))}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <motion.button
            type="button"
            onClick={handleSubmit}
            disabled={!pin || !confirm || mutation.isPending}
            className="w-full mt-2 py-2.5 rounded-lg text-white text-sm font-medium transition-opacity disabled:opacity-35 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
              boxShadow: pin && confirm ? "0 0 20px rgba(124,58,237,0.3)" : "none",
            }}
            whileTap={{ scale: 0.98 }}
          >
            {mutation.isPending ? "Setting up…" : "Continue to Mylo →"}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
