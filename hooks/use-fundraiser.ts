import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { ClassChild } from "@/types/class";
import type {
  FundraiserDetails,
  Invoice,
  Payment,
  Payout,
} from "@/types/fundraiser";

type FundraiserData = {
  fundraiser: FundraiserDetails;
  payments: Payment[];
  payouts: Payout[];
  invoices: Invoice[];
  classChildren: ClassChild[];
};

type State =
  | { fundraiserId: number; status: "ready"; data: FundraiserData }
  | { fundraiserId: number; status: "not-found" }
  | { fundraiserId: number; status: "error" };

export function useFundraiser(fundraiserId: number) {
  const request = useRequest();
  const [state, setState] = useState<State>();
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let isCurrent = true;

    const get = async <T>(path: string): Promise<T> => {
      const res = await request("GET", path);
      return res.json();
    };

    const load = async (): Promise<FundraiserData> => {
      const fundraiser = await get<FundraiserDetails>(
        `/fundraisers/${fundraiserId}`,
      );
      const [payments, payouts, invoices, classChildren] = await Promise.all([
        get<Payment[]>(`/fundraisers/${fundraiserId}/payments`),
        get<Payout[]>(`/fundraisers/${fundraiserId}/payouts`),
        get<Invoice[]>(`/fundraisers/${fundraiserId}/invoices`),
        get<ClassChild[]>(`/classes/${fundraiser.class.id}/children`),
      ]);
      return { fundraiser, payments, payouts, invoices, classChildren };
    };

    load()
      .then((data) => {
        if (isCurrent) {
          setState({ fundraiserId, status: "ready", data });
        }
      })
      .catch((error) => {
        if (isCurrent) {
          const isMissing = error instanceof Response && error.status === 404;
          setState(
            isMissing
              ? { fundraiserId, status: "not-found" }
              : { fundraiserId, status: "error" },
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, fundraiserId, refreshKey]);

  return {
    state: state?.fundraiserId === fundraiserId ? state : undefined,
    reload,
  };
}
