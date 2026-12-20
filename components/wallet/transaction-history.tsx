import { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransactionRow } from "@/components/wallet/transaction-row";
import { useTransactions } from "@/hooks/use-transactions";
import type { TransactionFilter } from "@/types/wallet";

export function TransactionHistory() {
  const [filter, setFilter] = useState<TransactionFilter>("all");
  const [page, setPage] = useState(1);
  const { transactions, pageCount, hasError } = useTransactions(filter, page);

  const handleFilterChange = (value: string) => {
    setFilter(value as TransactionFilter);
    setPage(1);
  };

  return (
    <Tabs
      value={filter}
      onValueChange={handleFilterChange}
      className="flex-1 gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Transaction history</h2>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="in">Income</TabsTrigger>
          <TabsTrigger value="out">Expenses</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value={filter} className="flex flex-col gap-3">
        {hasError ? (
          <p role="alert" className="text-destructive">
            Something went wrong. Please try again.
          </p>
        ) : (
          <Card className="py-0">
            <Table aria-busy={!transactions}>
              <TableHeader className="bg-muted text-xs">
                <TableRow>
                  <TableHead className="h-8 pl-4 text-muted-foreground">
                    Description
                  </TableHead>
                  <TableHead className="h-8 text-muted-foreground max-md:hidden xl:w-44">
                    Date
                  </TableHead>
                  <TableHead className="h-8 text-muted-foreground max-md:hidden xl:w-39">
                    Status
                  </TableHead>
                  <TableHead className="h-8 pr-4 text-right text-muted-foreground xl:w-41">
                    Amount
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions?.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}
                {transactions?.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="p-6 text-center text-muted-foreground"
                    >
                      No transactions
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        )}
        {pageCount > 1 && (
          <TablePagination
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
