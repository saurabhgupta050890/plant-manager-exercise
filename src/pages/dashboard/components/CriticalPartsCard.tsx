import { type ColumnDef, DataTable } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatEnumLabel } from "@/lib/format";
import {
  type CriticalPartSummary,
  PART_CONDITION_PRIORITY,
  PART_CRITICALITY_PRIORITY,
  type PartCondition,
  type PartCriticality,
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
    sortable: true,
    sorter: (a, b) =>
      PART_CRITICALITY_PRIORITY[a.criticality] - PART_CRITICALITY_PRIORITY[b.criticality],
    render: (row) => (
      <Badge variant={CRITICALITY_BADGE_VARIANT[row.criticality]}>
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
      <Badge variant={CONDITION_BADGE_VARIANT[row.condition]}>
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

interface CriticalPartsCardProps {
  parts: CriticalPartSummary[];
}

export function CriticalPartsCard({ parts }: CriticalPartsCardProps) {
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
          data={parts}
          messages={{ empty: "No critical parts require immediate attention." }}
        />
      </CardContent>
    </Card>
  );
}
