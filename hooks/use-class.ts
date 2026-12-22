import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { ClassChild, ClassDetails, JoinRequest } from "@/types/class";

type ClassData = {
  details: ClassDetails;
  children: ClassChild[];
  joinRequests: JoinRequest[];
};

type State =
  | { classId: number; status: "ready"; data: ClassData }
  | { classId: number; status: "not-found" }
  | { classId: number; status: "error" };

export function useClass(classId: number) {
  const request = useRequest();
  const [state, setState] = useState<State>();
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let isCurrent = true;

    const get = async <T>(path: string): Promise<T> => {
      const res = await request("GET", `/classes/${classId}${path}`);
      return res.json();
    };

    const load = async (): Promise<ClassData> => {
      const details = await get<ClassDetails>("");
      const [children, joinRequests] = await Promise.all([
        get<ClassChild[]>("/children"),
        details.isTreasurer ? get<JoinRequest[]>("/join-requests") : [],
      ]);
      return { details, children, joinRequests };
    };

    load()
      .then((data) => {
        if (isCurrent) {
          setState({ classId, status: "ready", data });
        }
      })
      .catch((error) => {
        if (isCurrent) {
          const isMissing = error instanceof Response && error.status === 404;
          setState(
            isMissing
              ? { classId, status: "not-found" }
              : { classId, status: "error" },
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, classId, refreshKey]);

  return { state: state?.classId === classId ? state : undefined, reload };
}
