import type { AdminFundraiser, AdminUser } from "@/types/admin";

export function isBlockedIndirectly(fundraiser: AdminFundraiser) {
  return fundraiser.status === "blocked" && fundraiser.block === null;
}

export function describeRole(user: AdminUser) {
  const role = user.role === "treasurer" ? "Treasurer" : "Parent";
  if (user.classes.length === 0) {
    return role;
  }
  const classes = user.classes.length === 1 ? "class" : "classes";
  return `${role} · ${classes} ${user.classes.join(", ")}`;
}
