import { useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { type ColumnDef, DataTable, type DataTableSort } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatEnumLabel, formatNumber, formatShortDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useInventoryItems } from "@/queries";
import type { InventoryItem } from "@/types";
import { InventoryDetailsDialog } from "./components/InventoryDetailsDialog";
import { InventoryFilters } from "./components/InventoryFilters";
import {
  INVENTORY_PAGE_SIZE_OPTIONS,
  INVENTORY_ROUTE_PATH,
  INVENTORY_STATUS_BADGE_VARIANT,
} from "./constants";
import { useInventoryDetailsActions, useInventorySearchActions } from "./hooks";
import {
  buildInventoryQueryParams,
  hasActiveInventoryFilters,
  isInventorySortField,
} from "./searchParams";

const INVENTORY_COLUMNS: ColumnDef<InventoryItem>[] = [
  {
    key: "name",
    header: "Item",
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
    key: "sku",
    header: "SKU",
    sortable: true,
    render: (row) => <span className="font-mono text-xs">{row.sku}</span>,
  },
  {
    key: "category",
    header: "Category",
    sortable: true,
  },
  {
    key: "status",
    header: "Status",
    sortable: true,
    render: (row) => (
      <Badge variant={INVENTORY_STATUS_BADGE_VARIANT[row.status]}>
        {formatEnumLabel(row.status)}
      </Badge>
    ),
  },
  {
    key: "quantity",
    header: "On Hand",
    sortable: true,
    render: (row) => {
      const isLow = row.quantity <= row.minStockLevel;
      return (
        <div className="flex flex-col gap-0.5">
          <span className={cn("tabular-nums", isLow && "font-medium text-destructive")}>
            {formatNumber(row.quantity)} {row.unit}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            Min {formatNumber(row.minStockLevel)}
          </span>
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
  {
    key: "location",
    header: "Location",
  },
  {
    key: "updatedAt",
    header: "Updated",
    sortable: true,
    render: (row) => (
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatShortDateTime(row.updatedAt)}
      </span>
    ),
  },
];

export default function Inventory() {
  const search = useSearch({ from: INVENTORY_ROUTE_PATH });
  const { updateInventorySearch } = useInventorySearchActions();
  const { openInventoryDetails } = useInventoryDetailsActions();

  const inventoryQuery = useInventoryItems(buildInventoryQueryParams(search));
  const data = inventoryQuery.data;
  const isRefreshing = inventoryQuery.isFetching && inventoryQuery.isPlaceholderData;
  const hasActiveFilters = hasActiveInventoryFilters(search);

  const handleSearchChange = useCallback(
    (nextSearch: string) => {
      if (nextSearch === search.search) {
        return;
      }
      updateInventorySearch({ search: nextSearch }, { replace: true });
    },
    [search.search, updateInventorySearch],
  );

  const sort = useMemo<DataTableSort>(
    () => ({
      key: search.sortBy,
      order: search.sortOrder,
      onChange: (key, order) => {
        if (isInventorySortField(key)) {
          updateInventorySearch({ sortBy: key, sortOrder: order });
        }
      },
    }),
    [search.sortBy, search.sortOrder, updateInventorySearch],
  );

  const pagination = useMemo(
    () =>
      data
        ? {
            page: data.page,
            pageSize: data.pageSize,
            total: data.total,
            totalPages: data.totalPages,
            pageSizeOptions: INVENTORY_PAGE_SIZE_OPTIONS,
            disabled: isRefreshing,
            onPageChange: (page: number) => updateInventorySearch({ page }),
            onPageSizeChange: (pageSize: number) => updateInventorySearch({ pageSize, page: 1 }),
          }
        : undefined,
    [data, isRefreshing, updateInventorySearch],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            Track raw materials, spare parts, consumables, and stock thresholds across the plant.
          </p>
        </div>
        {data ? (
          <Badge variant="secondary" className="self-start sm:self-center">
            {isRefreshing
              ? "Updating..."
              : `${formatNumber(data.total)} ${data.total === 1 ? "item" : "items"}`}
          </Badge>
        ) : null}
      </div>

      <Card>
        <CardContent>
          <DataTable<InventoryItem>
            columns={INVENTORY_COLUMNS}
            data={data?.items ?? []}
            loading={inventoryQuery.isPending}
            error={inventoryQuery.isError ? inventoryQuery.error : null}
            onRetry={() => {
              void inventoryQuery.refetch();
            }}
            searchValue={search.search}
            onSearchChange={handleSearchChange}
            searchPlaceholder="Search name, SKU, supplier, location..."
            searchAriaLabel="Search inventory items"
            filters={<InventoryFilters />}
            sort={sort}
            pagination={pagination}
            onRowClick={(row) => openInventoryDetails(row.id)}
            messages={{
              loading: "Loading inventory items...",
              error: "Could not fetch plant inventory.",
              empty: hasActiveFilters
                ? "No inventory items match your search or filters."
                : "No inventory items available.",
            }}
            className={cn(isRefreshing && "[&_tbody]:opacity-70 [&_tbody]:transition-opacity")}
          />
        </CardContent>
      </Card>

      <InventoryDetailsDialog />
    </div>
  );
}
