import { parsePositiveInt } from "@/lib/format";
import {
  PART_CATEGORIES,
  PART_CONDITIONS,
  PART_CRITICALITIES,
  type PartCategory,
  type PartCondition,
  type PartCriticality,
  type PartListParams,
  type PartSortField,
  type SortOrder,
} from "@/types";
import {
  DEFAULT_PARTS_PAGE_SIZE,
  DEFAULT_PARTS_SEARCH,
  PART_SORT_FIELDS,
  PARTS_PAGE_SIZE_OPTIONS,
  type PartsSearchState,
} from "./constants";

export function validatePartsSearch(raw: Record<string, unknown>): PartsSearchState {
  const search = typeof raw.search === "string" ? raw.search : DEFAULT_PARTS_SEARCH.search;

  const category =
    typeof raw.category === "string" &&
    (PART_CATEGORIES as readonly string[]).includes(raw.category)
      ? (raw.category as PartCategory)
      : "all";

  const criticality =
    typeof raw.criticality === "string" &&
    (PART_CRITICALITIES as readonly string[]).includes(raw.criticality)
      ? (raw.criticality as PartCriticality)
      : "all";

  const condition =
    typeof raw.condition === "string" &&
    (PART_CONDITIONS as readonly string[]).includes(raw.condition)
      ? (raw.condition as PartCondition)
      : "all";

  const sortBy =
    typeof raw.sortBy === "string" && (PART_SORT_FIELDS as readonly string[]).includes(raw.sortBy)
      ? (raw.sortBy as PartSortField)
      : DEFAULT_PARTS_SEARCH.sortBy;

  const sortOrder: SortOrder =
    raw.sortOrder === "desc" || raw.sortOrder === "asc"
      ? raw.sortOrder
      : DEFAULT_PARTS_SEARCH.sortOrder;

  const page = parsePositiveInt(raw.page, DEFAULT_PARTS_SEARCH.page);

  const parsedPageSize = parsePositiveInt(raw.pageSize, DEFAULT_PARTS_PAGE_SIZE);
  const pageSize = (PARTS_PAGE_SIZE_OPTIONS as readonly number[]).includes(parsedPageSize)
    ? parsedPageSize
    : DEFAULT_PARTS_PAGE_SIZE;

  return {
    search,
    category,
    criticality,
    condition,
    sortBy,
    sortOrder,
    page,
    pageSize,
  };
}

export function hasActivePartsFilters(search: PartsSearchState): boolean {
  return (
    search.search.trim().length > 0 ||
    search.category !== DEFAULT_PARTS_SEARCH.category ||
    search.criticality !== DEFAULT_PARTS_SEARCH.criticality ||
    search.condition !== DEFAULT_PARTS_SEARCH.condition ||
    search.sortBy !== DEFAULT_PARTS_SEARCH.sortBy ||
    search.sortOrder !== DEFAULT_PARTS_SEARCH.sortOrder
  );
}

export function buildPartsQueryParams(search: PartsSearchState): PartListParams {
  return {
    search: search.search.trim() ? search.search.trim() : undefined,
    category: search.category,
    criticality: search.criticality,
    condition: search.condition,
    sortBy: search.sortBy,
    sortOrder: search.sortOrder,
    page: search.page,
    pageSize: search.pageSize,
  };
}

export function isPartSortField(key: string): key is PartSortField {
  return (PART_SORT_FIELDS as readonly string[]).includes(key);
}
