import { useCallback } from "react";
import { useUser } from "@/contexts/userContext";

export const ACCOUNT_BLOCKED = "account is blocked";

export async function isAccountBlocked(res: Response) {
  if (res.status !== 403) {
    return false;
  }
  const body: unknown = await res
    .clone()
    .json()
    .catch(() => null);
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    body.error === ACCOUNT_BLOCKED
  );
}

export function useRequest() {
  const { protectedFetch, setUser } = useUser();

  return useCallback(
    async (method: string, path: string, body?: object) => {
      const res = await protectedFetch(`/api${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401 || (await isAccountBlocked(res))) {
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
