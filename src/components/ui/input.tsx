import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "h-9 w-full min-w-0 rounded-lg border bg-surface px-3 text-base transition-colors placeholder:text-muted hover:border-muted/50 disabled:opacity-50 aria-invalid:border-accent md:text-sm";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

/** Numbers-only PIN box, 4 to 8 digits. Hidden with CSS: as a password field, browsers would save the PIN over the real password. */
function PinInput({ onValueChange, ...props }: React.ComponentProps<"input"> & { onValueChange: (pin: string) => void }) {
  return (
    <Input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      minLength={4}
      maxLength={8}
      className="font-mono tracking-[0.3em] [-webkit-text-security:disc]"
      onChange={(e) => onValueChange(e.target.value.replace(/\D/g, ""))}
      {...props}
    />
  );
}

function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("grid content-start gap-2 text-sm", className)}>
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-[13px] text-muted">{hint}</span>}
    </label>
  );
}

export { Input, PinInput, Field, control };
