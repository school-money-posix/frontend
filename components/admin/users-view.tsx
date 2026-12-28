"use client";

import { AdminList } from "@/components/admin/admin-list";
import { UserRow } from "@/components/admin/user-row";
import type { AdminUser } from "@/types/admin";

export function UsersView() {
  return (
    <AdminList<AdminUser>
      path="/admin/users"
      title="Users"
      description="All registered parents and treasurers."
      noun={{ one: "user", many: "users" }}
      searchPlaceholder="Search by first name, last name or email…"
      filters={[
        { value: "active", label: "Active" },
        { value: "blocked", label: "Blocked" },
      ]}
      columns={[
        { label: "User" },
        { label: "Role", className: "max-lg:hidden" },
        { label: "Classes", className: "max-xl:hidden" },
        { label: "Registered", className: "max-xl:hidden" },
        { label: "Status", className: "max-lg:hidden" },
        { label: "Actions" },
      ]}
      renderRow={(user, reload) => (
        <UserRow key={user.id} user={user} onChanged={reload} />
      )}
    />
  );
}
