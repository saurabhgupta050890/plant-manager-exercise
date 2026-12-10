import type { FilterSelectOption } from "@/components/FilterSelect";
import { formatEnumLabel } from "@/lib/format";
import {
  INVENTORY_CATEGORIES,
  INVENTORY_STATUSES,
  type InventoryCategory,
  type InventorySortField,
  type InventoryStatus,
  type PartCondition,
  type PartCriticality,
  type SortOrder,
} from "@/types";

export const INVENTORY_ROUTE_PATH = "/inventory" as const;

export const INVENTORY_DETAILS_HASH_KEY = "inventoryId";

export const DEFAULT_INVENTORY_PAGE_SIZE = 20;

export const INVENTORY_PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

export const INVENTORY_SORT_FIELDS: readonly InventorySortField[] = [
  "name",
  "sku",
  "category",
  "quantity",
  "unitCost",
  "status",
  "updatedAt",
];

export const INVENTORY_STATUS_FILTER_OPTIONS: readonly FilterSelectOption<
  InventoryStatus | "all"
>[] = [
  { label: "All Statuses", value: "all" },
  ...INVENTORY_STATUSES.map((status) => ({
    label: formatEnumLabel(status),
    value: status,
  })),
];

export const INVENTORY_CATEGORY_FILTER_OPTIONS: readonly FilterSelectOption<
  InventoryCategory | "all"
>[] = [
  { label: "All Categories", value: "all" },
  ...INVENTORY_CATEGORIES.map((category) => ({
    label: category,
    value: category,
  })),
];

export interface InventorySearchState {
  search: string;
  category: InventoryCategory | "all";
  status: InventoryStatus | "all";
  sortBy: InventorySortField;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
}

export const DEFAULT_INVENTORY_SEARCH: InventorySearchState = {
  search: "",
  category: "all",
  status: "all",
  sortBy: "updatedAt",
  sortOrder: "desc",
  page: 1,
  pageSize: DEFAULT_INVENTORY_PAGE_SIZE,
};

export const INVENTORY_STATUS_BADGE_VARIANT: Record<
  InventoryStatus,
  "destructive" | "secondary" | "outline"
> = {
  out_of_stock: "destructive",
  low_stock: "secondary",
  in_stock: "outline",
};

export const PART_CRITICALITY_BADGE_VARIANT: Record<
  PartCriticality,
  "destructive" | "default" | "secondary" | "outline"
> = {
  critical: "destructive",
  high: "default",
  medium: "secondary",
  low: "outline",
};

export const PART_CONDITION_BADGE_VARIANT: Record<
  PartCondition,
  "destructive" | "secondary" | "outline"
> = {
  failed: "destructive",
  needs_replacement: "destructive",
  worn: "secondary",
  healthy: "outline",
};
