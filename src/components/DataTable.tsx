import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InboxIcon,
  RefreshCwIcon,
} from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { TableRowsSkeleton } from "@/components/skeleton/TableSkeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface ColumnDef<T> {
  key: string;
  header: string;
  accessor?: keyof T;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  sorter?: (a: T, b: T) => number;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T extends { id: string }> {
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  error?: string | Error | null;
  onRetry?: () => void;
  page?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange?: (key: string, order: "asc" | "desc") => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterSlot?: ReactNode;
  selectedIds?: ReadonlySet<string>;
  onSelectionChange?: (selectedIds: Set<string>) => void;
  onRowClick?: (row: T) => void;
  messages?: {
    loading?: string;
    error?: string;
    empty?: string;
  };
  className?: string;
}

function toComparableString(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  if (value instanceof Date) return value.toISOString();
  return JSON.stringify(value);
}

function defaultCompareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return toComparableString(a).localeCompare(toComparableString(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function getSortValue<T>(row: T, column: ColumnDef<T>): unknown {
  const field = column.accessor ?? (column.key as keyof T);
  return row[field];
}

function getErrorText(error: string | Error | null | undefined, fallback?: string): string {
  if (fallback) return fallback;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  if (typeof error === "string" && error.trim().length > 0) return error;
  return "Failed to load records.";
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  loading = false,
  error = null,
  onRetry,
  page = 1,
  pageSize = 20,
  totalCount,
  onPageChange,
  sortBy: controlledSortBy,
  sortOrder: controlledSortOrder,
  onSortChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filterSlot,
  selectedIds,
  onSelectionChange,
  onRowClick,
  messages,
  className,
}: DataTableProps<T>) {
  const [internalSort, setInternalSort] = useState<{
    key: string;
    order: "asc" | "desc";
  } | null>(null);

  const isControlledSort = controlledSortBy !== undefined && onSortChange !== undefined;
  const activeSortBy = isControlledSort ? controlledSortBy : internalSort?.key;
  const activeSortOrder = isControlledSort
    ? (controlledSortOrder ?? "asc")
    : (internalSort?.order ?? "asc");

  const sortedData = useMemo(() => {
    if (isControlledSort || !activeSortBy) {
      return data;
    }
    const column = columns.find((col) => col.key === activeSortBy);
    if (!column) {
      return data;
    }

    const direction = activeSortOrder === "asc" ? 1 : -1;
    return data.toSorted((a, b) => {
      if (column.sorter) {
        return column.sorter(a, b) * direction;
      }
      return defaultCompareValues(getSortValue(a, column), getSortValue(b, column)) * direction;
    });
  }, [activeSortBy, activeSortOrder, columns, data, isControlledSort]);

  const handleSortClick = (column: ColumnDef<T>) => {
    if (!column.sortable) return;
    const nextOrder: "asc" | "desc" =
      activeSortBy === column.key && activeSortOrder === "asc" ? "desc" : "asc";

    if (onSortChange) {
      onSortChange(column.key, nextOrder);
    } else {
      setInternalSort({ key: column.key, order: nextOrder });
    }
  };

  const showSelection = onSelectionChange !== undefined;
  const totalColumns = columns.length + (showSelection ? 1 : 0);

  const allSelected =
    showSelection &&
    sortedData.length > 0 &&
    sortedData.every((row) => selectedIds?.has(row.id) ?? false);

  const someSelected =
    showSelection && !allSelected && sortedData.some((row) => selectedIds?.has(row.id) ?? false);

  const handleToggleAll = (checked: boolean) => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (checked) {
      for (const row of sortedData) {
        next.add(row.id);
      }
    } else {
      for (const row of sortedData) {
        next.delete(row.id);
      }
    }
    onSelectionChange(next);
  };

  const handleToggleRow = (id: string, checked: boolean) => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    onSelectionChange(next);
  };

  const resolvedTotal = totalCount ?? data.length;
  const totalPages = Math.max(1, Math.ceil(resolvedTotal / pageSize));
  const showPagination = Boolean(onPageChange) && resolvedTotal > pageSize;
  const rangeStart = resolvedTotal === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(resolvedTotal, page * pageSize);

  const hasToolbar = Boolean(onSearchChange || filterSlot);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {hasToolbar ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {onSearchChange ? (
            <Input
              type="search"
              value={searchValue ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              className="sm:max-w-xs"
            />
          ) : (
            <div />
          )}
          {filterSlot ? (
            <div className="flex flex-wrap items-center gap-2">{filterSlot}</div>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <Empty className="border border-dashed p-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertTriangleIcon className="text-destructive" />
            </EmptyMedia>
            <EmptyTitle className="text-base">Unable to load table</EmptyTitle>
            <EmptyDescription>{getErrorText(error, messages?.error)}</EmptyDescription>
          </EmptyHeader>
          {onRetry ? (
            <EmptyContent>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCwIcon data-icon="inline-start" />
                Retry
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {showSelection ? (
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Select all rows"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onCheckedChange={handleToggleAll}
                  />
                </TableHead>
              ) : null}
              {columns.map((column) => {
                const isSorted = activeSortBy === column.key;
                const SortIcon = !isSorted
                  ? ArrowUpDownIcon
                  : activeSortOrder === "asc"
                    ? ArrowUpIcon
                    : ArrowDownIcon;

                return (
                  <TableHead key={column.key} className={column.headerClassName}>
                    {column.sortable ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-2 h-7 px-2 font-medium text-foreground"
                        onClick={() => handleSortClick(column)}
                      >
                        <span>{column.header}</span>
                        <SortIcon data-icon="inline-end" className="text-muted-foreground" />
                      </Button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <>
                {messages?.loading ? (
                  <TableRow className="sr-only">
                    <TableCell colSpan={totalColumns}>{messages.loading}</TableCell>
                  </TableRow>
                ) : null}
                <TableRowsSkeleton rows={5} columns={totalColumns} />
              </>
            ) : sortedData.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={totalColumns} className="p-0">
                  <Empty className="p-8">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <InboxIcon />
                      </EmptyMedia>
                      <EmptyTitle className="text-base">No records</EmptyTitle>
                      <EmptyDescription>{messages?.empty ?? "No records found."}</EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((row) => {
                const isSelected = selectedIds?.has(row.id) ?? false;
                return (
                  <TableRow
                    key={row.id}
                    data-state={isSelected ? "selected" : undefined}
                    className={onRowClick ? "cursor-pointer" : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {showSelection ? (
                      <TableCell
                        onClick={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        <Checkbox
                          aria-label={`Select row ${row.id}`}
                          checked={isSelected}
                          onCheckedChange={(checked) => handleToggleRow(row.id, checked)}
                        />
                      </TableCell>
                    ) : null}
                    {columns.map((column) => {
                      const fallbackField = column.accessor ?? (column.key as keyof T);
                      const cellValue = column.render
                        ? column.render(row)
                        : (row[fallbackField] as ReactNode);

                      return (
                        <TableCell key={column.key} className={column.className}>
                          {cellValue}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      )}

      {showPagination ? (
        <div className="flex flex-col items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground sm:flex-row">
          <span>
            Showing {rangeStart}–{rangeEnd} of {resolvedTotal}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
            >
              <ChevronLeftIcon data-icon="inline-start" />
              Previous
            </Button>
            <span className="tabular-nums">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
            >
              Next
              <ChevronRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
