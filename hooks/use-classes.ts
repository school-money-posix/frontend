import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { ClassSummary } from "@/types/class/list";

export function useClasses() {
  const request = useRequest();
  const [classes, setClasses] = useState<ClassSummary[] | null>(null);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let isCurrent = true;

    request("GET", "/classes")
      .then((res) => res.json())
      .then((list: ClassSummary[]) => {
        if (isCurrent) {
          setClasses(list);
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

  return { classes, hasError, reload };
}
