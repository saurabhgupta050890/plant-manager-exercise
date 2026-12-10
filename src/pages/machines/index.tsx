import { useQueryClient } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { EmptyCard } from "@/components/card/EmptyCard";
import { ErrorCard } from "@/components/card/ErrorCard";
import { PaginationBar } from "@/components/PaginationBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { machineDetailQueryOptions, useMachines } from "@/queries";
import { MachineCard } from "./components/MachineCard";
import { MachineDetailsDialog } from "./components/MachineDetailsDialog";
import { MachineGridSkeleton } from "./components/MachineGridSkeleton";
import { MachinesToolbar } from "./components/MachinesToolbar";
import { MACHINES_PAGE_SIZE_OPTIONS, MACHINES_ROUTE_PATH } from "./constants";
import { useMachinesSearchActions } from "./hooks";
import { buildMachinesQueryParams, hasActiveMachinesFilters } from "./searchParams";

export default function Machines() {
  const search = useSearch({ from: MACHINES_ROUTE_PATH });
  const queryClient = useQueryClient();
  const { updateMachinesSearch, resetMachinesSearch } = useMachinesSearchActions();

  const machinesQuery = useMachines(buildMachinesQueryParams(search));
  const data = machinesQuery.data;
  const hasActiveFilters = hasActiveMachinesFilters(search);

  const handlePrefetchMachine = (machineId: string) => {
    void queryClient.prefetchQuery(machineDetailQueryOptions(machineId));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Machine Status</h1>
          <p className="text-sm text-muted-foreground">
            Monitor equipment health, uptime, temperature, and scheduled maintenance across the
            plant.
          </p>
        </div>
        {data ? (
          <Badge variant="secondary" className="self-start sm:self-center">
            {machinesQuery.isFetching && machinesQuery.isPlaceholderData
              ? "Updating..."
              : `${data.total} ${data.total === 1 ? "machine" : "machines"}`}
          </Badge>
        ) : null}
      </div>

      <MachinesToolbar />

      {machinesQuery.isPending ? (
        <MachineGridSkeleton count={search.pageSize} />
      ) : machinesQuery.isError || !data ? (
        <ErrorCard
          title="Unable to load machines"
          description="Could not fetch plant machine status."
          error={machinesQuery.error}
          onRetry={() => {
            void machinesQuery.refetch();
          }}
        />
      ) : data.items.length === 0 ? (
        <EmptyCard
          title="No machines match your filters"
          description="Try adjusting your search query, status, or category filter."
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetMachinesSearch}>
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div
            className={cn(
              "grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 lg:grid-cols-3",
              machinesQuery.isPlaceholderData && machinesQuery.isFetching && "opacity-70",
            )}
          >
            {data.items.map((machine) => (
              <MachineCard key={machine.id} machine={machine} onPrefetch={handlePrefetchMachine} />
            ))}
          </div>

          <PaginationBar
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            totalPages={data.totalPages}
            pageSizeOptions={MACHINES_PAGE_SIZE_OPTIONS}
            disabled={machinesQuery.isFetching && machinesQuery.isPlaceholderData}
            onPageChange={(page) => updateMachinesSearch({ page })}
            onPageSizeChange={(pageSize) => updateMachinesSearch({ pageSize, page: 1 })}
          />
        </div>
      )}

      <MachineDetailsDialog />
    </div>
  );
}
