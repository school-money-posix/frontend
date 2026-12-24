export type Role = "user" | "admin";

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  externalIban: string | null;
  role: Role;
};

export type Person = Pick<User, "firstName" | "lastName" | "avatarUrl">;
