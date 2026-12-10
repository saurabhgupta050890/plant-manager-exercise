import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  getDashboardSummary,
  getInventoryDistribution,
  getMachineStatusByCategory,
  getMaintenanceCosts,
  getRecentActivities,
  getSafetyIncidents24h,
} from "../api";
import { queryKeys } from "./keys";

export function dashboardSummaryQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: ({ signal }) => getDashboardSummary({ signal }),
    retryOnMount: false,
  });
}

export function inventoryDistributionQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.dashboard.inventoryDistribution(),
    queryFn: ({ signal }) => getInventoryDistribution({ signal }),
  });
}

export function machineStatusByCategoryQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.dashboard.machineStatusByCategory(),
    queryFn: ({ signal }) => getMachineStatusByCategory({ signal }),
  });
}

export function safetyIncidents24hQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.dashboard.safetyIncidents24h(),
    queryFn: ({ signal }) => getSafetyIncidents24h({ signal }),
  });
}

export function maintenanceCostsQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.dashboard.maintenanceCosts(),
    queryFn: ({ signal }) => getMaintenanceCosts({ signal }),
  });
}

export function recentActivitiesQueryOptions(limit = 10) {
  return queryOptions({
    queryKey: queryKeys.dashboard.recentActivities(limit),
    queryFn: ({ signal }) => getRecentActivities(limit, { signal }),
  });
}

export function useDashboardSummary() {
  return useQuery(dashboardSummaryQueryOptions());
}

export function useInventoryDistribution() {
  return useQuery(inventoryDistributionQueryOptions());
}

export function useMachineStatusByCategory() {
  return useQuery(machineStatusByCategoryQueryOptions());
}

export function useSafetyIncidents24h() {
  return useQuery(safetyIncidents24hQueryOptions());
}

export function useMaintenanceCosts() {
  return useQuery(maintenanceCostsQueryOptions());
}

export function useRecentActivities(limit = 10) {
  return useQuery(recentActivitiesQueryOptions(limit));
}

export function useSuspenseInventoryDistribution() {
  return useSuspenseQuery(inventoryDistributionQueryOptions());
}

export function useSuspenseMachineStatusByCategory() {
  return useSuspenseQuery(machineStatusByCategoryQueryOptions());
}

export function useSuspenseSafetyIncidents24h() {
  return useSuspenseQuery(safetyIncidents24hQueryOptions());
}

export function useSuspenseMaintenanceCosts() {
  return useSuspenseQuery(maintenanceCostsQueryOptions());
}

export function useSuspenseRecentActivities(limit = 10) {
  return useSuspenseQuery(recentActivitiesQueryOptions(limit));
}
