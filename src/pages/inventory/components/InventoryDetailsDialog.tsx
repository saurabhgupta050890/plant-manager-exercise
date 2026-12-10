import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react";
import { type ColumnDef, DataTable } from "@/components/DataTable";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCurrency,
  formatEnumLabel,
  formatNumber,
  formatShortDate,
  formatShortDateTime,
} from "@/lib/format";
import { useInventoryItem } from "@/queries";
import type { Part } from "@/types";
import {
  INVENTORY_STATUS_BADGE_VARIANT,
  PART_CONDITION_BADGE_VARIANT,
  PART_CRITICALITY_BADGE_VARIANT,
} from "../constants";
import { useInventoryDetailsActions, useSelectedInventoryId } from "../hooks";

const LINKED_PART_COLUMNS: ColumnDef<Part>[] = [
  {
    key: "name",
    header: "Part",
    render: (row) => (
      <div className="flex flex-col">
        <span className="font-medium text-foreground">{row.name}</span>
        <span className="text-xs text-muted-foreground">{row.partNumber}</span>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
  },
  {
    key: "criticality",
    header: "Criticality",
    render: (row) => (
      <Badge variant={PART_CRITICALITY_BADGE_VARIANT[row.criticality]}>
        {formatEnumLabel(row.criticality)}
      </Badge>
    ),
  },
  {
    key: "condition",
    header: "Condition",
    render: (row) => (
      <Badge variant={PART_CONDITION_BADGE_VARIANT[row.condition]}>
        {formatEnumLabel(row.condition)}
      </Badge>
    ),
  },
  {
    key: "stockQuantity",
    header: "Stock / Min",
    render: (row) => {
      const isLow = row.stockQuantity <= row.minThreshold;
      return (
        <span className={isLow ? "font-medium text-destructive tabular-nums" : "tabular-nums"}>
          {formatNumber(row.stockQuantity)} / {formatNumber(row.minThreshold)}
        </span>
      );
    },
  },
];

function InventoryDetailsDialogBody({ inventoryId }: { inventoryId: string }) {
  const { data, isPending, isError, error, refetch } = useInventoryItem(inventoryId);

  if (isPending) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Loading inventory item</DialogTitle>
          <DialogDescription>Fetching stock thresholds and linked spare parts.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Skeleton className="h-18 rounded-xl" />
            <Skeleton className="h-18 rounded-xl" />
            <Skeleton className="h-18 rounded-xl" />
            <Skeleton className="h-18 rounded-xl" />
          </div>
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Inventory item unavailable</DialogTitle>
          <DialogDescription>
            Unable to retrieve details for the selected inventory item.
          </DialogDescription>
        </DialogHeader>
        <Alert variant="destructive">
          <AlertTriangleIcon />
          <AlertTitle>Failed to load inventory item</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : "An unexpected error occurred."}
          </AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              <RefreshCwIcon data-icon="inline-start" />
              Retry
            </Button>
          </AlertAction>
        </Alert>
      </>
    );
  }

  const fillPercent =
    data.maxStockLevel > 0
      ? Math.min(100, Math.round((data.quantity / data.maxStockLevel) * 100))
      : 0;
  const totalValue = data.quantity * data.unitCost;

  return (
    <>
      <DialogHeader className="pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <DialogTitle>{data.name}</DialogTitle>
          <Badge variant={INVENTORY_STATUS_BADGE_VARIANT[data.status]}>
            {formatEnumLabel(data.status)}
          </Badge>
        </div>
        <DialogDescription>
          {data.sku} · {data.category} · {data.location}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="flex flex-col gap-1.5 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">On Hand</span>
            <span className="text-lg font-semibold tabular-nums">
              {formatNumber(data.quantity)} {data.unit}
            </span>
            <Progress value={fillPercent} aria-label="Inventory stock level" />
          </div>
          <div className="flex flex-col gap-1 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Stock Thresholds</span>
            <span className="text-lg font-semibold tabular-nums">
              Min {formatNumber(data.minStockLevel)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              Max {formatNumber(data.maxStockLevel)} {data.unit}
            </span>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Unit Cost</span>
            <span className="text-lg font-semibold tabular-nums">
              {formatCurrency(data.unitCost, Number.isInteger(data.unitCost) ? 0 : 2)}
            </span>
            <span className="text-xs text-muted-foreground">per {data.unit}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Total Value</span>
            <span className="text-lg font-semibold tabular-nums">
              {formatCurrency(totalValue, Number.isInteger(totalValue) ? 0 : 2)}
            </span>
            <span className="text-xs text-muted-foreground">stock valuation</span>
          </div>
        </div>

        <Separator />

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Assigned Machine</dt>
            <dd className="font-medium">
              {data.machineName} ({data.machineCode})
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Supplier</dt>
            <dd className="font-medium">{data.supplier}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Storage Location</dt>
            <dd>{data.location}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Last Restocked</dt>
            <dd>{formatShortDate(data.lastRestockedAt)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Last Updated</dt>
            <dd>{formatShortDateTime(data.updatedAt)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Linked Parts</dt>
            <dd className="font-medium tabular-nums">{formatNumber(data.parts.length)}</dd>
          </div>
        </dl>

        <Separator />

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">Description</span>
          <p className="text-sm text-foreground">{data.description}</p>
        </div>

        <Separator />

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Linked Spare Parts ({formatNumber(data.parts.length)})
          </span>
          <div className="overflow-x-auto">
            <DataTable
              columns={LINKED_PART_COLUMNS}
              data={data.parts}
              messages={{ empty: "No spare parts linked to this inventory item." }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export function InventoryDetailsDialog() {
  const inventoryId = useSelectedInventoryId();
  const { closeInventoryDetails } = useInventoryDetailsActions();

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeInventoryDetails();
    }
  };

  return (
    <Dialog open={Boolean(inventoryId)} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        {inventoryId ? <InventoryDetailsDialogBody inventoryId={inventoryId} /> : null}
      </DialogContent>
    </Dialog>
  );
}
