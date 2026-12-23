import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { Fundraiser, FundraiserDetails } from "@/types/fundraiser";

export type ClassFundraisers =
  | { classId: number; status: "ready"; fundraisers: FundraiserDetails[] }
  | { classId: number; status: "error" };

export function useClassFundraisers(classId: number) {
  const request = useRequest();
  const [state, setState] = useState<ClassFundraisers>();
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let isCurrent = true;

    const get = async <T>(path: string): Promise<T> => {
      const res = await request("GET", path);
      return res.json();
    };

    const load = async () => {
      const list = await get<Fundraiser[]>("/fundraisers");
      return Promise.all(
        list
          .filter((fundraiser) => fundraiser.class.id === classId)
          .map(({ id }) => get<FundraiserDetails>(`/fundraisers/${id}`)),
      );
    };

    load()
      .then((fundraisers) => {
        if (isCurrent) {
          setState({ classId, status: "ready", fundraisers });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setState({ classId, status: "error" });
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, classId, refreshKey]);

  return { state: state?.classId === classId ? state : undefined, reload };
}
