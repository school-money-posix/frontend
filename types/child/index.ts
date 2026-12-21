import type { Person } from "@/types/user";

export type ChildClass = {
  id: number;
  name: string;
  school: string;
  status: "pending" | "active";
};

export type Parent = Person & {
  id: number;
};

export type Child = Person & {
  id: number;
  birthDate: string;
  class: ChildClass | null;
  parents: Parent[];
};
