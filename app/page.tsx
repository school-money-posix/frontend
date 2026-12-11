"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@/contexts/userContext";

export default function Home() {
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-muted p-6">
      <div className="flex w-full max-w-100 flex-col gap-5 rounded-xl border bg-card p-8 text-card-foreground shadow-xs">
        <h1 className="text-2xl font-semibold">Cześć, {user.firstName}!</h1>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">ID</dt>
          <dd>{user.id}</dd>
          <dt className="text-muted-foreground">Imię</dt>
          <dd className="wrap-anywhere">{user.firstName}</dd>
          <dt className="text-muted-foreground">Nazwisko</dt>
          <dd className="wrap-anywhere">{user.lastName}</dd>
          <dt className="text-muted-foreground">E-mail</dt>
          <dd className="wrap-anywhere">{user.email}</dd>
          <dt className="text-muted-foreground">Avatar</dt>
          <dd className="wrap-anywhere">{user.avatarUrl ?? "brak"}</dd>
        </dl>
      </div>
    </main>
  );
}
