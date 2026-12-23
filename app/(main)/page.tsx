"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@/contexts/userContext";

export default function Home() {
  const { user } = useUser();
  const router = useRouter();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (isAdmin) {
      router.replace("/admin/users");
    }
  }, [isAdmin, router]);

  if (!user || isAdmin) {
    return null;
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6">
      <div className="flex w-full max-w-100 flex-col gap-5 rounded-xl border bg-card p-8 text-card-foreground shadow-xs">
        <h1 className="text-2xl font-semibold">Hi, {user.firstName}!</h1>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">ID</dt>
          <dd>{user.id}</dd>
          <dt className="text-muted-foreground">First name</dt>
          <dd className="wrap-anywhere">{user.firstName}</dd>
          <dt className="text-muted-foreground">Last name</dt>
          <dd className="wrap-anywhere">{user.lastName}</dd>
          <dt className="text-muted-foreground">Email</dt>
          <dd className="wrap-anywhere">{user.email}</dd>
          <dt className="text-muted-foreground">Avatar</dt>
          <dd className="wrap-anywhere">{user.avatarUrl ?? "none"}</dd>
        </dl>
      </div>
    </main>
  );
}
