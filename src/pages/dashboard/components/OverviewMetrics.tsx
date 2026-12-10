import { BoxesIcon, CpuIcon, ShieldAlertIcon, WrenchIcon } from "lucide-react";
import { CardSkeleton } from "@/components/skeleton/CardSkeleton";
import { StatCard } from "@/components/card/StatCard";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { DashboardOverview } from "@/types";

interface OverviewMetricsProps {
  overview: DashboardOverview;
}

export function OverviewMetrics({ overview }: OverviewMetricsProps) {
  return (
    <section
      aria-label="Plant summary metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <StatCard
        title="Total Inventory Items"
        value={formatNumber(overview.totalInventoryItems)}
        description={`${formatNumber(overview.totalInventoryUnits)} units · ${formatCurrency(overview.totalInventoryValue)}`}
        icon={BoxesIcon}
        footer={
          <>
            {overview.lowStockItems > 0 ? (
              <Badge variant="secondary">{overview.lowStockItems} low stock</Badge>
            ) : null}
            {overview.outOfStockItems > 0 ? (
              <Badge variant="destructive">{overview.outOfStockItems} out of stock</Badge>
            ) : null}
            {overview.lowStockItems === 0 && overview.outOfStockItems === 0 ? (
              <Badge variant="outline">All items stocked</Badge>
            ) : null}
          </>
        }
      />

      <StatCard
        title="Total Machines"
        value={formatNumber(overview.totalMachines)}
        description={`${overview.averageUptimePercent}% avg plant uptime`}
        icon={CpuIcon}
        footer={
          <>
            {overview.criticalMachines > 0 ? (
              <Badge variant="destructive">{overview.criticalMachines} critical</Badge>
            ) : null}
            {overview.warningMachines > 0 ? (
              <Badge variant="secondary">{overview.warningMachines} warning</Badge>
            ) : null}
            <Badge variant="outline">{overview.normalMachines} normal</Badge>
          </>
        }
      />

      <StatCard
        title="Total Parts"
        value={formatNumber(overview.totalParts)}
        description={`${formatNumber(overview.criticalPartsCount)} critical parts tracked`}
        icon={WrenchIcon}
        footer={
          <Badge variant={overview.criticalPartsCount > 0 ? "secondary" : "outline"}>
            {overview.totalParts > 0
              ? `${Math.round((overview.criticalPartsCount / overview.totalParts) * 100)}% critical tier`
              : "0% critical tier"}
          </Badge>
        }
      />

      <StatCard
        title="Maintenance & Safety"
        value={formatCurrency(overview.ytdMaintenanceCost)}
        description="Calendar year maintenance spend"
        icon={ShieldAlertIcon}
        footer={
          <Badge variant={overview.safetyIncidents24hCount > 0 ? "secondary" : "outline"}>
            {formatNumber(overview.safetyIncidents24hCount)} safety incidents (24h)
          </Badge>
        }
      />
    </section>
  );
}

export function OverviewMetricsSkeleton() {
  return (
    <section
      aria-label="Loading plant summary metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </section>
  );
}
