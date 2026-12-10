import { QueryBoundary } from "@/components/QueryBoundary";
import { ChartSkeleton } from "@/components/skeleton/ChartSkeleton";
import { TableSkeleton } from "@/components/skeleton/TableSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardSummary } from "@/queries";
import { CriticalPartsCard } from "./components/CriticalPartsCard";
import { InventoryDistributionChart } from "./components/InventoryDistributionChart";
import { MachineStatusChart } from "./components/MachineStatusChart";
import { MaintenanceCostChart } from "./components/MaintenanceCostChart";
import { OverviewErrorBanner } from "./components/OverviewErrorBanner";
import { OverviewMetrics, OverviewMetricsSkeleton } from "./components/OverviewMetrics";
import { PlantHeader, PlantHeaderFallback } from "./components/PlantHeader";
import { RecentActivityCard } from "./components/RecentActivityCard";
import { SafetyIncidentsChart } from "./components/SafetyIncidentsChart";
import { ErrorCard } from "@/components/card/ErrorCard";

export default function Dashboard() {
  const summaryQuery = useDashboardSummary();

  const handleRetrySummary = () => {
    void summaryQuery.refetch();
  };

  return (
    <div className="flex flex-col gap-6">
      {summaryQuery.isError ? (
        <OverviewErrorBanner
          error={summaryQuery.error}
          isRetrying={summaryQuery.isRefetching}
          onRetry={handleRetrySummary}
        />
      ) : null}

      {summaryQuery.data ? (
        <PlantHeader plant={summaryQuery.data.plant} />
      ) : summaryQuery.isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-4 w-96" />
        </div>
      ) : (
        <PlantHeaderFallback />
      )}

      {summaryQuery.data ? (
        <OverviewMetrics overview={summaryQuery.data.overview} />
      ) : summaryQuery.isPending ? (
        <OverviewMetricsSkeleton />
      ) : null}

      <section
        aria-label="Plant analytics charts"
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <QueryBoundary
          fallback={<ChartSkeleton title="Inventory Distribution" variant="pie" />}
          errorTitle="Inventory Distribution"
          errorDescription="SKU breakdown across inventory categories"
        >
          <InventoryDistributionChart />
        </QueryBoundary>

        <QueryBoundary
          fallback={<ChartSkeleton title="Machine Status by Category" variant="bar" />}
          errorTitle="Machine Status by Category"
          errorDescription="Live machine health distribution across manufacturing lines"
        >
          <MachineStatusChart />
        </QueryBoundary>

        <QueryBoundary
          fallback={<ChartSkeleton title="Maintenance Cost" variant="bar" />}
          errorTitle="Maintenance Cost"
          errorDescription="Monthly preventive, parts, and corrective spend"
        >
          <MaintenanceCostChart />
        </QueryBoundary>

        <QueryBoundary
          fallback={<ChartSkeleton title="Safety Incidents (Last 24h)" variant="bar" />}
          errorTitle="Safety Incidents (Last 24h)"
          errorDescription="Hourly incident severity breakdown"
        >
          <SafetyIncidentsChart />
        </QueryBoundary>
      </section>

      {summaryQuery.data ? (
        <CriticalPartsCard parts={summaryQuery.data.topCriticalParts} />
      ) : summaryQuery.isPending ? (
        <TableSkeleton title="Top 10 Critical Parts" rows={5} columns={6} />
      ) : (
        <ErrorCard
          title="Top 10 Critical Parts"
          description="Could not load critical parts from the plant summary."
          error={summaryQuery.error}
          onRetry={handleRetrySummary}
        />
      )}

      <QueryBoundary
        fallback={<TableSkeleton title="Recent Activity" rows={6} columns={5} />}
        errorTitle="Recent Activity"
        errorDescription="Latest 10 operational, maintenance, and safety events"
      >
        <RecentActivityCard />
      </QueryBoundary>
    </div>
  );
}
