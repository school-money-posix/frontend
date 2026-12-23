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

export type AdminName = {
  id: number;
  firstName: string;
  lastName: string;
};

export type BlockRecord = {
  id: number;
  reason: string;
  blockedAt: string;
  blockedBy: AdminName;
  unblockReason: string | null;
  unblockedAt: string | null;
  unblockedBy: AdminName | null;
};

export type AdminUserDetails = Omit<AdminUser, "classes"> & {
  classes: { id: number; name: string; school: string; isTreasurer: boolean }[];
  children: (Person & {
    id: number;
    class: { id: number; name: string; status: "pending" | "active" } | null;
  })[];
  blocks: BlockRecord[];
};
