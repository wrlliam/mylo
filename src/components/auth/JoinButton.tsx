"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { useGqlMutation } from "@/lib/graphql/client";

export function JoinButton({ code, email }: { code: string; email: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const join = useGqlMutation<{ code: string }>(`mutation ($code: String!) { joinFamily(code: $code) }`, "You are in");
  return (
    <div className="grid gap-2">
      <Button
        size="lg"
        disabled={join.isPending || join.isSuccess}
        onClick={() =>
          join.mutate(
            { code },
            {
              onSuccess: () => {
                queryClient.clear(); // whatever was loaded belongs to their old, empty family
                router.replace("/app");
              },
            }
          )
        }
      >
        Join the family
      </Button>
      <p className="mt-2 text-center text-sm wrap-anywhere text-secondary">Signed in as {email}</p>
      <Button variant="ghost" size="sm" className="justify-self-center" onClick={() => authClient.signOut().then(() => router.refresh())}>
        Use another account
      </Button>
    </div>
  );
}
