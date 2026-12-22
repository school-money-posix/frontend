"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { BlockUserDialog } from "@/components/admin/block-user-dialog";
import { UnblockUserDialog } from "@/components/admin/unblock-user-dialog";
import { UserDetailsDialog } from "@/components/admin/user-details-dialog";
import { UserRow } from "@/components/admin/user-row";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminUsers } from "@/hooks/use-admin-users";
import type { AdminUserFilter } from "@/types/admin";

const SEARCH_DELAY_MS = 300;

export function UsersView() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AdminUserFilter>("all");
  const [page, setPage] = useState(1);
  const { users, total, pageCount, hasError, reload } = useAdminUsers(
    search,
    filter,
    page,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const handleFilterChange = (value: string) => {
    setFilter(value as AdminUserFilter);
    setPage(1);
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="text-sm text-muted-foreground">
          All registered parents and treasurers.
        </p>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search users"
            placeholder="Search by first name, last name or email…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9 shadow-none"
          />
        </div>
        <Tabs value={filter} onValueChange={handleFilterChange}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="blocked">Blocked</TabsTrigger>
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
            <Table aria-busy={!users}>
              <TableHeader className="bg-muted text-xs">
                <TableRow>
                  <TableHead className="h-8 pl-4 text-muted-foreground">
                    User
                  </TableHead>
                  <TableHead className="h-8 text-muted-foreground max-md:hidden">
                    Role
                  </TableHead>
                  <TableHead className="h-8 text-muted-foreground max-lg:hidden">
                    Classes
                  </TableHead>
                  <TableHead className="h-8 text-muted-foreground max-lg:hidden">
                    Registered
                  </TableHead>
                  <TableHead className="h-8 text-muted-foreground max-md:hidden">
                    Status
                  </TableHead>
                  <TableHead className="h-8 pr-4 text-right text-muted-foreground">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    actions={
                      <>
                        <UserDetailsDialog user={user} />
                        {user.block ? (
                          <UnblockUserDialog
                            user={user}
                            block={user.block}
                            onChanged={reload}
                          />
                        ) : (
                          <BlockUserDialog user={user} onChanged={reload} />
                        )}
                      </>
                    }
                  />
                ))}
                {users?.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="p-6 text-center text-muted-foreground"
                    >
                      No users found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
          {users && total > 0 && (
            <p className="text-sm text-muted-foreground">
              {total === 1 ? "1 user" : `${total} users`}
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
