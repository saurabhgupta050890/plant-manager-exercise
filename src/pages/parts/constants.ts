import type { FilterSelectOption } from "@/components/FilterSelect";
import { formatEnumLabel } from "@/lib/format";
import {
  PART_CATEGORIES,
  PART_CONDITIONS,
  PART_CRITICALITIES,
  type PartCategory,
  type PartCondition,
  type PartCriticality,
  type PartSortField,
  type SortOrder,
} from "@/types";

export const PARTS_ROUTE_PATH = "/parts" as const;

export const PART_DETAILS_HASH_KEY = "partId";

export const DEFAULT_PARTS_PAGE_SIZE = 20;

export const PARTS_PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

export const PART_SORT_FIELDS: readonly PartSortField[] = [
  "name",
  "partNumber",
  "category",
  "criticality",
  "condition",
  "stockQuantity",
  "unitCost",
  "operatingHours",
  "updatedAt",
];

export const PART_CRITICALITY_FILTER_OPTIONS: readonly FilterSelectOption<
  PartCriticality | "all"
>[] = [
  { label: "All Criticalities", value: "all" },
  ...PART_CRITICALITIES.map((criticality) => ({
    label: formatEnumLabel(criticality),
    value: criticality,
  })),
];

export const PART_CONDITION_FILTER_OPTIONS: readonly FilterSelectOption<PartCondition | "all">[] = [
  { label: "All Conditions", value: "all" },
  ...PART_CONDITIONS.map((condition) => ({
    label: formatEnumLabel(condition),
    value: condition,
  })),
];

export const PART_CATEGORY_FILTER_OPTIONS: readonly FilterSelectOption<PartCategory | "all">[] = [
  { label: "All Categories", value: "all" },
  ...PART_CATEGORIES.map((category) => ({
    label: category,
    value: category,
  })),
];

export interface PartsSearchState {
  search: string;
  category: PartCategory | "all";
  criticality: PartCriticality | "all";
  condition: PartCondition | "all";
  sortBy: PartSortField;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
}

export const DEFAULT_PARTS_SEARCH: PartsSearchState = {
  search: "",
  category: "all",
  criticality: "all",
  condition: "all",
  sortBy: "criticality",
  sortOrder: "asc",
  page: 1,
  pageSize: DEFAULT_PARTS_PAGE_SIZE,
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
