import type { PaginatedResponse, SortOrder } from "../../types";
import type { QueryParams } from "../client";

export function paginate<T>(items: readonly T[], page = 1, pageSize = 20): PaginatedResponse<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export function matchesSearch(
  fields: readonly (string | null | undefined)[],
  search?: string,
): boolean {
  const normalized = search?.trim().toLowerCase();
  if (!normalized) {
    return true;
  }
  return fields.some(
    (field) => typeof field === "string" && field.toLowerCase().includes(normalized),
  );
}

export function compareValues(
  a: string | number,
  b: string | number,
  order: SortOrder = "asc",
): number {
  let result: number;
  if (typeof a === "number" && typeof b === "number") {
    result = a - b;
  } else {
    result = String(a).localeCompare(String(b), undefined, {
      numeric: true,
      sensitivity: "base",
    });
  }
  return order === "desc" ? -result : result;
}

export function getStringParam(params: QueryParams | undefined, key: string): string | undefined {
  const value = params?.[key];
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return undefined;
}

export function getNumberParam(params: QueryParams | undefined, key: string): number | undefined {
  const value = params?.[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return undefined;
}
