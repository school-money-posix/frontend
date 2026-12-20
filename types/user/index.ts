export type Role = "user" | "admin";

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  payoutIban: string | null;
  role: Role;
};
