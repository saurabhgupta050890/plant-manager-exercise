import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { getInventoryItemById, getInventoryItems } from "../api";
import type { InventoryListParams } from "../types";
import { queryKeys } from "./keys";

export function inventoryListQueryOptions(params?: InventoryListParams) {
  return queryOptions({
    queryKey: queryKeys.inventory.list(params),
    queryFn: ({ signal }) => getInventoryItems(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function inventoryDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: queryKeys.inventory.detail(id),
    queryFn: ({ signal }) => getInventoryItemById(id, { signal }),
    enabled: Boolean(id),
  });
}

export function useInventoryItems(params?: InventoryListParams) {
  return useQuery(inventoryListQueryOptions(params));
}

export function useInventoryItem(id: string) {
  return useQuery(inventoryDetailQueryOptions(id));
}
