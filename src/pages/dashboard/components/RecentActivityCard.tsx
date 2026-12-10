import { useMemo, useState } from "react";
import { type ColumnDef, DataTable, type DataTableSort } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatEnumLabel, formatShortDateTime } from "@/lib/format";
import { defaultNumberSort } from "@/lib/utils";
import { useSuspenseRecentActivities } from "@/queries";
import type { ActivityLog, ActivitySeverity, SortOrder } from "@/types";

const SEVERITY_BADGE_VARIANT: Record<ActivitySeverity, "destructive" | "secondary" | "outline"> = {
  critical: "destructive",
  warning: "secondary",
  info: "outline",
};

const SEVERITY_ORDER: Record<ActivitySeverity, number> = {
  info: 0,
  warning: 1,
  critical: 2,
};

const RECENT_ACTIVITY_COLUMNS: ColumnDef<ActivityLog>[] = [
  {
    key: "timestamp",
    header: "Time",
    sortable: true,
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
  },
];

type RecentActivitySortKey = "timestamp" | "severity";

const RECENT_ACTIVITY_COMPARATORS: Record<
  RecentActivitySortKey,
  (a: ActivityLog, b: ActivityLog) => number
> = {
  timestamp: (a, b) => defaultNumberSort(Date.parse(a.timestamp), Date.parse(b.timestamp)),
  severity: (a, b) => defaultNumberSort(SEVERITY_ORDER[a.severity], SEVERITY_ORDER[b.severity]),
};

function isRecentActivitySortKey(key: string): key is RecentActivitySortKey {
  return Object.prototype.hasOwnProperty.call(RECENT_ACTIVITY_COMPARATORS, key);
}

export function RecentActivityCard() {
  const { data } = useSuspenseRecentActivities(10);
  const [sortState, setSortState] = useState<{ key?: RecentActivitySortKey; order: SortOrder }>({
    order: "asc",
  });

  const sortedActivities = useMemo(() => {
    if (!sortState.key) return data;
    const compare = RECENT_ACTIVITY_COMPARATORS[sortState.key];
    const direction = sortState.order === "asc" ? 1 : -1;
    return data.toSorted((a, b) => compare(a, b) * direction);
  }, [data, sortState]);

  const sort = useMemo<DataTableSort>(
    () => ({
      key: sortState.key,
      order: sortState.order,
      onChange: (key, order) => {
        if (isRecentActivitySortKey(key)) {
          setSortState({ key, order });
        }
      },
    }),
    [sortState],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest 10 operational, maintenance, and safety events</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={RECENT_ACTIVITY_COLUMNS}
          data={sortedActivities}
          sort={sort}
          messages={{ empty: "No recent plant activity recorded." }}
        />
      </CardContent>
    </Card>
  );
}
