import { parsePositiveInt } from "@/lib/format";
import {
  INVENTORY_CATEGORIES,
  INVENTORY_STATUSES,
  type InventoryCategory,
  type InventoryListParams,
  type InventorySortField,
  type InventoryStatus,
  type SortOrder,
} from "@/types";
import {
  DEFAULT_INVENTORY_PAGE_SIZE,
  DEFAULT_INVENTORY_SEARCH,
  INVENTORY_PAGE_SIZE_OPTIONS,
  INVENTORY_SORT_FIELDS,
  type InventorySearchState,
} from "./constants";

export function validateInventorySearch(raw: Record<string, unknown>): InventorySearchState {
  const search = typeof raw.search === "string" ? raw.search : DEFAULT_INVENTORY_SEARCH.search;

  const category =
    typeof raw.category === "string" &&
    (INVENTORY_CATEGORIES as readonly string[]).includes(raw.category)
      ? (raw.category as InventoryCategory)
      : "all";

  const status =
    typeof raw.status === "string" && (INVENTORY_STATUSES as readonly string[]).includes(raw.status)
      ? (raw.status as InventoryStatus)
      : "all";

  const sortBy =
    typeof raw.sortBy === "string" &&
    (INVENTORY_SORT_FIELDS as readonly string[]).includes(raw.sortBy)
      ? (raw.sortBy as InventorySortField)
      : DEFAULT_INVENTORY_SEARCH.sortBy;

  const sortOrder: SortOrder =
    raw.sortOrder === "desc" || raw.sortOrder === "asc"
      ? raw.sortOrder
      : DEFAULT_INVENTORY_SEARCH.sortOrder;

  const page = parsePositiveInt(raw.page, DEFAULT_INVENTORY_SEARCH.page);

  const parsedPageSize = parsePositiveInt(raw.pageSize, DEFAULT_INVENTORY_PAGE_SIZE);
  const pageSize = (INVENTORY_PAGE_SIZE_OPTIONS as readonly number[]).includes(parsedPageSize)
    ? parsedPageSize
    : DEFAULT_INVENTORY_PAGE_SIZE;

  return {
    search,
    category,
    status,
    sortBy,
    sortOrder,
    page,
    pageSize,
  };
}

export function hasActiveInventoryFilters(search: InventorySearchState): boolean {
  return (
    search.search.trim().length > 0 ||
    search.category !== DEFAULT_INVENTORY_SEARCH.category ||
    search.status !== DEFAULT_INVENTORY_SEARCH.status ||
    search.sortBy !== DEFAULT_INVENTORY_SEARCH.sortBy ||
    search.sortOrder !== DEFAULT_INVENTORY_SEARCH.sortOrder
  );
}

export function buildInventoryQueryParams(search: InventorySearchState): InventoryListParams {
  return {
    search: search.search.trim() ? search.search.trim() : undefined,
    category: search.category,
    status: search.status,
    sortBy: search.sortBy,
    sortOrder: search.sortOrder,
    page: search.page,
    pageSize: search.pageSize,
  };
}

export function isInventorySortField(key: string): key is InventorySortField {
  return (INVENTORY_SORT_FIELDS as readonly string[]).includes(key);
}
