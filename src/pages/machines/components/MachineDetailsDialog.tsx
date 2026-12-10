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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatEnumLabel, formatNumber, formatShortDate, formatShortDateTime } from "@/lib/format";
import { useMachine } from "@/queries";
import {
  type InventoryItem,
  PART_CONDITION_PRIORITY,
  PART_CRITICALITY_PRIORITY,
  type Part,
} from "@/types";
import {
  INVENTORY_STATUS_BADGE_VARIANT,
  PART_CONDITION_BADGE_VARIANT,
  PART_CRITICALITY_BADGE_VARIANT,
} from "../constants";
import { useMachineDetailsActions, useSelectedMachineId } from "../hooks";
import { MachineStatusBadge } from "./MachineStatusBadge";

const PART_COLUMNS: ColumnDef<Part>[] = [
  {
    key: "name",
    header: "Part",
    sortable: true,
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
    sortable: true,
  },
  {
    key: "criticality",
    header: "Criticality",
    sortable: true,
    sorter: (a, b) =>
      PART_CRITICALITY_PRIORITY[a.criticality] - PART_CRITICALITY_PRIORITY[b.criticality],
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
    sorter: (a, b) => PART_CONDITION_PRIORITY[a.condition] - PART_CONDITION_PRIORITY[b.condition],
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
        <span className={isLow ? "font-medium text-destructive tabular-nums" : "tabular-nums"}>
          {row.stockQuantity} / {row.minThreshold}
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
];

const INVENTORY_COLUMNS: ColumnDef<InventoryItem>[] = [
  {
    key: "name",
    header: "Item",
    sortable: true,
    render: (row) => (
      <div className="flex flex-col">
        <span className="font-medium text-foreground">{row.name}</span>
        <span className="text-xs text-muted-foreground">{row.sku}</span>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
    sortable: true,
  },
  {
    key: "quantity",
    header: "Quantity",
    sortable: true,
    render: (row) => (
      <span className="tabular-nums">
        {formatNumber(row.quantity)} {row.unit}
      </span>
    ),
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
    key: "location",
    header: "Location",
    sortable: true,
  },
];

function MachineDetailsDialogBody({ machineId }: { machineId: string }) {
  const { data, isPending, isError, error, refetch } = useMachine(machineId);

  if (isPending) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Loading machine details</DialogTitle>
          <DialogDescription>Fetching equipment telemetry and linked parts.</DialogDescription>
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
          <DialogTitle>Machine details unavailable</DialogTitle>
          <DialogDescription>
            Unable to retrieve details for the selected machine.
          </DialogDescription>
        </DialogHeader>
        <Alert variant="destructive">
          <AlertTriangleIcon />
          <AlertTitle>Failed to load machine</AlertTitle>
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

  return (
    <>
      <DialogHeader className="pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <DialogTitle>{data.name}</DialogTitle>
          <MachineStatusBadge status={data.status} />
        </div>
        <DialogDescription>
          {data.code} · {data.category} · {data.location}
        </DialogDescription>
      </DialogHeader>

      <Tabs defaultValue="overview" className="gap-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="parts">Parts ({data.partCount})</TabsTrigger>
          <TabsTrigger value="inventory">Inventory ({data.inventoryItemCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="flex flex-col gap-1.5 rounded-xl border p-3">
              <span className="text-xs text-muted-foreground">Uptime</span>
              <span className="text-lg font-semibold tabular-nums">{data.uptimePercent}%</span>
              <Progress value={data.uptimePercent} aria-label="Machine uptime" />
            </div>
            <div className="flex flex-col gap-1.5 rounded-xl border p-3">
              <span className="text-xs text-muted-foreground">Utilization</span>
              <span className="text-lg font-semibold tabular-nums">{data.utilizationPercent}%</span>
              <Progress value={data.utilizationPercent} aria-label="Machine utilization" />
            </div>
            <div className="flex flex-col gap-1 rounded-xl border p-3">
              <span className="text-xs text-muted-foreground">Temperature</span>
              <span className="text-lg font-semibold tabular-nums">{data.temperatureC}°C</span>
              <span className="text-xs text-muted-foreground">Operating sensor</span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border p-3">
              <span className="text-xs text-muted-foreground">Critical Parts</span>
              <span className="text-lg font-semibold tabular-nums">{data.criticalPartCount}</span>
              <span className="text-xs text-muted-foreground">of {data.partCount} total parts</span>
            </div>
          </div>

          <Separator />

          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Manufacturer & Model</dt>
              <dd className="font-medium">
                {data.manufacturer} — {data.model}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Serial Number</dt>
              <dd className="font-mono text-xs">{data.serialNumber}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Assigned Operator</dt>
              <dd className="font-medium">{data.operator}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Last Updated</dt>
              <dd>{formatShortDateTime(data.updatedAt)}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Last Maintenance</dt>
              <dd>{formatShortDate(data.lastMaintenanceDate)}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Next Scheduled Maintenance</dt>
              <dd className="font-medium">{formatShortDate(data.nextMaintenanceDate)}</dd>
            </div>
          </dl>

          <Separator />

          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">
              Inspection & Operator Notes
            </span>
            <p className="text-sm text-foreground">{data.notes}</p>
          </div>
        </TabsContent>

        <TabsContent value="parts">
          <div className="overflow-x-auto">
            <DataTable
              columns={PART_COLUMNS}
              data={data.parts}
              messages={{ empty: "No parts assigned to this machine." }}
            />
          </div>
        </TabsContent>

        <TabsContent value="inventory">
          <div className="overflow-x-auto">
            <DataTable
              columns={INVENTORY_COLUMNS}
              data={data.inventoryItems}
              messages={{ empty: "No inventory items linked to this machine." }}
            />
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

export function MachineDetailsDialog() {
  const machineId = useSelectedMachineId();
  const { closeMachineDetails } = useMachineDetailsActions();

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeMachineDetails();
    }
  };

  return (
    <Dialog open={Boolean(machineId)} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        {machineId ? <MachineDetailsDialogBody machineId={machineId} /> : null}
      </DialogContent>
    </Dialog>
  );
}
