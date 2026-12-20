"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { Wallet } from "@/types/wallet";

type WalletContextValue = {
  wallet: Wallet | null;
  hasError: boolean;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const request = useRequest();
  const pathname = usePathname();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    request("GET", "/wallet")
      .then((res) => res.json())
      .then(setWallet)
      .catch(() => setHasError(true));
  }, [request, pathname]);

  return <WalletContext value={{ wallet, hasError }}>{children}</WalletContext>;
}

export const useWallet = () => use(WalletContext)!;
