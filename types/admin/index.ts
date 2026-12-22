import type { Person } from "@/types/user";

export type AdminUserRole = "treasurer" | "parent";

export type AdminUserStatus = "active" | "blocked";

export type AdminUserFilter = "all" | AdminUserStatus;

export type CurrentBlock = {
  blockedAt: string;
  reason: string;
};

export type AdminUser = Person & {
  id: number;
  email: string;
  role: AdminUserRole;
  classes: string[];
  registeredAt: string;
  status: AdminUserStatus;
  block: CurrentBlock | null;
};

export type AdminUserPage = {
  items: AdminUser[];
  total: number;
};
