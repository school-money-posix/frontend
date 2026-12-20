"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/loading-screen";
import { useUser } from "@/contexts/userContext";

const authPages = ["/login", "/signup"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = authPages.includes(pathname);

  let redirectTo: string | null = null;
  if (!isLoading && user && isAuthPage) {
    redirectTo = "/";
  }
  if (!isLoading && !user && !isAuthPage) {
    redirectTo = "/login";
  }

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  if (isLoading || redirectTo) {
    return <LoadingScreen className={isAuthPage ? "bg-muted" : undefined} />;
  }
  return children;
}
