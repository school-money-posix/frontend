"use client";

import { DownloadSimpleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRequest } from "@/hooks/use-request";
import { getFileName, saveFile } from "@/lib/file";

export function DownloadReportButton({
  path,
  label = "Download report",
}: {
  path: string;
  label?: string;
}) {
  const request = useRequest();
  const [isDownloading, setIsDownloading] = useState(false);

  const download = async () => {
    setIsDownloading(true);
    try {
      const res = await request("GET", path);
      saveFile(await res.blob(), getFileName(res));
    } catch {
      toast.error("Couldn't download the report. Please try again.");
    }
    setIsDownloading(false);
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isDownloading}
      className="px-4"
      onClick={download}
    >
      <DownloadSimpleIcon />
      {label}
    </Button>
  );
}
