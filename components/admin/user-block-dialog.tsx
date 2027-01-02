import { BlockDialog } from "@/components/admin/block-dialog";
import { describeRole } from "@/lib/admin";
import { formatDate } from "@/lib/date";
import type { AdminUser } from "@/types/admin";

export function UserBlockDialog({
  user,
  onChanged,
}: {
  user: AdminUser;
  onChanged: () => void;
}) {
  const name = `${user.firstName} ${user.lastName}`;
  const path = `/admin/users/${user.id}`;

  if (user.block) {
    return (
      <BlockDialog
        action="unblock"
        path={path}
        noun="user"
        name={name}
        description="The user will get access to their account back and can use the app again."
        summary={[
          { label: "User", value: name },
          { label: "Email", value: user.email },
          { label: "Blocked", value: formatDate(user.block.blockedAt) },
        ]}
        notice={`Reason for the block: ${user.block.reason}`}
        onChanged={onChanged}
      />
    );
  }

  return (
    <BlockDialog
      action="block"
      path={path}
      noun="user"
      name={name}
      description="The user won't be able to log in or do anything until they are unblocked."
      summary={[
        { label: "User", value: name },
        { label: "Email", value: user.email },
        { label: "Role", value: describeRole(user) },
      ]}
      notice={
        user.role === "treasurer"
          ? "Open fundraisers run by this treasurer will be paused until they are unblocked."
          : undefined
      }
      onChanged={onChanged}
    />
  );
}
