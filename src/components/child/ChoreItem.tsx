"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Camera, CheckCircle } from "lucide-react";
import PhotoUploadModal from "./PhotoUploadModal";

interface Chore {
  id: string;
  title: string;
  description: string | null;
  pointValue: number;
  requiresPhoto: boolean;
  autoComplete: boolean;
}

interface ChoreItemProps {
  chore: Chore;
  onSubmit: (choreId: string, photoUrl?: string) => void;
}

const CONFETTI_COLORS = ["#7c3aed", "#db2777", "#06b6d4", "#f59e0b", "#10b981", "#f97316"];

function Confetti() {
  const particles = Array.from({ length: 32 }, (_, i) => i);
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((i) => {
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const left = 5 + (i / 32) * 90;
        const xDrift = ((i % 9) - 4) * 35;
        const duration = 1.3 + (i % 5) * 0.18;
        const delay = (i % 8) * 0.055;
        const rotate = (i % 2 === 0 ? 1 : -1) * (120 + (i % 4) * 90);
        return (
          <motion.div
            key={i}
            className="absolute rounded-sm"
            style={{
              left: `${left}%`,
              top: -12,
              width: i % 3 === 0 ? 10 : 7,
              height: i % 3 === 0 ? 6 : 7,
              background: color,
            }}
            animate={{ y: "105vh", x: xDrift, rotate, opacity: [1, 1, 0.6, 0] }}
            transition={{ duration, delay, ease: "easeIn" }}
          />
        );
      })}
    </div>
  );
}

export default function ChoreItem({ chore, onSubmit }: ChoreItemProps) {
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (showConfetti) {
      const t = setTimeout(() => setShowConfetti(false), 2500);
      return () => clearTimeout(t);
    }
  }, [showConfetti]);

  const handleMarkDone = () => {
    if (chore.requiresPhoto) {
      setShowPhotoModal(true);
    } else {
      setDone(true);
      setShowConfetti(true);
      onSubmit(chore.id);
    }
  };

  const handlePhotoSubmit = (photoUrl: string) => {
    setShowPhotoModal(false);
    setDone(true);
    setShowConfetti(true);
    onSubmit(chore.id, photoUrl);
  };

  return (
    <>
      {showConfetti && <Confetti />}

      <motion.div
        className="rounded-xl border overflow-hidden"
        style={{
          borderColor: done ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.07)",
          background: done ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.03)",
        }}
        layout
      >
        <div className="flex items-center gap-4 p-4">
          {/* Done indicator */}
          <div className="shrink-0">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <CheckCircle className="w-6 h-6" style={{ color: "rgba(167,139,250,1)" }} />
                </motion.div>
              ) : (
                <motion.div
                  key="circle"
                  className="w-6 h-6 rounded-full border-2"
                  style={{ borderColor: "rgba(255,255,255,0.15)" }}
                  exit={{ scale: 0, opacity: 0 }}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p
                className="text-sm font-medium transition-colors"
                style={{ color: done ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.88)" }}
              >
                {chore.title}
              </p>
              {chore.requiresPhoto && !done && (
                <span
                  className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-medium"
                  style={{ background: "rgba(6,182,212,0.12)", color: "rgba(34,211,238,0.8)" }}
                >
                  <Camera className="w-2.5 h-2.5" /> Photo
                </span>
              )}
            </div>
            {chore.description && !done && (
              <p className="text-xs text-white/30 mt-0.5">{chore.description}</p>
            )}
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400 opacity-70" />
              <span className="text-xs text-white/35">{chore.pointValue} pts</span>
            </div>
          </div>

          {/* Action button */}
          {!done && (
            <motion.button
              onClick={handleMarkDone}
              className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium text-white flex items-center gap-1.5"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
              whileTap={{ scale: 0.95 }}
            >
              {chore.requiresPhoto ? (
                <><Camera className="w-3 h-3" /> Add Photo</>
              ) : (
                "Done"
              )}
            </motion.button>
          )}

          {done && (
            <span className="text-xs text-white/30 shrink-0">Submitted</span>
          )}
        </div>
      </motion.div>

      {showPhotoModal && (
        <PhotoUploadModal
          choreTitle={chore.title}
          onSubmit={handlePhotoSubmit}
          onClose={() => setShowPhotoModal(false)}
        />
      )}
    </>
  );
}
