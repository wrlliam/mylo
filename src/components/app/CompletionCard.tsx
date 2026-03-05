"use client";

import { Star, XCircle, CheckCircle, Camera } from "lucide-react";
import { motion } from "motion/react";

interface Completion {
  id: string;
  choreId: string;
  childId: string;
  status: string;
  photoUrl: string;
  submittedAt: string;
}

interface CompletionCardProps {
  completion: Completion;
  child?: { id: string; name: string; iconSeed: string };
  chore?: { id: string; title: string; pointValue: number };
  onApprove: () => void;
  onReject: () => void;
}

export default function CompletionCard({ completion, child, chore, onApprove, onReject }: CompletionCardProps) {
  const submitted = new Date(completion.submittedAt);
  const timeStr = submitted.toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });

  return (
    <div
      className="rounded-xl border p-5 space-y-4"
      style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.07)" }}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        {child && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/avatar?seed=${child.iconSeed}&size=44`}
            alt={child.name}
            className="w-11 h-11 rounded-full shrink-0 ring-2 ring-white/10"
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white/90 truncate">
            {chore?.title ?? "Unknown chore"}
          </p>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="text-xs text-white/40">{child?.name}</span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1 text-xs text-amber-400/70">
              <Star className="w-3 h-3 fill-current" />
              {chore?.pointValue ?? 0} pts
            </span>
            <span className="text-white/20">·</span>
            <span className="text-xs text-white/30">{timeStr}</span>
          </div>
        </div>
      </div>

      {/* Photo */}
      {completion.photoUrl && (
        <a href={completion.photoUrl} target="_blank" rel="noopener noreferrer" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={completion.photoUrl}
            alt="Completion photo"
            className="w-full max-h-56 rounded-lg object-cover"
            style={{ border: "1px solid rgba(255,255,255,0.07)" }}
          />
          <div className="flex items-center gap-1 mt-1.5 text-[10px] text-white/25">
            <Camera className="w-3 h-3" /> View full photo
          </div>
        </a>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <motion.button
          onClick={onReject}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm text-white/50 hover:text-red-400/80 transition-colors"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
          whileTap={{ scale: 0.97 }}
        >
          <XCircle className="w-4 h-4" />
          Reject
        </motion.button>
        <motion.button
          onClick={onApprove}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white"
          style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.25) 0%, rgba(5,150,105,0.20) 100%)", border: "1px solid rgba(16,185,129,0.25)" }}
          whileTap={{ scale: 0.97 }}
        >
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          Approve
        </motion.button>
      </div>
    </div>
  );
}
