import type { Person } from "@/types/user";

export type ClassPerson = Person & { id: number };

export type ClassDetails = {
  id: number;
  name: string;
  school: string;
  requiresApproval: boolean;
  isBlocked: boolean;
  isTreasurer: boolean;
  treasurer: ClassPerson;
  childrenCount: number;
  accessCode?: string;
  accessCodeGeneratedAt?: string;
};

export type ClassChild = ClassPerson & {
  birthDate: string;
  joinedAt: string | null;
  parents: (ClassPerson & { email: string })[];
};

export type JoinRequest = {
  child: ClassPerson;
  requestedBy: ClassPerson;
  requestedAt: string;
};
