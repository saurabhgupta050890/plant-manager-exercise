import type { InventoryListParams, MachineListParams, PartListParams } from "../types";

export const queryKeys = {
  dashboard: {
    all: ["dashboard"] as const,
    summary: () => [...queryKeys.dashboard.all, "summary"] as const,
    inventoryDistribution: () => [...queryKeys.dashboard.all, "inventoryDistribution"] as const,
    machineStatusByCategory: () => [...queryKeys.dashboard.all, "machineStatusByCategory"] as const,
    safetyIncidents24h: () => [...queryKeys.dashboard.all, "safetyIncidents24h"] as const,
    maintenanceCosts: () => [...queryKeys.dashboard.all, "maintenanceCosts"] as const,
    recentActivities: (limit = 10) =>
      [...queryKeys.dashboard.all, "recentActivities", limit] as const,
  },
  inventory: {
    all: ["inventory"] as const,
    lists: () => [...queryKeys.inventory.all, "list"] as const,
    list: (params?: InventoryListParams) => [...queryKeys.inventory.lists(), params ?? {}] as const,
    detail: (id: string) => [...queryKeys.inventory.all, "detail", id] as const,
  },
  machines: {
    all: ["machines"] as const,
    lists: () => [...queryKeys.machines.all, "list"] as const,
    list: (params?: MachineListParams) => [...queryKeys.machines.lists(), params ?? {}] as const,
    detail: (id: string) => [...queryKeys.machines.all, "detail", id] as const,
  },
  parts: {
    all: ["parts"] as const,
    lists: () => [...queryKeys.parts.all, "list"] as const,
    list: (params?: PartListParams) => [...queryKeys.parts.lists(), params ?? {}] as const,
    byMachine: (machineId: string, params?: Omit<PartListParams, "machineId">) =>
      [...queryKeys.parts.all, "byMachine", machineId, params ?? {}] as const,
    detail: (id: string) => [...queryKeys.parts.all, "detail", id] as const,
  },
} as const;
