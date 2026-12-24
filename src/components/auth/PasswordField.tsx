"use client";

import { CheckIcon, DotFilledIcon, EyeClosedIcon, EyeOpenIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn, hasCapital, hasSymbol } from "@/lib/utils";

const RULES = [
  { label: "8 characters", ok: (p: string) => p.length >= 8 },
  { label: "A capital letter", ok: hasCapital },
  { label: "A symbol", ok: hasSymbol },
];

/** The same rules for Apple's strong password suggestion. React and TypeScript do not know this attribute. */
const APPLE_RULES = { passwordrules: "minlength: 8; required: upper; required: lower; required: digit; required: [-];" };

export const isStrongPassword = (password: string) => RULES.every((r) => r.ok(password));

export function PasswordField({
  label = "Password",
  value,
  onValueChange,
  isNew,
}: {
  label?: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Shows the rules a new password has to meet. */
  isNew: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = isNew ? "new-password" : "current-password";
  return (
    <div className="grid gap-2 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={id}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...(isNew && APPLE_RULES)}
          required
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          className="pr-10"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-lg text-muted hover:text-foreground"
        >
          {visible ? <EyeOpenIcon /> : <EyeClosedIcon />}
        </button>
      </div>
      {isNew && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          {RULES.map((r) => (
            <li key={r.label} className={cn("flex items-center gap-1", r.ok(value) ? "text-positive" : "text-muted")}>
              {r.ok(value) ? <CheckIcon /> : <DotFilledIcon />}
              {r.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
