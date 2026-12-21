import { useEffect, useState } from "react";
import { useWallet } from "@/contexts/walletContext";
import { useRequest } from "@/hooks/use-request";
import type { TransactionFilter, TransactionPage } from "@/types/wallet";

const PAGE_SIZE = 10;

export function useTransactions(filter: TransactionFilter, page: number) {
  const request = useRequest();
  const { refreshKey } = useWallet();
  const [data, setData] = useState<TransactionPage | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String((page - 1) * PAGE_SIZE),
    });
    if (filter !== "all") {
      params.set("direction", filter);
    }
    request("GET", `/wallet/transactions?${params}`)
      .then((res) => res.json())
      .then((result: TransactionPage) => {
        if (isCurrent) {
          setData(result);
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
  }, [request, filter, page, refreshKey]);

  return {
    transactions: data?.items,
    pageCount: Math.ceil((data?.total ?? 0) / PAGE_SIZE),
    hasError,
  };
}
