"use client";

import { toast } from "sonner";
import { Link2, Copy } from "lucide-react";

interface FamilyLinkPanelProps {
  parentId: string;
}

export default function FamilyLinkPanel({ parentId }: FamilyLinkPanelProps) {
  const familyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/family?p=${parentId}`
      : `/family?p=${parentId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(familyUrl).then(() => {
      toast.success("Family link copied!");
    });
  };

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
          style={{ background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.2)" }}
        >
          <Link2 className="w-4 h-4" style={{ color: "rgba(34,211,238,0.9)" }} />
        </div>
        <div>
          <h2 className="text-sm font-medium text-white/90">Family Panel Link</h2>
          <p className="text-xs text-white/35 mt-0.5 leading-relaxed">
            Share this link on your family device. Children can log in to see their chores and
            rewards without a parent account.
          </p>
        </div>
      </div>

      <div className="pl-11 flex gap-2">
        <div
          className="flex-1 h-9 px-3 flex items-center rounded-lg font-mono text-xs text-white/40 overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <span className="truncate">{familyUrl}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium text-white/60 hover:text-white transition-colors shrink-0"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.09)",
          }}
        >
          <Copy className="w-3.5 h-3.5" />
          Copy
        </button>
      </div>
    </div>
  );
}
