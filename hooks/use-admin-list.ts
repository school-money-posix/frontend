import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { AdminPage } from "@/types/admin";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;

export function useAdminList<Item>(path: string) {
  const request = useRequest();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminPage<Item> | null>(null);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let isCurrent = true;
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String((page - 1) * PAGE_SIZE),
    });
    if (search) {
      params.set("search", search);
    }
    if (status !== "all") {
      params.set("status", status);
    }
    request("GET", `${path}?${params}`)
      .then((res) => res.json())
      .then((result: AdminPage<Item>) => {
        if (!isCurrent) {
          return;
        }
        const lastPage = Math.max(Math.ceil(result.total / PAGE_SIZE), 1);
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setData(result);
        setHasError(false);
      })
      .catch(() => {
        if (isCurrent) {
          setHasError(true);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, path, search, status, page, refreshKey]);

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const total = data?.total ?? 0;

  return {
    query,
    setQuery,
    status,
    changeStatus,
    page,
    setPage,
    pageCount: Math.ceil(total / PAGE_SIZE),
    items: data?.items,
    total,
    hasError,
    reload,
  };
}
