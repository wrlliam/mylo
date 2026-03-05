"use client";

import { Eye, EyeOff, Camera, Zap, Star, RefreshCw } from "lucide-react";

interface Chore {
  id: string;
  title: string;
  description: string | null;
  pointValue: number;
  requiresPhoto: boolean;
  autoComplete: boolean;
  assignmentType: string;
  isHidden: boolean;
  recurringType: string;
}

const ASSIGNMENT_LABELS: Record<string, string> = {
  all: "All Children",
  specific: "Specific Children",
  age_range: "Age Range",
};

const RECURRING_LABELS: Record<string, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

export default function ChoreCard({
  chore,
  onToggleHidden,
}: {
  chore: Chore;
  onToggleHidden: (hidden: boolean) => void;
}) {
  return (
    <div
      className="rounded-xl border flex items-start gap-4 p-4 transition-opacity"
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
        opacity: chore.isHidden ? 0.45 : 1,
      }}
    >
      <div className="flex-1 min-w-0">
        {/* Title + badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-white/90">{chore.title}</p>
          {chore.requiresPhoto && (
            <span
              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-medium"
              style={{ background: "rgba(6,182,212,0.12)", color: "rgba(34,211,238,0.8)" }}
            >
              <Camera className="w-2.5 h-2.5" /> Photo
            </span>
          )}
          {chore.autoComplete && (
            <span
              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-medium"
              style={{ background: "rgba(16,185,129,0.12)", color: "rgba(52,211,153,0.8)" }}
            >
              <Zap className="w-2.5 h-2.5" /> Auto-Approve
            </span>
          )}
        </div>

        {/* Description */}
        {chore.description && (
          <p className="text-xs text-white/35 mt-1">{chore.description}</p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 mt-2">
          <span className="inline-flex items-center gap-1 text-xs text-amber-400/70">
            <Star className="w-3 h-3 fill-current" />
            {chore.pointValue} pts
          </span>
          <span className="text-xs text-white/25">
            {ASSIGNMENT_LABELS[chore.assignmentType] ?? chore.assignmentType}
          </span>
          {chore.recurringType !== "none" && (
            <span className="inline-flex items-center gap-1 text-xs text-white/25">
              <RefreshCw className="w-2.5 h-2.5" />
              {RECURRING_LABELS[chore.recurringType] ?? chore.recurringType}
            </span>
          )}
        </div>
      </div>

      {/* Hide / show toggle */}
      <button
        onClick={() => onToggleHidden(!chore.isHidden)}
        title={chore.isHidden ? "Show" : "Hide"}
        className="shrink-0 p-1.5 rounded-lg text-white/25 hover:text-white/60 transition-colors"
        style={{ background: "rgba(255,255,255,0.04)" }}
      >
        {chore.isHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
      </button>
    </div>
  );
}
