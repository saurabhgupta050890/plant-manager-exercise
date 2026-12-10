import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { usePart } from "@/queries";
import { PART_CONDITION_BADGE_VARIANT, PART_CRITICALITY_BADGE_VARIANT } from "../constants";
import { usePartDetailsActions, useSelectedPartId } from "../hooks";

function PartDetailsDialogBody({ partId }: { partId: string }) {
  const { data, isPending, isError, error, refetch } = usePart(partId);

  if (isPending) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Loading part details</DialogTitle>
          <DialogDescription>
            Fetching wear telemetry, thresholds, and machine link.
          </DialogDescription>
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
          <DialogTitle>Part details unavailable</DialogTitle>
          <DialogDescription>
            Unable to retrieve details for the selected spare part.
          </DialogDescription>
        </DialogHeader>
        <Alert variant="destructive">
          <AlertTriangleIcon />
          <AlertTitle>Failed to load part</AlertTitle>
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

  const wearPercent =
    data.lifespanHours > 0
      ? Math.min(100, Math.round((data.operatingHours / data.lifespanHours) * 100))
      : 0;
  const isLowStock = data.stockQuantity <= data.minThreshold;
  const deficit = Math.max(0, data.minThreshold - data.stockQuantity);

  return (
    <>
      <DialogHeader className="pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <DialogTitle>{data.name}</DialogTitle>
          <Badge variant={PART_CRITICALITY_BADGE_VARIANT[data.criticality]}>
            {formatEnumLabel(data.criticality)}
          </Badge>
          <Badge variant={PART_CONDITION_BADGE_VARIANT[data.condition]}>
            {formatEnumLabel(data.condition)}
          </Badge>
        </div>
        <DialogDescription>
          {data.partNumber} · {data.category} · {data.machineCode}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="flex flex-col gap-1.5 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Wear</span>
            <span className="text-lg font-semibold tabular-nums">{wearPercent}%</span>
            <Progress value={wearPercent} aria-label="Part wear" />
          </div>
          <div className="flex flex-col gap-1 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Stock / Min</span>
            <span
              className={cn("text-lg font-semibold tabular-nums", isLowStock && "text-destructive")}
            >
              {formatNumber(data.stockQuantity)} / {formatNumber(data.minThreshold)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {deficit > 0 ? `${formatNumber(deficit)} below min` : "Meets min threshold"}
            </span>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Unit Cost</span>
            <span className="text-lg font-semibold tabular-nums">
              {formatCurrency(data.unitCost, Number.isInteger(data.unitCost) ? 0 : 2)}
            </span>
            <span className="text-xs text-muted-foreground">per unit</span>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border p-3">
            <span className="text-xs text-muted-foreground">Lead Time</span>
            <span className="text-lg font-semibold tabular-nums">
              {data.leadTimeDays} {data.leadTimeDays === 1 ? "day" : "days"}
            </span>
            <span className="text-xs text-muted-foreground">supplier lead time</span>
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
            <dt className="text-xs text-muted-foreground">Linked Inventory</dt>
            <dd className="font-medium">{data.inventoryItemName ?? "Not linked"}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Supplier</dt>
            <dd>{data.supplier}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Operating / Lifespan</dt>
            <dd className="tabular-nums">
              {formatNumber(data.operatingHours)} / {formatNumber(data.lifespanHours)} hrs
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Last Replaced</dt>
            <dd>{formatShortDate(data.lastReplacedAt)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Last Updated</dt>
            <dd>{formatShortDateTime(data.updatedAt)}</dd>
          </div>
        </dl>

        <Separator />

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Inspection & Maintenance Notes
          </span>
          <p className="text-sm text-foreground">{data.notes}</p>
        </div>
      </div>
    </>
  );
}

export function PartDetailsDialog() {
  const partId = useSelectedPartId();
  const { closePartDetails } = usePartDetailsActions();

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closePartDetails();
    }
  };

  return (
    <Dialog open={Boolean(partId)} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        {partId ? <PartDetailsDialogBody partId={partId} /> : null}
      </DialogContent>
    </Dialog>
  );
}
