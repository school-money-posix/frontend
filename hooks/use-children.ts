import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { Child } from "@/types/child";

export function useChildren() {
  const request = useRequest();
  const [children, setChildren] = useState<Child[] | null>(null);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let isCurrent = true;

    const fetchChild = async (id: number): Promise<Child> => {
      const res = await request("GET", `/children/${id}`);
      return res.json();
    };

    request("GET", "/children")
      .then((res) => res.json())
      .then((list: Pick<Child, "id">[]) =>
        Promise.all(list.map(({ id }) => fetchChild(id))),
      )
      .then((result) => {
        if (isCurrent) {
          setChildren(result);
          setHasError(false);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setHasError(true);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, refreshKey]);

  return { children, hasError, reload };
}
