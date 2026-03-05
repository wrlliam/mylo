"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

interface ChildPinModalProps {
  childName: string;
  onConfirm: (pin: string) => void;
  onClose: () => void;
  loading?: boolean;
}

export default function ChildPinModal({ childName, onConfirm, onClose, loading }: ChildPinModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (pin.length < 4) {
      setError("PIN must be at least 4 digits");
      return;
    }
    setError("");
    onConfirm(pin);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="w-full max-w-xs rounded-2xl p-6 space-y-5"
          style={{
            background: "oklch(0.23 0.006 285)",
            border: "1px solid rgba(255,255,255,0.09)",
          }}
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Enter PIN</h2>
              <p className="text-xs text-white/35 mt-0.5">{childName}&apos;s account is protected</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/25 hover:text-white/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] text-white/30 font-medium tracking-widest uppercase block">
              PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              placeholder="••••"
              value={pin}
              autoFocus
              onChange={(e) => {
                setError("");
                setPin(e.target.value.replace(/\D/g, "").slice(0, 8));
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="w-full h-10 px-3 rounded-lg text-sm text-white placeholder:text-white/20 outline-none transition-all tracking-widest"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.09)"}`,
              }}
              onFocus={(e) => {
                if (!error) e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
              }}
              onBlur={(e) => {
                if (!error) e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
              }}
            />
            {error && <p className="text-xs text-red-400/80">{error}</p>}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-9 rounded-lg text-sm text-white/50 hover:text-white/80 transition-colors"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              Cancel
            </button>
            <motion.button
              onClick={handleSubmit}
              disabled={pin.length < 4 || loading}
              className="flex-1 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-35 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? "Logging in…" : "Enter"}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
