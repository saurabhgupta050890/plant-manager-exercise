import { type ColumnDef, DataTable } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatEnumLabel, formatShortDateTime } from "@/lib/format";
import { useSuspenseRecentActivities } from "@/queries";
import type { ActivityLog, ActivitySeverity } from "@/types";

const SEVERITY_BADGE_VARIANT: Record<ActivitySeverity, "destructive" | "secondary" | "outline"> = {
  critical: "destructive",
  warning: "secondary",
  info: "outline",
};

const RECENT_ACTIVITY_COLUMNS: ColumnDef<ActivityLog>[] = [
  {
    key: "timestamp",
    header: "Time",
    sortable: true,
    sorter: (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp),
    render: (row) => (
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatShortDateTime(row.timestamp)}
      </span>
    ),
  },
  {
    key: "severity",
    header: "Severity",
    sortable: true,
    render: (row) => (
      <Badge variant={SEVERITY_BADGE_VARIANT[row.severity]}>{formatEnumLabel(row.severity)}</Badge>
    ),
  },
  {
    key: "action",
    header: "Activity",
    sortable: true,
    className: "max-w-md whitespace-normal",
    render: (row) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium text-foreground">{row.action}</span>
        <span className="text-xs text-muted-foreground">{row.summary}</span>
      </div>
    ),
  },
  {
    key: "entityName",
    header: "Target",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <Badge variant="outline">{formatEnumLabel(row.entityType)}</Badge>
        <span className="text-sm">{row.entityName}</span>
      </div>
    ),
  },
  {
    key: "actor",
    header: "Reported By",
    sortable: true,
  },
];

export function RecentActivityCard() {
  const { data } = useSuspenseRecentActivities(10);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest 10 operational, maintenance, and safety events</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={RECENT_ACTIVITY_COLUMNS}
          data={data}
          messages={{ empty: "No recent plant activity recorded." }}
        />
      </CardContent>
    </Card>
  );
}
