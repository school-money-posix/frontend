import type { ClassPerson } from "@/types/class";
import type { FundraiserStatus } from "@/types/fundraiser";
import type { Person } from "@/types/user";

export type AdminUserRole = "treasurer" | "parent";

export type AdminStatus = "active" | "blocked";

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
  status: AdminStatus;
  block: CurrentBlock | null;
};

export type AdminTreasurer = ClassPerson & { email: string };

export type AdminClass = {
  id: number;
  name: string;
  school: string;
  treasurer: AdminTreasurer;
  childrenCount: number;
  activeFundraisersCount: number;
  status: AdminStatus;
  block: CurrentBlock | null;
};

export type AdminFundraiser = {
  id: number;
  goal: string;
  class: { id: number; name: string; school: string };
  treasurer: AdminTreasurer;
  collectedAmount: number;
  targetAmount: number;
  endDate: string;
  status: FundraiserStatus;
  block: CurrentBlock | null;
};

export type AdminPage<Item> = {
  items: Item[];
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
