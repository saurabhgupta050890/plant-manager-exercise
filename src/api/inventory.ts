import type {
  InventoryItem,
  InventoryItemDetails,
  InventoryListParams,
  PaginatedResponse,
} from "../types";
import { toQueryParams } from "./client";
import type { RequestOptions } from "./client";
import { getApiClient } from "./runtime";

export function getInventoryItems(
  params?: InventoryListParams,
  options?: RequestOptions,
): Promise<PaginatedResponse<InventoryItem>> {
  return getApiClient().get<PaginatedResponse<InventoryItem>>("/inventory", {
    ...options,
    params: toQueryParams(params),
  });
}

export function getInventoryItemById(
  id: string,
  options?: RequestOptions,
): Promise<InventoryItemDetails> {
  return getApiClient().get<InventoryItemDetails>(`/inventory/${encodeURIComponent(id)}`, options);
}
