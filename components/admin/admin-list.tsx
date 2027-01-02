import { SearchInput } from "@/components/search-input";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminList } from "@/hooks/use-admin-list";
import { cn } from "@/lib/utils";

export function AdminList<Item>({
  path,
  title,
  description,
  action,
  noun,
  searchPlaceholder,
  filters,
  columns,
  renderRow,
}: {
  path: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  noun: { one: string; many: string };
  searchPlaceholder: string;
  filters: { value: string; label: string }[];
  columns: { label: string; className?: string }[];
  renderRow: (item: Item, reload: () => void) => React.ReactNode;
}) {
  const {
    query,
    setQuery,
    status,
    changeStatus,
    page,
    setPage,
    pageCount,
    items,
    total,
    hasError,
    reload,
  } = useAdminList<Item>(path);

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {action}
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          aria-label={`Search ${noun.many}`}
          placeholder={searchPlaceholder}
          maxLength={100}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full max-w-sm"
        />
        <Tabs value={status} onValueChange={changeStatus}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {filters.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {hasError ? (
        <p role="alert" className="text-sm text-destructive">
          Something went wrong. Please try again.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <Card className="py-0">
            <Table aria-busy={!items}>
              <TableHeader className="bg-muted text-xs">
                <TableRow>
                  {columns.map(({ label, className }) => (
                    <TableHead
                      key={label}
                      className={cn(
                        "h-8 text-muted-foreground first:pl-4 last:pr-4 last:text-right",
                        className,
                      )}
                    >
                      {label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {items?.map((item) => renderRow(item, reload))}
                {items?.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="p-6 text-center text-muted-foreground"
                    >
                      No {noun.many} found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
          {total > 0 && (
            <p className="text-sm text-muted-foreground">
              {total} {total === 1 ? noun.one : noun.many}
            </p>
          )}
          {pageCount > 1 && (
            <TablePagination
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </main>
  );
}
