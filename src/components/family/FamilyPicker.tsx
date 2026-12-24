"use client";

import { LockClosedIcon } from "@radix-ui/react-icons";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { FONT } from "@/components/child/KidScreen";
import { KidAvatar, type AvatarOf } from "@/components/kid-avatar";
import { Logo } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Field, PinInput } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { useGql, useGqlMutation, useLockParentArea } from "@/lib/graphql/client";
import { inkOn, type Screen } from "@/lib/screen";
import { cn } from "@/lib/utils";

type FamilyChild = AvatarOf & { id: string; pinEnabled: boolean; screen: string };

const REMEMBERED = "mylo-family";

export function FamilyPicker({ familyId, parentSignedIn }: { familyId?: string; parentSignedIn: boolean }) {
  const router = useRouter();
  useLockParentArea();

  // The tablet remembers its family, so an expired session does not strand it on a bare /family.
  useEffect(() => {
    if (familyId) return localStorage.setItem(REMEMBERED, familyId);
    const remembered = localStorage.getItem(REMEMBERED);
    if (remembered) router.replace(`/family?p=${encodeURIComponent(remembered)}`);
  }, [familyId, router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-between gap-10 px-6 py-8">
      <Logo />
      {familyId ? (
        <Children familyId={familyId} />
      ) : (
        <div className="grid max-w-sm gap-4 text-center">
          <h1 className="text-2xl font-medium">This device has no family yet</h1>
          <p className="text-secondary">
            Open the family link from your Mylo settings on this device, or sign in as a parent.
          </p>
          <Button asChild className="justify-self-center">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      )}
      <ParentDoor signedIn={parentSignedIn} />
    </main>
  );
}

function Children({ familyId }: { familyId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState<FamilyChild | null>(null);
  const [pin, setPin] = useState("");
  const { data } = useGql<{ familyChildren: FamilyChild[] }>(
    `query ($parentId: String!) { familyChildren(parentId: $parentId) { id name iconSeed iconStyle pinEnabled screen } }`,
    { parentId: familyId }
  );
  const login = useGqlMutation<{ childId: string; pin?: string }>(
    `mutation ($childId: String!, $pin: String) { childLogin(childId: $childId, pin: $pin) { id } }`
  );

  const enter = (childId: string, pin?: string) =>
    login.mutate(
      { childId, pin },
      {
        onSuccess: () => {
          queryClient.clear(); // drop the previous child's data
          router.push("/child");
        },
        onError: () => setPin(""),
      }
    );

  return (
    <div className="grid justify-items-center gap-10">
      <h1 className="text-4xl font-medium tracking-tight">Who&apos;s there?</h1>
      {data?.familyChildren.length === 0 && <p className="text-secondary">Add a child from the parent area first</p>}
      <ul className="flex max-w-3xl flex-wrap justify-center gap-5">
        {data?.familyChildren.map((child) => {
          const { background, font } = JSON.parse(child.screen) as Screen;
          const ink = inkOn(background);
          return (
            <li key={child.id}>
              <button
                type="button"
                disabled={login.isPending}
                onClick={() => (child.pinEnabled ? setAsking(child) : enter(child.id))}
                // Each door already looks like the screen behind it.
                style={{ background, color: ink, "--edge": `color-mix(in srgb, ${ink} 24%, ${background})` } as CSSProperties}
                className={cn(
                  "grid w-44 justify-items-center gap-4 rounded-3xl p-6 shadow-[0_5px_0_var(--edge)] ring-1 ring-(--edge) transition-[transform,box-shadow] duration-100 active:translate-y-1 active:shadow-[0_1px_0_var(--edge)] disabled:opacity-60",
                  FONT[font]
                )}
              >
                <KidAvatar child={child} className="size-28 rounded-[28px]" />
                <span className="flex items-center gap-1.5 text-xl font-semibold">
                  {child.name}
                  {child.pinEnabled && <LockClosedIcon aria-label="needs a PIN" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Modal
        open={!!asking}
        onOpenChange={(open) => !open && setAsking(null)}
        title={`Hi ${asking?.name}`}
        description="Type your PIN"
        className="max-w-xs"
      >
        <PinForm pin={pin} setPin={setPin} busy={login.isPending} onSubmit={() => enter(asking!.id, pin)} />
      </Modal>
    </div>
  );
}

/** The way back to the dashboard. Asks for the parent PIN when a parent is signed in on this device. */
function ParentDoor({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);
  const unlock = useGqlMutation<{ pin: string }, { verifyParentPin: boolean }>(
    `mutation ($pin: String!) { verifyParentPin(pin: $pin) }`
  );

  if (!signedIn) {
    return (
      <Button variant="ghost" asChild>
        <Link href="/login">Parent area</Link>
      </Button>
    );
  }
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        <LockClosedIcon />
        Parent area
      </Button>
      <Modal open={open} onOpenChange={setOpen} title="Parent area" description="Type your parent PIN" className="max-w-xs">
        <PinForm
          pin={pin}
          setPin={(p) => {
            setPin(p);
            setWrong(false);
          }}
          busy={unlock.isPending}
          error={wrong ? "That PIN is not right" : undefined}
          onSubmit={() =>
            unlock.mutate(
              { pin },
              {
                onSuccess: ({ verifyParentPin }) => {
                  if (!verifyParentPin) return setWrong(true);
                  // A full load, because the router may remember that /app was locked.
                  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                  window.location.assign("/app");
                },
              }
            )
          }
        />
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 w-full"
          onClick={() => authClient.signOut().then(() => router.push("/login"))}
        >
          Forgot it? Sign in again
        </Button>
      </Modal>
    </>
  );
}

function PinForm({
  pin,
  setPin,
  busy,
  error,
  onSubmit,
}: {
  pin: string;
  setPin: (pin: string) => void;
  busy?: boolean;
  error?: string;
  onSubmit: () => void;
}) {
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Field label="PIN" hint={error}>
        <PinInput value={pin} onValueChange={setPin} aria-invalid={!!error} required autoFocus />
      </Field>
      <Button type="submit" disabled={pin.length < 4 || busy}>
        Go
      </Button>
    </form>
  );
}
