export function UserSummary({
  rows,
}: {
  rows: { label: string; value: string }[];
}) {
  return (
    <dl className="flex flex-col gap-2 rounded-lg border p-4 text-sm">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-medium wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
