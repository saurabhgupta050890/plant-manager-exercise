import { deepEqual } from "@tanstack/react-router";
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  InboxIcon,
  RefreshCwIcon,
} from "lucide-react";
import {
  type KeyboardEvent,
  memo,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import { PaginationBar, type PaginationBarProps } from "@/components/PaginationBar";
import { SearchInput } from "@/components/SearchInput";
import { TableRowsSkeleton } from "@/components/skeleton/TableSkeleton";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { SortOrder } from "@/types";

export interface ColumnDef<T> {
  key: string;
  header: string;
  accessor?: keyof T;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
}

export interface DataTableSort {
  key?: string;
  order: SortOrder;
  onChange: (key: string, order: SortOrder) => void;
}

export interface DataTablePagination extends Omit<PaginationBarProps, "totalPages" | "className"> {
  totalPages?: number;
}

export interface DataTableProps<T extends { id: string }> {
  title?: ReactNode;
  description?: ReactNode;
  columns: readonly ColumnDef<T>[];
  data: readonly T[];
  loading?: boolean;
  error?: string | Error | null;
  onRetry?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  filters?: ReactNode;
  sort?: DataTableSort;
  pagination?: DataTablePagination;
  onRowClick?: (row: T) => void;
  messages?: {
    loading?: string;
    error?: string;
    empty?: string;
  };
  className?: string;
}

interface DataTableHeaderProps<T> {
  columns: readonly ColumnDef<T>[];
  sort?: DataTableSort;
}

interface DataTableRowProps<T extends { id: string }> {
  row: T;
  columns: readonly ColumnDef<T>[];
  isClickable: boolean;
  onRowClick: (row: T) => void;
}

function getErrorText(error: string | Error | null | undefined, fallback?: string): string {
  if (fallback) return fallback;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  if (typeof error === "string" && error.trim().length > 0) return error;
  return "Failed to load records.";
}

function renderCellValue<T>(row: T, column: ColumnDef<T>): ReactNode {
  if (column.render) {
    return column.render(row);
  }
  const field = column.accessor ?? (column.key as keyof T);
  return row[field] as ReactNode;
}

function DataTableHeaderInner<T>({ columns, sort }: DataTableHeaderProps<T>) {
  return (
    <TableHeader>
      <TableRow>
        {columns.map((column) => {
          const isSortable = Boolean(column.sortable && sort);
          const isSorted = isSortable && sort?.key === column.key;
          const sortOrder = sort?.order ?? "asc";
          const SortIcon = !isSorted
            ? ArrowUpDownIcon
            : sortOrder === "asc"
              ? ArrowUpIcon
              : ArrowDownIcon;
          const nextOrder: SortOrder = isSorted && sortOrder === "asc" ? "desc" : "asc";

          return (
            <TableHead
              key={column.key}
              className={column.headerClassName}
              aria-sort={
                isSortable
                  ? isSorted
                    ? sortOrder === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined
              }
            >
              {isSortable ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-2 h-7 px-2 font-medium text-foreground"
                  onClick={() => sort?.onChange(column.key, nextOrder)}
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
  );
}

const DataTableHeader = memo(DataTableHeaderInner) as <T>(
  props: DataTableHeaderProps<T>,
) => ReactNode;

function DataTableRowInner<T extends { id: string }>({
  row,
  columns,
  isClickable,
  onRowClick,
}: DataTableRowProps<T>) {
  const handleClick = (event: MouseEvent<HTMLTableRowElement>) => {
    if (event.defaultPrevented) return;
    onRowClick(row);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <TableRow
      tabIndex={isClickable ? 0 : undefined}
      className={
        isClickable
          ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          : undefined
      }
      onClick={isClickable ? handleClick : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
    >
      {columns.map((column) => (
        <TableCell key={column.key} className={column.className}>
          {renderCellValue(row, column)}
        </TableCell>
      ))}
    </TableRow>
  );
}

const DataTableRow = memo(DataTableRowInner, (prev, next) => deepEqual(prev.row, next.row)) as <
  T extends { id: string },
>(
  props: DataTableRowProps<T>,
) => ReactNode;

export function DataTable<T extends { id: string }>({
  title,
  description,
  columns,
  data,
  loading = false,
  error = null,
  onRetry,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  searchAriaLabel,
  filters,
  sort,
  pagination,
  onRowClick,
  messages,
  className,
}: DataTableProps<T>) {
  const onRowClickRef = useRef(onRowClick);

  useLayoutEffect(() => {
    onRowClickRef.current = onRowClick;
  });

  const handleRowClick = useCallback((row: T) => {
    onRowClickRef.current?.(row);
  }, []);

  const isClickable = onRowClick !== undefined;
  const totalColumns = columns.length;
  const resolvedTotalPages = pagination
    ? (pagination.totalPages ?? Math.max(1, Math.ceil(pagination.total / pagination.pageSize)))
    : 1;
  const showPagination = Boolean(
    pagination &&
    pagination.total > 0 &&
    (resolvedTotalPages > 1 ||
      Boolean(pagination.onPageSizeChange && pagination.pageSizeOptions?.length)),
  );
  const hasHeader = Boolean(title || description);
  const hasToolbar = Boolean(onSearchChange || filters);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {hasHeader ? (
        <div className="flex flex-col gap-1">
          {title ? <h3 className="font-heading text-base font-medium">{title}</h3> : null}
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}

      {hasToolbar ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {onSearchChange ? (
            <SearchInput
              value={searchValue ?? ""}
              onDebouncedChange={onSearchChange}
              placeholder={searchPlaceholder}
              aria-label={searchAriaLabel ?? searchPlaceholder}
              className="sm:max-w-xs"
            />
          ) : (
            <div />
          )}
          {filters ? <div className="flex flex-wrap items-center gap-2">{filters}</div> : null}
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
          <DataTableHeader columns={columns} sort={sort} />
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
            ) : data.length === 0 ? (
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
              data.map((row) => (
                <DataTableRow
                  key={row.id}
                  row={row}
                  columns={columns}
                  isClickable={isClickable}
                  onRowClick={handleRowClick}
                />
              ))
            )}
          </TableBody>
        </Table>
      )}

      {showPagination && pagination ? (
        <PaginationBar
          {...pagination}
          totalPages={resolvedTotalPages}
          disabled={pagination.disabled ?? loading}
        />
      ) : null}
    </div>
  );
}
