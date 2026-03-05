"use client";

import { useQuery } from "@tanstack/react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import ChildPinModal from "./ChildPinModal";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";

const queryClient = new QueryClient();
const ease = [0.21, 0.47, 0.32, 0.98] as const;

const FAMILY_CHILDREN_QUERY = `
  query FamilyChildren($parentId: String!) {
    familyChildren(parentId: $parentId) {
      id
      name
      iconSeed
      iconStyle
      pinEnabled
    }
  }
`;

type ChildCard = {
  id: string;
  name: string;
  iconSeed: string;
  iconStyle: string;
  pinEnabled: boolean;
};

function ChildSelectorInner({ parentId }: { parentId: string }) {
  const router = useRouter();
  const [selectedChild, setSelectedChild] = useState<ChildCard | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["familyChildren", parentId],
    queryFn: () => gqlFetch<{ familyChildren: ChildCard[] }>(FAMILY_CHILDREN_QUERY, { parentId }),
  });

  const handleLogin = async (childId: string, pin?: string) => {
    setLoadingId(childId);
    try {
      await gqlFetch(
        `mutation ChildLogin($childId: String!, $pin: String) {
          childLogin(childId: $childId, pin: $pin) { id }
        }`,
        { childId, pin }
      );
      router.push("/child");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
      setLoadingId(null);
    }
  };

  const handleChildClick = (child: ChildCard) => {
    if (child.pinEnabled) setSelectedChild(child);
    else handleLogin(child.id);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ background: "oklch(0.18 0.005 285)" }}
    >
      {/* Dot grid */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {/* Glow */}
      <div
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px]"
        style={{ background: "radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 flex flex-col items-center gap-10 w-full">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease }}
        >
          <h1 className="text-3xl font-semibold tracking-tight text-white">Who&apos;s there?</h1>
          <p className="text-white/35 mt-2 text-sm">Pick your character to begin</p>
        </motion.div>

        {isLoading ? (
          <div className="flex gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-36 h-44 rounded-2xl animate-pulse"
                style={{ background: "rgba(255,255,255,0.05)" }}
              />
            ))}
          </div>
        ) : (
          /* flex-wrap centered, max 4 per row, each card 144 px wide */
          <div className="flex flex-wrap justify-center gap-5" style={{ maxWidth: "672px" }}>
            {(data?.familyChildren ?? []).map((child, i) => (
              <motion.button
                key={child.id}
                onClick={() => !loadingId && handleChildClick(child)}
                disabled={!!loadingId}
                className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-white/[0.07] cursor-pointer group disabled:opacity-60 disabled:cursor-wait"
                style={{
                  width: "144px",
                  background: "rgba(255,255,255,0.03)",
                }}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease, delay: i * 0.07 }}
                whileHover={loadingId ? {} : { scale: 1.05, borderColor: "rgba(167,139,250,0.3)" }}
                whileTap={loadingId ? {} : { scale: 0.97 }}
              >
                <div
                  className="w-20 h-20 rounded-full overflow-hidden ring-2 ring-white/10 group-hover:ring-violet-400/40 transition-all relative"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/avatar?seed=${child.iconSeed}&size=80`}
                    alt={child.name}
                    className="w-full h-full"
                  />
                  {loadingId === child.id && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full" style={{ background: "rgba(0,0,0,0.5)" }}>
                      <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">
                  {child.name}
                </span>
                {child.pinEnabled && (
                  <span className="text-[10px] text-white/25">PIN required</span>
                )}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {selectedChild && (
        <ChildPinModal
          childName={selectedChild.name}
          onConfirm={(pin) => handleLogin(selectedChild.id, pin)}
          onClose={() => { if (!loadingId) setSelectedChild(null); }}
          loading={!!loadingId}
        />
      )}
    </div>
  );
}

export default function ChildSelector({ parentId }: { parentId: string }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ChildSelectorInner parentId={parentId} />
    </QueryClientProvider>
  );
}
