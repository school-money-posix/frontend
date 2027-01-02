import { useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";

type Loaded<T> = {
  path: string;
  data: T | null;
  status: "ok" | "not-found" | "error";
};

export function useResource<T>(path: string, refreshKey = 0) {
  const request = useRequest();
  const [loaded, setLoaded] = useState<Loaded<T>>();

  useEffect(() => {
    let isCurrent = true;

    request("GET", path)
      .then((res) => res.json())
      .then((data: T) => isCurrent && setLoaded({ path, data, status: "ok" }))
      .catch((error) => {
        if (isCurrent) {
          const status =
            error instanceof Response && error.status === 404
              ? "not-found"
              : "error";
          setLoaded({ path, data: null, status });
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, path, refreshKey]);

  return loaded?.path === path ? loaded : undefined;
}
