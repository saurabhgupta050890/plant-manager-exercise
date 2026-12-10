export {
  dashboardSummaryQueryOptions,
  inventoryDistributionQueryOptions,
  machineStatusByCategoryQueryOptions,
  maintenanceCostsQueryOptions,
  recentActivitiesQueryOptions,
  safetyIncidents24hQueryOptions,
  useDashboardSummary,
  useInventoryDistribution,
  useMachineStatusByCategory,
  useMaintenanceCosts,
  useRecentActivities,
  useSafetyIncidents24h,
  useSuspenseInventoryDistribution,
  useSuspenseMachineStatusByCategory,
  useSuspenseMaintenanceCosts,
  useSuspenseRecentActivities,
  useSuspenseSafetyIncidents24h,
} from "./dashboard";
export {
  inventoryDetailQueryOptions,
  inventoryListQueryOptions,
  useInventoryItem,
  useInventoryItems,
} from "./inventory";
export { queryKeys } from "./keys";
export {
  machineDetailQueryOptions,
  machinesListQueryOptions,
  useMachine,
  useMachines,
} from "./machines";
export {
  partDetailQueryOptions,
  partsByMachineQueryOptions,
  partsListQueryOptions,
  usePart,
  useParts,
  usePartsByMachine,
} from "./parts";
export { createQueryClient, queryClient } from "./queryClient";
