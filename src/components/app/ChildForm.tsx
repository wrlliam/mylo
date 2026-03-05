"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import IconPicker from "./IconPicker";
import { ICON_SEED_PRESETS } from "@/lib/dicebear";

interface ChildFormValues {
  name: string;
  age?: number;
  iconSeed?: string;
  pinEnabled?: boolean;
  pin?: string;
}

interface ChildFormProps {
  onSubmit: (values: ChildFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
  initial?: Partial<ChildFormValues> & { iconSeed?: string };
  editMode?: boolean;
}

function DarkInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full h-9 px-3 rounded-lg text-sm text-white placeholder:text-white/20 outline-none transition-all"
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.08)";
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
        e.currentTarget.style.boxShadow = "none";
        props.onBlur?.(e);
      }}
    />
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-[11px] text-white/30 font-medium tracking-widest uppercase block mb-1.5">
      {children}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 w-full text-left"
    >
      <div
        className="rounded-full relative transition-colors shrink-0"
        style={{
          width: "32px",
          height: "18px",
          background: checked ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.1)",
        }}
      >
        <div
          className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform"
          style={{ transform: checked ? "translateX(16px)" : "translateX(2px)" }}
        />
      </div>
      <span className="text-sm text-white/70">{label}</span>
    </button>
  );
}

export default function ChildForm({ onSubmit, onCancel, loading, initial, editMode = false }: ChildFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [age, setAge] = useState(initial?.age?.toString() ?? "");
  const [iconSeed, setIconSeed] = useState(initial?.iconSeed ?? ICON_SEED_PRESETS[0]);
  const [pinEnabled, setPinEnabled] = useState(initial?.pinEnabled ?? false);
  const [pin, setPin] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const values: ChildFormValues = {
      name,
      age: age ? parseInt(age) : undefined,
      iconSeed,
      pinEnabled,
    };
    if (pinEnabled && pin) values.pin = pin;
    onSubmit(values);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="rounded-xl border p-5 space-y-4"
      style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/90">
          {editMode ? "Edit Child" : "Add Child"}
        </h2>
        <button type="button" onClick={onCancel} className="text-white/25 hover:text-white/60 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <FieldLabel>Name</FieldLabel>
          <DarkInput
            placeholder="E.g. Alex"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="w-24">
          <FieldLabel>Age</FieldLabel>
          <DarkInput
            type="number"
            placeholder="10"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            min={1}
            max={18}
          />
        </div>
      </div>

      <IconPicker selected={iconSeed} onSelect={setIconSeed} />

      <div className="space-y-3 pt-1">
        <Toggle
          checked={pinEnabled}
          onChange={setPinEnabled}
          label="Require PIN to log in"
        />
        {pinEnabled && (
          <div>
            <FieldLabel>{editMode ? "New PIN (leave blank to keep current)" : "PIN (4–8 digits)"}</FieldLabel>
            <DarkInput
              type="password"
              inputMode="numeric"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
              required={!editMode && pinEnabled}
            />
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 h-9 rounded-lg text-sm text-white/50 hover:text-white/80 transition-colors"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          Cancel
        </button>
        <motion.button
          type="submit"
          disabled={!name || loading}
          className="flex-1 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-35 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (editMode ? "Saving…" : "Creating…") : editMode ? "Save Changes" : "Add Child"}
        </motion.button>
      </div>
    </motion.form>
  );
}
