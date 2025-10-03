"use client";

import SetPin from "@/components/app/setPin";
import Loader from "@/components/loader";
import { authClient } from "@/lib/auth/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";

export default function AppRoot() {
  const { data: session, error, isPending } = authClient.useSession();
  const [loading, setLoading] = useState<boolean>(true);
  const { data, isSuccess, isError, mutate } = useMutation({
    mutationFn: () => {
      return axios
        .get(`/api/users/pin`, {
          headers: {
            Authorization: session?.session.id as string,
          },
        })
        .then((r) => r.data);
    },
  });
  useEffect(() => {
    if (session && session.user.id) {
      mutate();
      setLoading(false);
    }
  }, [session]);

  if (loading || !data) {
    return <Loader />;
  }

  return (
    <div>
      {data && data.ok && !data.data && (
        <SetPin accountId={session?.user.id as string} />
      )}
    </div>
  );
}
