"use client";

import { CopyIcon, DesktopIcon, ExitIcon, ExternalLinkIcon, MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import { GrownUps, copyLink, type GrownUp } from "@/components/app/GrownUps";
import { PageHeader } from "@/components/app/page";
import { ParentPinForm } from "@/components/app/ParentPinForm";
import { LegalLinks } from "@/components/legal-links";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { useGql } from "@/lib/graphql/client";

function Setting({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-5 border-b px-4 py-8 sm:px-6 lg:grid-cols-[280px_minmax(0,440px)]">
      <div>
        <h2 className="font-medium">{title}</h2>
        <p className="mt-1 text-sm text-secondary">{description}</p>
      </div>
      {children}
    </section>
  );
}

const noop = () => () => {};

function ThemePicker() {
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return (
    <Segmented
      label="Light or dark"
      value={mounted ? (theme ?? "") : ""}
      onValueChange={setTheme}
      options={[
        { value: "light", label: <><SunIcon /> Light</> },
        { value: "dark", label: <><MoonIcon /> Dark</> },
        { value: "system", label: <><DesktopIcon /> Same as device</> },
      ]}
    />
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const { data } = useGql<{ parentPinStatus: boolean; familyId: string; grownUps: GrownUp[] }>(
    `query { parentPinStatus familyId grownUps { id name email } }`
  );
  const link = data ? `${window.location.origin}/family?p=${data.familyId}` : "";

  return (
    <>
      <PageHeader title="Settings" />
      <Setting
        title="Family link"
        description="Open this once on the tablet or phone your kids use. Anyone with the link can see their names, so keep it in the family."
      >
        <div className="flex items-start gap-2">
          <Input readOnly value={link} aria-label="Family link" className="font-mono" onFocus={(e) => e.target.select()} />
          <Button
            variant="outline"
            onClick={() => copyLink(link)}
          >
            <CopyIcon />
            Copy
          </Button>
          <Button variant="outline" asChild>
            <a href={link} target="_blank" rel="noreferrer">
              <ExternalLinkIcon />
              Open
            </a>
          </Button>
        </div>
      </Setting>
      <Setting
        title="Grown-ups"
        description="A second parent or a carer signs in with their own account and PIN, and looks after the same children."
      >
        {data && session && <GrownUps list={data.grownUps} me={session.user.id} />}
      </Setting>
      <Setting title="Parent PIN" description="The kids' screen asks for it before going to the parent area on this device.">
        {data && <ParentPinForm hasPin={data.parentPinStatus} action="Change PIN" />}
      </Setting>
      <Setting title="Light or dark" description="For the parent area on this device. Each child's screen has its own colours.">
        <ThemePicker />
      </Setting>
      <Setting title="Account" description={session?.user.email ?? ""}>
        <Button
          variant="outline"
          className="justify-self-start"
          onClick={async () => {
            await authClient.signOut();
            queryClient.clear();
            router.push("/");
          }}
        >
          <ExitIcon />
          Sign out
        </Button>
      </Setting>
      <LegalLinks className="px-4 py-6 sm:px-6" />
    </>
  );
}
