"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";

export async function gqlFetch<T = unknown>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json();
  if (json.errors?.length) {
    const { message } = json.errors[0];
    // Signed out, or locked, since this page loaded. src/proxy.ts knows where to go instead.
    if (message.startsWith("Not authenticated")) window.location.reload();
    throw new Error(message);
  }
  return json.data as T;
}

export const useGql = <T>(query: string, variables?: Record<string, unknown>) =>
  useQuery({ queryKey: [query, variables], queryFn: () => gqlFetch<T>(query, variables) });

/** For pages that kids use: a parent who is signed in on this device now needs their PIN to get back. */
export function useLockParentArea() {
  const queryClient = useQueryClient();
  useEffect(() => {
    gqlFetch(`mutation { lockParentArea }`)
      .then(() => queryClient.removeQueries({ type: "inactive" })) // what the parent pages had loaded
      .catch(() => {}); // offline: the kids' page itself will say so
  }, [queryClient]);
}

/**
 * Runs a mutation, says how it went, and refreshes whatever is on screen.
 * shortcut: every query is refetched, fine for one family's data; target query keys if pages get heavy.
 */
export function useGqlMutation<V extends Record<string, unknown> | void = void, T = unknown>(
  mutation: string,
  success?: string | ((variables: V) => string)
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: V) => gqlFetch<T>(mutation, variables ?? undefined),
    onSuccess: (_data, variables) => {
      if (success) toast.success(typeof success === "string" ? success : success(variables));
      return queryClient.invalidateQueries();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
