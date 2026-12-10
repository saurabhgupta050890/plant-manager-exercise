import { useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { type ColumnDef, DataTable, type DataTableSort } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatEnumLabel, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useParts } from "@/queries";
import type { Part } from "@/types";
import { PartDetailsDialog } from "./components/PartDetailsDialog";
import { PartsFilters } from "./components/PartsFilters";
import {
  PART_CONDITION_BADGE_VARIANT,
  PART_CRITICALITY_BADGE_VARIANT,
  PARTS_PAGE_SIZE_OPTIONS,
  PARTS_ROUTE_PATH,
} from "./constants";
import { usePartDetailsActions, usePartsSearchActions } from "./hooks";
import { buildPartsQueryParams, hasActivePartsFilters, isPartSortField } from "./searchParams";

const PART_COLUMNS: ColumnDef<Part>[] = [
  {
    key: "name",
    header: "Part",
    sortable: true,
    className: "min-w-52 max-w-xs whitespace-normal",
    render: (row) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium text-foreground">{row.name}</span>
        <span className="text-xs text-muted-foreground">{row.supplier}</span>
      </div>
    ),
  },
  {
    key: "partNumber",
    header: "Part #",
    sortable: true,
    render: (row) => <span className="font-mono text-xs">{row.partNumber}</span>,
  },
  {
    key: "category",
    header: "Category",
    sortable: true,
  },
  {
    key: "criticality",
    header: "Criticality",
    sortable: true,
    render: (row) => (
      <Badge variant={PART_CRITICALITY_BADGE_VARIANT[row.criticality]}>
        {formatEnumLabel(row.criticality)}
      </Badge>
    ),
  },
  {
    key: "condition",
    header: "Condition",
    sortable: true,
    render: (row) => (
      <Badge variant={PART_CONDITION_BADGE_VARIANT[row.condition]}>
        {formatEnumLabel(row.condition)}
      </Badge>
    ),
  },
  {
    key: "stockQuantity",
    header: "Stock / Min",
    sortable: true,
    render: (row) => {
      const isLow = row.stockQuantity <= row.minThreshold;
      return (
        <span className={cn("tabular-nums", isLow && "font-medium text-destructive")}>
          {formatNumber(row.stockQuantity)} / {formatNumber(row.minThreshold)}
        </span>
      );
    },
  },
  {
    key: "operatingHours",
    header: "Wear",
    sortable: true,
    render: (row) => {
      const wearPercent =
        row.lifespanHours > 0
          ? Math.min(100, Math.round((row.operatingHours / row.lifespanHours) * 100))
          : 0;
      return (
        <div className="flex min-w-24 items-center gap-2">
          <Progress value={wearPercent} className="w-14" aria-label={`${row.name} wear`} />
          <span className="text-xs text-muted-foreground tabular-nums">{wearPercent}%</span>
        </div>
      );
    },
  },
  {
    key: "unitCost",
    header: "Unit Cost",
    sortable: true,
    render: (row) => (
      <span className="tabular-nums">
        {formatCurrency(row.unitCost, Number.isInteger(row.unitCost) ? 0 : 2)}
      </span>
    ),
  },
];

export default function Parts() {
  const search = useSearch({ from: PARTS_ROUTE_PATH });
  const { updatePartsSearch } = usePartsSearchActions();
  const { openPartDetails } = usePartDetailsActions();

  const partsQuery = useParts(buildPartsQueryParams(search));
  const data = partsQuery.data;
  const isRefreshing = partsQuery.isFetching && partsQuery.isPlaceholderData;
  const hasActiveFilters = hasActivePartsFilters(search);

  const handleSearchChange = useCallback(
    (nextSearch: string) => {
      if (nextSearch === search.search) {
        return;
      }
      updatePartsSearch({ search: nextSearch }, { replace: true });
    },
    [search.search, updatePartsSearch],
  );

  const sort = useMemo<DataTableSort>(
    () => ({
      key: search.sortBy,
      order: search.sortOrder,
      onChange: (key, order) => {
        if (isPartSortField(key)) {
          updatePartsSearch({ sortBy: key, sortOrder: order });
        }
      },
    }),
    [search.sortBy, search.sortOrder, updatePartsSearch],
  );

  const pagination = useMemo(
    () =>
      data
        ? {
            page: data.page,
            pageSize: data.pageSize,
            total: data.total,
            totalPages: data.totalPages,
            pageSizeOptions: PARTS_PAGE_SIZE_OPTIONS,
            disabled: isRefreshing,
            onPageChange: (page: number) => updatePartsSearch({ page }),
            onPageSizeChange: (pageSize: number) => updatePartsSearch({ pageSize, page: 1 }),
          }
        : undefined,
    [data, isRefreshing, updatePartsSearch],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Parts Management</h1>
          <p className="text-sm text-muted-foreground">
            Monitor machine spare parts, wear levels, criticality, and reorder thresholds.
          </p>
        </div>
        {data ? (
          <Badge variant="secondary" className="self-start sm:self-center">
            {isRefreshing
              ? "Updating..."
              : `${formatNumber(data.total)} ${data.total === 1 ? "part" : "parts"}`}
          </Badge>
        ) : null}
      </div>

      <Card>
        <CardContent>
          <DataTable<Part>
            columns={PART_COLUMNS}
            data={data?.items ?? []}
            loading={partsQuery.isPending}
            error={partsQuery.isError ? partsQuery.error : null}
            onRetry={() => {
              void partsQuery.refetch();
            }}
            searchValue={search.search}
            onSearchChange={handleSearchChange}
            searchPlaceholder="Search name, part #, supplier, notes..."
            searchAriaLabel="Search spare parts"
            filters={<PartsFilters />}
            sort={sort}
            pagination={pagination}
            onRowClick={(row) => openPartDetails(row.id)}
            messages={{
              loading: "Loading spare parts...",
              error: "Could not fetch plant spare parts.",
              empty: hasActiveFilters
                ? "No spare parts match your search or filters."
                : "No spare parts available.",
            }}
            className={cn(isRefreshing && "[&_tbody]:opacity-70 [&_tbody]:transition-opacity")}
          />
        </CardContent>
      </Card>

      <PartDetailsDialog />
    </div>
  );
}
