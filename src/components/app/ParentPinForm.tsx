"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, PinInput } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";

export function ParentPinForm({ hasPin, action }: { hasPin: boolean; action: string }) {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [again, setAgain] = useState("");
  const save = useGqlMutation<{ currentPin?: string; newPin: string }>(
    `mutation ($currentPin: String, $newPin: String!) { updateParentPin(currentPin: $currentPin, newPin: $newPin) }`,
    "PIN saved"
  );
  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (newPin !== again) return toast.error("The two PINs are different");
        save.mutate(
          { currentPin: hasPin ? currentPin : undefined, newPin },
          {
            onSuccess: () => {
              setCurrentPin("");
              setNewPin("");
              setAgain("");
            },
          }
        );
      }}
    >
      {hasPin && (
        <Field label="Current PIN" hint="Forgot it? Sign out, sign in again and leave this empty">
          <PinInput value={currentPin} onValueChange={setCurrentPin} />
        </Field>
      )}
      <Field label={hasPin ? "New PIN" : "PIN"} hint="4 to 8 digits">
        <PinInput value={newPin} onValueChange={setNewPin} required />
      </Field>
      <Field label="Same PIN again">
        <PinInput value={again} onValueChange={setAgain} required />
      </Field>
      <Button type="submit" disabled={newPin.length < 4 || again.length < 4 || save.isPending}>
        {action}
      </Button>
    </form>
  );
}
