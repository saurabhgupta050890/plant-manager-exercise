import type {
  ActivityLog,
  DashboardSummary,
  InventoryDistributionPoint,
  MachineStatusByCategoryPoint,
  MonthlyMaintenanceCost,
  SafetyIncidents24hResponse,
} from "../types";
import type { RequestOptions } from "./client";
import { getApiClient } from "./runtime";

export function getDashboardSummary(options?: RequestOptions): Promise<DashboardSummary> {
  return getApiClient().get<DashboardSummary>("/dashboard/summary", options);
}

export function getInventoryDistribution(
  options?: RequestOptions,
): Promise<InventoryDistributionPoint[]> {
  return getApiClient().get<InventoryDistributionPoint[]>(
    "/dashboard/charts/inventory-distribution",
    options,
  );
}

export function getMachineStatusByCategory(
  options?: RequestOptions,
): Promise<MachineStatusByCategoryPoint[]> {
  return getApiClient().get<MachineStatusByCategoryPoint[]>(
    "/dashboard/charts/machine-status-by-category",
    options,
  );
}

export function getSafetyIncidents24h(
  options?: RequestOptions,
): Promise<SafetyIncidents24hResponse> {
  return getApiClient().get<SafetyIncidents24hResponse>(
    "/dashboard/charts/safety-incidents-24h",
    options,
  );
}

export function getMaintenanceCosts(options?: RequestOptions): Promise<MonthlyMaintenanceCost[]> {
  return getApiClient().get<MonthlyMaintenanceCost[]>(
    "/dashboard/charts/maintenance-costs",
    options,
  );
}

export function getRecentActivities(limit = 10, options?: RequestOptions): Promise<ActivityLog[]> {
  return getApiClient().get<ActivityLog[]>("/dashboard/activities", {
    ...options,
    params: { limit },
  });
}
