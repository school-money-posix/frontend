import { BlockDialog } from "@/components/admin/block-dialog";
import { formatDate } from "@/lib/date";
import type { AdminFundraiser } from "@/types/admin";

export function FundraiserBlockDialog({
  fundraiser,
  onChanged,
}: {
  fundraiser: AdminFundraiser;
  onChanged: () => void;
}) {
  const { goal, class: schoolClass, treasurer, status, block } = fundraiser;
  const path = `/admin/fundraisers/${fundraiser.id}`;
  const fundraiserRows = [
    { label: "Fundraiser", value: goal },
    { label: "Class", value: `${schoolClass.name} · ${schoolClass.school}` },
  ];

  if (block) {
    return (
      <BlockDialog
        action="unblock"
        path={path}
        noun="fundraiser"
        name={goal}
        description="Members will be able to pay, withdraw and make changes again, unless the class or its treasurer is blocked."
        summary={[
          ...fundraiserRows,
          { label: "Blocked", value: formatDate(block.blockedAt) },
        ]}
        notice={`Reason for the block: ${block.reason}`}
        onChanged={onChanged}
      />
    );
  }

  if (status !== "open") {
    return null;
  }

  return (
    <BlockDialog
      action="block"
      path={path}
      noun="fundraiser"
      name={goal}
      description="Members can still see the fundraiser, but can't pay, withdraw or change anything in it until it is unblocked."
      summary={[
        ...fundraiserRows,
        {
          label: "Treasurer",
          value: `${treasurer.firstName} ${treasurer.lastName}`,
        },
      ]}
      onChanged={onChanged}
    />
  );
}
