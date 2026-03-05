"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";

interface Child {
  id: string;
  name: string;
}

interface ChoreFormProps {
  children: Child[];
  onSubmit: (values: Record<string, unknown>) => void;
  onCancel: () => void;
  loading?: boolean;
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

function DarkSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-3 pr-8 rounded-lg text-sm text-white outline-none appearance-none cursor-pointer transition-all"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.09)",
          WebkitAppearance: "none",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
        }}
      >
        {children}
      </select>
      {/* Chevron */}
      <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 4l4 4 4-4" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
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
        className="w-8 h-4.5 rounded-full relative transition-colors"
        style={{
          background: checked ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.1)",
          height: "18px",
        }}
      >
        <div
          className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform"
          style={{ transform: checked ? "translateX(18px)" : "translateX(2px)" }}
        />
      </div>
      <span className="text-sm text-white/70">{label}</span>
    </button>
  );
}

export default function ChoreForm({ children, onSubmit, onCancel, loading }: ChoreFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pointValue, setPointValue] = useState(10);
  const [requiresPhoto, setRequiresPhoto] = useState(false);
  const [autoComplete, setAutoComplete] = useState(false);
  const [assignmentType, setAssignmentType] = useState("all");
  const [selectedChildren, setSelectedChildren] = useState<string[]>([]);
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [recurringType, setRecurringType] = useState("none");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description: description || undefined,
      pointValue,
      requiresPhoto,
      autoComplete,
      assignmentType,
      assignedChildIds: assignmentType === "specific" ? selectedChildren : undefined,
      minAge: assignmentType === "age_range" && minAge ? parseInt(minAge) : undefined,
      maxAge: assignmentType === "age_range" && maxAge ? parseInt(maxAge) : undefined,
      recurringType,
    });
  };

  const toggleChild = (id: string) => {
    setSelectedChildren((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="rounded-xl border p-5 space-y-5"
      style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/90">New Chore</h2>
        <button type="button" onClick={onCancel} className="text-white/25 hover:text-white/60 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div>
        <FieldLabel>Title</FieldLabel>
        <DarkInput placeholder="E.g. Wash the dishes" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>

      <div>
        <FieldLabel>Description (optional)</FieldLabel>
        <DarkInput placeholder="Any extra details…" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div>
        <FieldLabel>Points</FieldLabel>
        <DarkInput type="number" value={pointValue} onChange={(e) => setPointValue(parseInt(e.target.value) || 1)} min={1} style={{ width: "96px" }} />
      </div>

      <div className="space-y-2.5">
        <Toggle checked={requiresPhoto} onChange={setRequiresPhoto} label="Requires photo proof" />
        <Toggle checked={autoComplete} onChange={setAutoComplete} label="Auto-approve on submit" />
      </div>

      <div>
        <FieldLabel>Assigned To</FieldLabel>
        <DarkSelect value={assignmentType} onChange={setAssignmentType}>
          <option value="all">All Children</option>
          <option value="specific">Specific Children</option>
          <option value="age_range">Age Range</option>
        </DarkSelect>
      </div>

      {assignmentType === "specific" && children.length > 0 && (
        <div>
          <FieldLabel>Select Children</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {children.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleChild(c.id)}
                className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: selectedChildren.includes(c.id)
                    ? "rgba(124,58,237,0.25)"
                    : "rgba(255,255,255,0.05)",
                  border: `1px solid ${selectedChildren.includes(c.id) ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.09)"}`,
                  color: selectedChildren.includes(c.id) ? "rgba(167,139,250,1)" : "rgba(255,255,255,0.5)",
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {assignmentType === "age_range" && (
        <div className="flex gap-3">
          <div className="flex-1">
            <FieldLabel>Min Age</FieldLabel>
            <DarkInput type="number" placeholder="0" value={minAge} onChange={(e) => setMinAge(e.target.value)} />
          </div>
          <div className="flex-1">
            <FieldLabel>Max Age</FieldLabel>
            <DarkInput type="number" placeholder="18" value={maxAge} onChange={(e) => setMaxAge(e.target.value)} />
          </div>
        </div>
      )}

      <div>
        <FieldLabel>Schedule</FieldLabel>
        <DarkSelect value={recurringType} onChange={setRecurringType}>
          <option value="none">One-time</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </DarkSelect>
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
          disabled={!title || loading}
          className="flex-1 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-35 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? "Creating…" : "Create Chore"}
        </motion.button>
      </div>
    </motion.form>
  );
}
