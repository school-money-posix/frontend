import { useCallback } from "react";
import { useUser } from "@/contexts/userContext";

export function useRequest() {
  const { protectedFetch, setUser } = useUser();

  return useCallback(
    async (method: string, path: string, body?: object) => {
      const res = await protectedFetch(`/api${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        setUser(null);
      }
      if (!res.ok) {
        throw res;
      }
      return res;
    },
    [protectedFetch, setUser],
  );
}
