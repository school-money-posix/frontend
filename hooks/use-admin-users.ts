import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { AdminUserFilter, AdminUserPage } from "@/types/admin";

const PAGE_SIZE = 10;

export function useAdminUsers(
  search: string,
  filter: AdminUserFilter,
  page: number,
) {
  const request = useRequest();
  const [data, setData] = useState<AdminUserPage | null>(null);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String((page - 1) * PAGE_SIZE),
    });
    if (search) {
      params.set("search", search);
    }
    if (filter !== "all") {
      params.set("status", filter);
    }
    request("GET", `/admin/users?${params}`)
      .then((res) => res.json())
      .then((result: AdminUserPage) => {
        if (isCurrent) {
          setData(result);
          setHasError(false);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setHasError(true);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, search, filter, page, refreshKey]);

  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  return {
    users: data?.items,
    total: data?.total ?? 0,
    pageCount: Math.ceil((data?.total ?? 0) / PAGE_SIZE),
    hasError,
    reload,
  };
}
