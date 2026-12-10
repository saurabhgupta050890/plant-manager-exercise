import { mockDb, SAFETY_INCIDENT_HOURS } from "../data";
import {
  INVENTORY_CATEGORIES,
  MACHINE_CATEGORIES,
  PART_CONDITION_PRIORITY,
  PART_CRITICALITY_PRIORITY,
} from "../../../types";
import type {
  ActivityLog,
  CriticalPartSummary,
  DashboardOverview,
  DashboardSummary,
  InventoryDistributionPoint,
  MachineStatusByCategoryPoint,
  MonthlyMaintenanceCost,
  SafetyIncidentHourlyPoint,
  SafetyIncidents24hResponse,
} from "../../../types";
import type { QueryParams } from "../../client";
import { getNumberParam } from "../helpers";

function computeOverview(): DashboardOverview {
  const { machines, inventory, parts, safetyIncidents, maintenanceCosts } = mockDb;

  const totalInventoryUnits = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const totalInventoryValue = Number(
    inventory.reduce((sum, item) => sum + item.quantity * item.unitCost, 0).toFixed(2),
  );
  const lowStockItems = inventory.filter((item) => item.status === "low_stock").length;
  const outOfStockItems = inventory.filter((item) => item.status === "out_of_stock").length;

  const criticalMachines = machines.filter((m) => m.status === "critical").length;
  const warningMachines = machines.filter((m) => m.status === "warning").length;
  const normalMachines = machines.filter((m) => m.status === "normal").length;

  const averageUptimePercent =
    machines.length > 0
      ? Number((machines.reduce((sum, m) => sum + m.uptimePercent, 0) / machines.length).toFixed(1))
      : 0;

  const criticalPartsCount = parts.filter((part) => part.criticality === "critical").length;
  const ytdMaintenanceCost = maintenanceCosts.reduce((sum, cost) => sum + cost.total, 0);

  return {
    totalInventoryItems: inventory.length,
    totalInventoryUnits,
    lowStockItems,
    outOfStockItems,
    totalInventoryValue,
    totalMachines: machines.length,
    criticalMachines,
    warningMachines,
    normalMachines,
    averageUptimePercent,
    totalParts: parts.length,
    criticalPartsCount,
    safetyIncidents24hCount: safetyIncidents.length,
    ytdMaintenanceCost,
  };
}

function computeTopCriticalParts(limit = 10): CriticalPartSummary[] {
  const safeLimit = Math.max(1, limit);
  const machineMap = new Map(mockDb.machines.map((m) => [m.id, m]));

  const ranked = [...mockDb.parts].sort((a, b) => {
    const critDiff =
      PART_CRITICALITY_PRIORITY[a.criticality] - PART_CRITICALITY_PRIORITY[b.criticality];
    if (critDiff !== 0) {
      return critDiff;
    }

    const condDiff = PART_CONDITION_PRIORITY[a.condition] - PART_CONDITION_PRIORITY[b.condition];
    if (condDiff !== 0) {
      return condDiff;
    }

    const deficitA = a.minThreshold - a.stockQuantity;
    const deficitB = b.minThreshold - b.stockQuantity;
    if (deficitB !== deficitA) {
      return deficitB - deficitA;
    }

    const wearA = a.lifespanHours > 0 ? a.operatingHours / a.lifespanHours : 0;
    const wearB = b.lifespanHours > 0 ? b.operatingHours / b.lifespanHours : 0;
    return wearB - wearA;
  });

  return ranked.slice(0, safeLimit).map((part) => {
    const machine = machineMap.get(part.machineId);
    const wearPercent =
      part.lifespanHours > 0
        ? Math.min(100, Math.round((part.operatingHours / part.lifespanHours) * 100))
        : 0;

    return {
      id: part.id,
      partNumber: part.partNumber,
      name: part.name,
      machineId: part.machineId,
      machineName: machine?.name ?? "Unassigned Machine",
      machineCode: machine?.code ?? "N/A",
      category: part.category,
      criticality: part.criticality,
      condition: part.condition,
      stockQuantity: part.stockQuantity,
      minThreshold: part.minThreshold,
      wearPercent,
      leadTimeDays: part.leadTimeDays,
    };
  });
}

export function handleDashboardSummary(): DashboardSummary {
  return {
    plant: mockDb.plant,
    overview: computeOverview(),
    topCriticalParts: computeTopCriticalParts(10),
  };
}

export function handleInventoryDistribution(): InventoryDistributionPoint[] {
  return INVENTORY_CATEGORIES.map((category) => {
    const items = mockDb.inventory.filter((item) => item.category === category);
    return {
      category,
      itemCount: items.length,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      totalValue: Number(
        items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0).toFixed(2),
      ),
    };
  });
}

export function handleMachineStatusByCategory(): MachineStatusByCategoryPoint[] {
  return MACHINE_CATEGORIES.map((category) => {
    const group = mockDb.machines.filter((m) => m.category === category);
    const critical = group.filter((m) => m.status === "critical").length;
    const warning = group.filter((m) => m.status === "warning").length;
    const normal = group.filter((m) => m.status === "normal").length;
    return {
      category,
      critical,
      warning,
      normal,
      total: group.length,
    };
  });
}

export function handleSafetyIncidents24h(): SafetyIncidents24hResponse {
  const incidents = mockDb.safetyIncidents
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  const bucketMap = new Map<string, SafetyIncidentHourlyPoint>();
  for (const slot of SAFETY_INCIDENT_HOURS) {
    bucketMap.set(slot.hour, {
      hour: slot.hour,
      timestamp: slot.timestamp,
      nearMiss: 0,
      minor: 0,
      major: 0,
      total: 0,
    });
  }

  for (const incident of incidents) {
    const bucket = bucketMap.get(incident.hourLabel);
    if (!bucket) {
      continue;
    }
    if (incident.severity === "near_miss") {
      bucket.nearMiss += 1;
    } else if (incident.severity === "minor") {
      bucket.minor += 1;
    } else {
      bucket.major += 1;
    }
    bucket.total += 1;
  }

  return {
    hourly: Array.from(bucketMap.values()),
    incidents,
    total: incidents.length,
  };
}

export function handleMaintenanceCosts(): MonthlyMaintenanceCost[] {
  return mockDb.maintenanceCosts.slice().sort((a, b) => a.monthIndex - b.monthIndex);
}

export function handleRecentActivities(params?: QueryParams): ActivityLog[] {
  const limit = Math.max(1, getNumberParam(params, "limit") ?? 10);
  return mockDb.activities
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, limit);
}
