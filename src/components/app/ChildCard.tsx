"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Trash2, Pencil, ChevronRight, Shield } from "lucide-react";
import Link from "next/link";

interface Child {
  id: string;
  name: string;
  age: number;
  iconSeed: string;
  pointBalance: number;
  pinEnabled: boolean;
}

interface ChildCardProps {
  child: Child;
  onDelete: () => void;
  onEdit: () => void;
}

export default function ChildCard({ child, onDelete, onEdit }: ChildCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <motion.div
      className="rounded-xl border p-4 flex items-center gap-4"
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
      }}
      layout
    >
      {/* Avatar */}
      <div className="shrink-0 relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/avatar?seed=${child.iconSeed}&size=56`}
          alt={child.name}
          className="w-14 h-14 rounded-full ring-2 ring-white/10"
        />
        {child.pinEnabled && (
          <div
            className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: "rgba(124,58,237,0.8)", border: "2px solid rgba(255,255,255,0.08)" }}
          >
            <Shield className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white/90 truncate">{child.name}</p>
        {child.age > 0 && (
          <p className="text-xs text-white/35 mt-0.5">Age {child.age}</p>
        )}
        <span className="inline-flex items-center gap-1 mt-1 text-xs text-amber-400/70">
          <Star className="w-3 h-3 fill-current" />
          {child.pointBalance} pts
        </span>
      </div>

      {/* Actions */}
      <AnimatePresence mode="wait">
        {confirmDelete ? (
          <motion.div
            key="confirm"
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.15 }}
          >
            <span className="text-xs text-white/40 mr-1">Remove?</span>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-2.5 py-1 rounded-lg text-xs text-white/50 hover:text-white/80 transition-colors"
              style={{ background: "rgba(255,255,255,0.06)" }}
            >
              No
            </button>
            <button
              onClick={() => { setConfirmDelete(false); onDelete(); }}
              className="px-2.5 py-1 rounded-lg text-xs text-white font-medium"
              style={{ background: "rgba(239,68,68,0.7)" }}
            >
              Yes
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="actions"
            className="flex items-center gap-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <button
              onClick={onEdit}
              className="p-1.5 rounded-lg text-white/25 hover:text-white/70 transition-colors"
              style={{ background: "rgba(255,255,255,0.04)" }}
              title="Edit"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <Link
              href={`/app/children/${child.id}`}
              className="p-1.5 rounded-lg text-white/25 hover:text-white/70 transition-colors"
              style={{ background: "rgba(255,255,255,0.04)" }}
              title="View details"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded-lg text-white/25 hover:text-red-400/70 transition-colors"
              style={{ background: "rgba(255,255,255,0.04)" }}
              title="Remove"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
