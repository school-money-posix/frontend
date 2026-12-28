import { useCallback } from "react";
import { useUser } from "@/contexts/userContext";

async function hasError(res: Response, error: string) {
  const body: unknown = await res
    .clone()
    .json()
    .catch(() => null);
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    body.error === error
  );
}

export async function isAccountBlocked(res: Response) {
  return res.status === 403 && hasError(res, "account is blocked");
}

export async function isClassBlocked(res: Response) {
  return res.status === 409 && hasError(res, "class is blocked");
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
