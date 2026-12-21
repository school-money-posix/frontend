"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { Wallet } from "@/types/wallet";

type WalletContextValue = {
  wallet: Wallet | null;
  hasError: boolean;
  refreshKey: number;
  refresh: () => void;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const request = useRequest();
  const pathname = usePathname();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    request("GET", "/wallet")
      .then((res) => res.json())
      .then(setWallet)
      .catch(() => setHasError(true));
  }, [request, pathname, refreshKey]);

  return (
    <WalletContext value={{ wallet, hasError, refreshKey, refresh }}>
      {children}
    </WalletContext>
  );
}

export const useWallet = () => use(WalletContext)!;
