"use client";

import { useMutation } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import { authClient } from "@/lib/auth/client";
import FamilyLinkPanel from "@/components/app/FamilyLinkPanel";
import { toast } from "sonner";
import { useState } from "react";
import { motion } from "motion/react";
import { KeyRound } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

function DarkInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full h-9 px-3 rounded-lg text-sm text-white placeholder:text-white/20 outline-none transition-all"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.1)";
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
        e.currentTarget.style.boxShadow = "none";
        props.onBlur?.(e);
      }}
    />
  );
}

function Section({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl border p-5 space-y-4"
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.2)" }}
        >
          <Icon className="w-4 h-4" style={{ color: "rgba(167,139,250,0.9)" }} />
        </div>
        <div>
          <h2 className="text-sm font-medium text-white/90">{title}</h2>
          <p className="text-xs text-white/35 mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <div className="pl-11">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { data: session } = authClient.useSession();
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const updatePinMutation = useMutation({
    mutationFn: () =>
      gqlFetch(`mutation UpdatePin($newPin: String!) { updateParentPin(newPin: $newPin) }`, {
        newPin,
      }),
    onSuccess: () => {
      toast.success("PIN updated!");
      setNewPin("");
      setConfirmPin("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleUpdatePin = () => {
    if (newPin.length < 4) { toast.error("PIN must be at least 4 digits"); return; }
    if (newPin !== confirmPin) { toast.error("PINs do not match"); return; }
    updatePinMutation.mutate();
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-white">Settings</h1>
        <p className="text-sm text-white/35 mt-1">Manage your account and family preferences</p>
      </motion.div>

      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease, delay: 0.08 }}
      >
        {session && <FamilyLinkPanel parentId={session.user.id} />}

        <Section
          title="Parent PIN"
          description="Set a PIN to protect parent controls from being accessed by children."
          icon={KeyRound}
        >
          <div className="space-y-2.5">
            <DarkInput
              type="password"
              placeholder="New PIN (4+ digits)"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              maxLength={8}
            />
            <DarkInput
              type="password"
              placeholder="Confirm PIN"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              maxLength={8}
            />
            <button
              onClick={handleUpdatePin}
              disabled={!newPin || updatePinMutation.isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity disabled:opacity-35 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
              }}
            >
              {updatePinMutation.isPending ? "Saving…" : "Update PIN"}
            </button>
          </div>
        </Section>
      </motion.div>
    </div>
  );
}
