import { useMemo, useState } from "react";
import { type ColumnDef, DataTable, type DataTableSort } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatEnumLabel } from "@/lib/format";
import { defaultNumberSort, defaultTextSort } from "@/lib/utils";
import {
  type CriticalPartSummary,
  type PartCondition,
  type PartCriticality,
  type SortOrder,
} from "@/types";

const CRITICALITY_BADGE_VARIANT: Record<
  PartCriticality,
  "destructive" | "default" | "secondary" | "outline"
> = {
  critical: "destructive",
  high: "default",
  medium: "secondary",
  low: "outline",
};

const CONDITION_BADGE_VARIANT: Record<PartCondition, "destructive" | "secondary" | "outline"> = {
  failed: "destructive",
  needs_replacement: "destructive",
  worn: "secondary",
  healthy: "outline",
};

const CRITICAL_PARTS_COLUMNS: ColumnDef<CriticalPartSummary>[] = [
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
    key: "machineName",
    header: "Machine",
    sortable: true,
    render: (row) => (
      <div className="flex flex-col">
        <span>{row.machineName}</span>
        <span className="text-xs text-muted-foreground">{row.machineCode}</span>
      </div>
    ),
  },
  {
    key: "criticality",
    header: "Criticality",
    render: (row) => (
      <Badge variant={CRITICALITY_BADGE_VARIANT[row.criticality]}>
        {formatEnumLabel(row.criticality)}
      </Badge>
    ),
  },
  {
    key: "condition",
    header: "Condition",
    render: (row) => (
      <Badge variant={CONDITION_BADGE_VARIANT[row.condition]}>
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
          {row.stockQuantity} / {row.minThreshold}
        </span>
      );
    },
  },
  {
    key: "wearPercent",
    header: "Wear",
    sortable: true,
    render: (row) => (
      <div className="flex min-w-28 items-center gap-2">
        <Progress value={row.wearPercent} className="w-16" aria-label={`${row.name} wear`} />
        <span className="text-xs text-muted-foreground tabular-nums">{row.wearPercent}%</span>
      </div>
    ),
  },
  {
    key: "leadTimeDays",
    header: "Lead Time",
    sortable: true,
    render: (row) => <span className="tabular-nums">{row.leadTimeDays}d</span>,
  },
];

type CriticalPartSortKey = "name" | "machineName" | "wearPercent" | "leadTimeDays";

const CRITICAL_PART_COMPARATORS: Record<
  CriticalPartSortKey,
  (a: CriticalPartSummary, b: CriticalPartSummary) => number
> = {
  name: (a, b) => defaultTextSort(a.name, b.name),
  machineName: (a, b) => defaultTextSort(a.machineName, b.machineName),
  wearPercent: (a, b) => defaultNumberSort(a.wearPercent, b.wearPercent),
  leadTimeDays: (a, b) => defaultNumberSort(a.leadTimeDays, b.leadTimeDays),
};

function isCriticalPartSortKey(key: string): key is CriticalPartSortKey {
  return Object.prototype.hasOwnProperty.call(CRITICAL_PART_COMPARATORS, key);
}

interface CriticalPartsCardProps {
  parts: CriticalPartSummary[];
}

export function CriticalPartsCard({ parts }: CriticalPartsCardProps) {
  const [sortState, setSortState] = useState<{ key?: CriticalPartSortKey; order: SortOrder }>({
    order: "asc",
  });

  const sortedParts = useMemo(() => {
    if (!sortState.key) return parts;
    const compare = CRITICAL_PART_COMPARATORS[sortState.key];
    const direction = sortState.order === "asc" ? 1 : -1;
    return parts.toSorted((a, b) => compare(a, b) * direction);
  }, [parts, sortState]);

  const sort = useMemo<DataTableSort>(
    () => ({
      key: sortState.key,
      order: sortState.order,
      onChange: (key, order) => {
        if (isCriticalPartSortKey(key)) {
          setSortState({ key, order });
        }
      },
    }),
    [sortState],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top 10 Critical Parts</CardTitle>
        <CardDescription>
          Highest-priority spare parts ranked by criticality, condition, stock deficit, and wear
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={CRITICAL_PARTS_COLUMNS}
          data={sortedParts}
          sort={sort}
          messages={{ empty: "No critical parts require immediate attention." }}
        />
      </CardContent>
    </Card>
  );
}
