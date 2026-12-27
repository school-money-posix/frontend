import { DownloadSimpleIcon, FileTextIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRequest } from "@/hooks/use-request";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";
import { saveFile } from "@/lib/file";
import type { Invoice } from "@/types/fundraiser";
import { INVOICE_EXTENSIONS } from "@/types/fundraiser/forms";

export function InvoicesCard({
  fundraiserId,
  invoices,
}: {
  fundraiserId: number;
  invoices: Invoice[];
}) {
  return (
    <Card className="gap-4 px-6">
      <h2 className="text-base font-medium">Invoices</h2>
      {invoices.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No invoices yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {invoices.map((invoice) => (
            <InvoiceRow
              key={invoice.id}
              fundraiserId={fundraiserId}
              invoice={invoice}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}

function InvoiceRow({
  fundraiserId,
  invoice,
}: {
  fundraiserId: number;
  invoice: Invoice;
}) {
  const request = useRequest();
  const [isDownloading, setIsDownloading] = useState(false);
  const { id, description, amount, date } = invoice;

  const download = async () => {
    setIsDownloading(true);
    try {
      const res = await request(
        "GET",
        `/fundraisers/${fundraiserId}/invoices/${id}/download-url`,
      );
      const { downloadUrl } = await res.json();
      const file = await fetch(downloadUrl);
      if (!file.ok) {
        throw file;
      }
      const blob = await file.blob();
      saveFile(blob, `${description}.${INVOICE_EXTENSIONS[blob.type]}`);
    } catch {
      toast.error("Couldn't download the invoice. Please try again.");
    }
    setIsDownloading(false);
  };

  return (
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <FileTextIcon className="size-4" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium wrap-anywhere">{description}</span>
        <span className="text-xs text-muted-foreground">
          {formatCoinsToAmount(amount)} · {formatDate(date)}
        </span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={isDownloading}
        aria-label={`Download invoice ${description}`}
        className="text-muted-foreground"
        onClick={download}
      >
        <DownloadSimpleIcon />
      </Button>
    </li>
  );
}
