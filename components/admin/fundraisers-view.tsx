"use client";

import { AdminList } from "@/components/admin/admin-list";
import { FundraiserRow } from "@/components/admin/fundraiser-row";
import type { AdminFundraiser } from "@/types/admin";

export function FundraisersView() {
  return (
    <AdminList<AdminFundraiser>
      path="/admin/fundraisers"
      title="Fundraisers"
      description="All fundraisers run in the classes."
      noun={{ one: "fundraiser", many: "fundraisers" }}
      searchPlaceholder="Search by fundraiser or class…"
      filters={[
        { value: "open", label: "Active" },
        { value: "closed", label: "Closed" },
        { value: "blocked", label: "Blocked" },
      ]}
      columns={[
        { label: "Fundraiser" },
        { label: "Treasurer", className: "max-xl:hidden" },
        { label: "Collected", className: "max-lg:hidden" },
        { label: "Deadline", className: "max-xl:hidden" },
        { label: "Status", className: "max-lg:hidden" },
        { label: "Actions" },
      ]}
      renderRow={(fundraiser, reload) => (
        <FundraiserRow
          key={fundraiser.id}
          fundraiser={fundraiser}
          onChanged={reload}
        />
      )}
    />
  );
}
