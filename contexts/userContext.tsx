"use client";

import { createContext, use, useEffect, useState } from "react";
import type { LoginForm, SignupForm } from "@/types/auth/forms";
import type { User } from "@/types/user";

type UserContextValue = {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (form: LoginForm) => Promise<User>;
  signup: (form: SignupForm) => Promise<User>;
  logout: () => Promise<void>;
  protectedFetch: typeof protectedFetch;
};

const UserContext = createContext<UserContextValue | null>(null);

let pendingRefresh: Promise<boolean> | null = null;

function refreshTokens() {
  pendingRefresh ??= fetch("/auth/refresh", {
    method: "POST",
    credentials: "include",
  })
    .then((res) => res.ok)
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}

async function protectedFetch(
  input: string | URL | Request,
  init?: RequestInit,
) {
  const request = new Request(input, { ...init, credentials: "include" });
  const res = await fetch(request.clone());
  if (res.status !== 401) {
    return res;
  }
  const refreshed = await refreshTokens();
  if (!refreshed) {
    return res;
  }
  return fetch(request);
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    protectedFetch("/api/user/me")
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then(setUser)
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (form: LoginForm) => {
    const res = await fetch("/auth/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      throw res;
    }
    const user: User = await res.json();
    setUser(user);
    return user;
  };

  const signup = async (form: SignupForm) => {
    const res = await fetch("/auth/signup", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      throw res;
    }
    const user: User = await res.json();
    setUser(user);
    return user;
  };

  const logout = async () => {
    const res = await fetch("/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      throw res;
    }
    setUser(null);
  };

  return (
    <UserContext
      value={{
        user,
        isLoading,
        setUser,
        login,
        signup,
        logout,
        protectedFetch,
      }}
    >
      {children}
    </UserContext>
  );
}

export const useUser = () => use(UserContext)!;
