import { useState } from "react";
import { CurrentBlockInfo } from "@/components/admin/current-block-info";
import { StatusBadge } from "@/components/admin/status-badge";
import { UserBlockDialog } from "@/components/admin/user-block-dialog";
import { UserAvatar } from "@/components/user-avatar";
import { useResource } from "@/hooks/use-resource";
import type { AdminTreasurer, AdminUserDetails } from "@/types/admin";

export function TreasurerAccount({
  treasurer,
  onChanged,
}: {
  treasurer: AdminTreasurer;
  onChanged: () => void;
}) {
  const [refreshKey, setRefreshKey] = useState(0);
  const loaded = useResource<AdminUserDetails>(
    `/admin/users/${treasurer.id}`,
    refreshKey,
  );
  const account = loaded?.data;

  const reloadAccount = () => {
    setRefreshKey((key) => key + 1);
    onChanged();
  };

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">Treasurer&apos;s account</h3>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar person={treasurer} />
          <div className="flex min-w-0 flex-col">
            <span className="font-medium wrap-anywhere">
              {treasurer.firstName} {treasurer.lastName}
            </span>
            <span className="text-xs text-muted-foreground wrap-anywhere">
              {treasurer.email}
            </span>
          </div>
        </div>
        {account && (
          <div className="flex items-center gap-2">
            <StatusBadge status={account.status} />
            <UserBlockDialog
              user={{
                ...account,
                classes: account.classes.map(({ name }) => name),
              }}
              onChanged={reloadAccount}
            />
          </div>
        )}
      </div>
      {!loaded && (
        <p className="text-sm text-muted-foreground">
          Loading the account status…
        </p>
      )}
      {loaded && !account && (
        <p role="alert" className="text-sm text-destructive">
          Couldn&apos;t load the account status. Please try again.
        </p>
      )}
      {account?.block && <CurrentBlockInfo block={account.block} />}
    </section>
  );
}
