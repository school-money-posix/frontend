import type { Person } from "@/types/user";

export type ClassSummary = {
  id: number;
  name: string;
  school: string;
  isBlocked: boolean;
  isTreasurer: boolean;
  childrenCount: number;
  myChildren: (Person & { id: number; status: "pending" | "active" })[];
};
