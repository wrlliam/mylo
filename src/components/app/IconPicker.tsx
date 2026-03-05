"use client";

import { ICON_SEED_PRESETS } from "@/lib/dicebear";

interface IconPickerProps {
  selected: string;
  onSelect: (seed: string) => void;
}

export default function IconPicker({ selected, onSelect }: IconPickerProps) {
  return (
    <div>
      <p className="text-[11px] text-white/30 font-medium tracking-widest uppercase mb-2">Avatar</p>
      <div className="grid grid-cols-6 gap-2">
        {ICON_SEED_PRESETS.map((seed) => (
          <button
            key={seed}
            type="button"
            onClick={() => onSelect(seed)}
            className="rounded-xl p-1.5 transition-all"
            style={{
              background: selected === seed ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.04)",
              border: `2px solid ${selected === seed ? "rgba(139,92,246,0.6)" : "rgba(255,255,255,0.07)"}`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/avatar?seed=${seed}&size=48`}
              alt={seed}
              className="w-9 h-9 rounded-full"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
