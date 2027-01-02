import { BlockDialog } from "@/components/admin/block-dialog";
import { formatDate } from "@/lib/date";
import type { AdminClass } from "@/types/admin";

export function ClassBlockDialog({
  schoolClass,
  onChanged,
}: {
  schoolClass: AdminClass;
  onChanged: () => void;
}) {
  const { treasurer, block } = schoolClass;
  const name = `Class ${schoolClass.name}`;
  const path = `/admin/classes/${schoolClass.id}`;

  if (block) {
    return (
      <BlockDialog
        action="unblock"
        path={path}
        noun="class"
        name={name}
        description="Members will be able to make changes in the class again. Fundraisers blocked separately stay blocked."
        summary={[
          { label: "Class", value: schoolClass.name },
          { label: "School", value: schoolClass.school },
          { label: "Blocked", value: formatDate(block.blockedAt) },
        ]}
        notice={`Reason for the block: ${block.reason}`}
        onChanged={onChanged}
      />
    );
  }

  return (
    <BlockDialog
      action="block"
      path={path}
      noun="class"
      name={name}
      description="Members can still see the class and use its chat, but can't change anything in it until it is unblocked."
      summary={[
        { label: "Class", value: schoolClass.name },
        { label: "School", value: schoolClass.school },
        {
          label: "Treasurer",
          value: `${treasurer.firstName} ${treasurer.lastName}`,
        },
      ]}
      notice={
        schoolClass.activeFundraisersCount > 0
          ? "Open fundraisers of this class will be paused until it is unblocked."
          : undefined
      }
      onChanged={onChanged}
    />
  );
}
