import { parsePositiveInt } from "@/lib/format";
import {
  MACHINE_CATEGORIES,
  MACHINE_STATUSES,
  type MachineCategory,
  type MachineListParams,
  type MachineSortField,
  type MachineStatus,
  type SortOrder,
} from "@/types";
import {
  DEFAULT_MACHINES_PAGE_SIZE,
  DEFAULT_MACHINES_SEARCH,
  MACHINE_SORT_FIELDS,
  MACHINES_PAGE_SIZE_OPTIONS,
  type MachinesSearchState,
} from "./constants";

export function validateMachinesSearch(raw: Record<string, unknown>): MachinesSearchState {
  const search = typeof raw.search === "string" ? raw.search : DEFAULT_MACHINES_SEARCH.search;

  const category =
    typeof raw.category === "string" &&
    (MACHINE_CATEGORIES as readonly string[]).includes(raw.category)
      ? (raw.category as MachineCategory)
      : "all";

  const status =
    typeof raw.status === "string" && (MACHINE_STATUSES as readonly string[]).includes(raw.status)
      ? (raw.status as MachineStatus)
      : "all";

  const sortBy =
    typeof raw.sortBy === "string" &&
    (MACHINE_SORT_FIELDS as readonly string[]).includes(raw.sortBy)
      ? (raw.sortBy as MachineSortField)
      : DEFAULT_MACHINES_SEARCH.sortBy;

  const sortOrder: SortOrder =
    raw.sortOrder === "desc" || raw.sortOrder === "asc"
      ? raw.sortOrder
      : DEFAULT_MACHINES_SEARCH.sortOrder;

  const page = parsePositiveInt(raw.page, DEFAULT_MACHINES_SEARCH.page);

  const parsedPageSize = parsePositiveInt(raw.pageSize, DEFAULT_MACHINES_PAGE_SIZE);
  const pageSize = (MACHINES_PAGE_SIZE_OPTIONS as readonly number[]).includes(parsedPageSize)
    ? parsedPageSize
    : DEFAULT_MACHINES_PAGE_SIZE;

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

export function hasActiveMachinesFilters(search: MachinesSearchState): boolean {
  return (
    search.search.trim().length > 0 ||
    search.category !== DEFAULT_MACHINES_SEARCH.category ||
    search.status !== DEFAULT_MACHINES_SEARCH.status ||
    search.sortBy !== DEFAULT_MACHINES_SEARCH.sortBy ||
    search.sortOrder !== DEFAULT_MACHINES_SEARCH.sortOrder
  );
}

export function buildMachinesQueryParams(search: MachinesSearchState): MachineListParams {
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
