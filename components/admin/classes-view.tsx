"use client";

import { AdminList } from "@/components/admin/admin-list";
import { ClassRow } from "@/components/admin/class-row";
import { DownloadReportButton } from "@/components/download-report-button";
import type { AdminClass } from "@/types/admin";

export function ClassesView() {
  return (
    <AdminList<AdminClass>
      path="/admin/classes"
      title="Classes and treasurers"
      description="All classes and their treasurers."
      action={
        <DownloadReportButton
          path="/admin/report"
          label="Download system report"
        />
      }
      noun={{ one: "class", many: "classes" }}
      searchPlaceholder="Search by class, school or treasurer…"
      filters={[
        { value: "active", label: "Active" },
        { value: "blocked", label: "Blocked" },
      ]}
      columns={[
        { label: "Class" },
        { label: "Treasurer", className: "w-1/4 max-md:hidden" },
        { label: "Children", className: "max-lg:hidden" },
        { label: "Active fundraisers", className: "max-lg:hidden" },
        { label: "Status", className: "max-md:hidden" },
        { label: "Actions" },
      ]}
      renderRow={(schoolClass, reload) => (
        <ClassRow
          key={schoolClass.id}
          schoolClass={schoolClass}
          onChanged={reload}
        />
      )}
    />
  );
}
