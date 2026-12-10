export const PLANT_STATUSES = ["operational", "maintenance", "offline"] as const;
export type PlantStatus = (typeof PLANT_STATUSES)[number];

export const MACHINE_CATEGORIES = [
  "CNC Machining",
  "Assembly",
  "Packaging",
  "Hydraulic Press",
  "Robotics",
  "Quality Inspection",
] as const;
export type MachineCategory = (typeof MACHINE_CATEGORIES)[number];

export const MACHINE_STATUSES = ["critical", "warning", "normal"] as const;
export type MachineStatus = (typeof MACHINE_STATUSES)[number];

export const MACHINE_STATUS_PRIORITY: Record<MachineStatus, number> = {
  critical: 0,
  warning: 1,
  normal: 2,
};

export const INVENTORY_CATEGORIES = [
  "Raw Materials",
  "Spare Parts",
  "Consumables",
  "Lubricants & Fluids",
  "Tools & Dies",
  "Safety Gear",
] as const;
export type InventoryCategory = (typeof INVENTORY_CATEGORIES)[number];

export const INVENTORY_STATUSES = ["in_stock", "low_stock", "out_of_stock"] as const;
export type InventoryStatus = (typeof INVENTORY_STATUSES)[number];

export const PART_CATEGORIES = [
  "Mechanical",
  "Electrical",
  "Hydraulic",
  "Pneumatic",
  "Sensor & Control",
  "Wear Component",
] as const;
export type PartCategory = (typeof PART_CATEGORIES)[number];

export const PART_CRITICALITIES = ["critical", "high", "medium", "low"] as const;
export type PartCriticality = (typeof PART_CRITICALITIES)[number];

export const PART_CRITICALITY_PRIORITY: Record<PartCriticality, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PART_CONDITIONS = ["healthy", "worn", "needs_replacement", "failed"] as const;
export type PartCondition = (typeof PART_CONDITIONS)[number];

export const PART_CONDITION_PRIORITY: Record<PartCondition, number> = {
  failed: 0,
  needs_replacement: 1,
  worn: 2,
  healthy: 3,
};

export const SAFETY_INCIDENT_SEVERITIES = ["near_miss", "minor", "major"] as const;
export type SafetyIncidentSeverity = (typeof SAFETY_INCIDENT_SEVERITIES)[number];

export const ACTIVITY_ENTITY_TYPES = ["inventory", "machine", "part", "safety"] as const;
export type ActivityEntityType = (typeof ACTIVITY_ENTITY_TYPES)[number];

export const ACTIVITY_SEVERITIES = ["info", "warning", "critical"] as const;
export type ActivitySeverity = (typeof ACTIVITY_SEVERITIES)[number];

export interface Plant {
  id: string;
  name: string;
  code: string;
  location: string;
  manager: string;
  status: PlantStatus;
  totalAreaSqFt: number;
  establishedYear: number;
}

export interface Machine {
  id: string;
  plantId: string;
  code: string;
  name: string;
  category: MachineCategory;
  status: MachineStatus;
  location: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  uptimePercent: number;
  temperatureC: number;
  utilizationPercent: number;
  operator: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  notes: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  plantId: string;
  machineId: string;
  partIds: string[];
  sku: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  minStockLevel: number;
  maxStockLevel: number;
  unitCost: number;
  status: InventoryStatus;
  location: string;
  supplier: string;
  lastRestockedAt: string;
  updatedAt: string;
  description: string;
}

export interface Part {
  id: string;
  machineId: string;
  inventoryItemId: string | null;
  partNumber: string;
  name: string;
  category: PartCategory;
  criticality: PartCriticality;
  condition: PartCondition;
  stockQuantity: number;
  minThreshold: number;
  unitCost: number;
  supplier: string;
  leadTimeDays: number;
  lifespanHours: number;
  operatingHours: number;
  lastReplacedAt: string;
  updatedAt: string;
  notes: string;
}

export interface MachineDetails extends Machine {
  parts: Part[];
  inventoryItems: InventoryItem[];
  partCount: number;
  inventoryItemCount: number;
  criticalPartCount: number;
}

export interface InventoryItemDetails extends InventoryItem {
  machineName: string;
  machineCode: string;
  parts: Part[];
}

export interface PartDetails extends Part {
  machineName: string;
  machineCode: string;
  inventoryItemName: string | null;
}

export interface SafetyIncident {
  id: string;
  plantId: string;
  machineId: string | null;
  timestamp: string;
  hourLabel: string;
  severity: SafetyIncidentSeverity;
  category: string;
  location: string;
  description: string;
  reportedBy: string;
  resolved: boolean;
}

export interface SafetyIncidentHourlyPoint {
  hour: string;
  timestamp: string;
  nearMiss: number;
  minor: number;
  major: number;
  total: number;
}

export interface SafetyIncidents24hResponse {
  hourly: SafetyIncidentHourlyPoint[];
  incidents: SafetyIncident[];
  total: number;
}

export interface MonthlyMaintenanceCost {
  month: string;
  monthIndex: number;
  year: number;
  preventive: number;
  corrective: number;
  partsCost: number;
  total: number;
}

export interface ActivityLog {
  id: string;
  plantId: string;
  timestamp: string;
  actor: string;
  action: string;
  entityType: ActivityEntityType;
  entityId: string;
  entityName: string;
  summary: string;
  severity: ActivitySeverity;
}

export interface DashboardOverview {
  totalInventoryItems: number;
  totalInventoryUnits: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalInventoryValue: number;
  totalMachines: number;
  criticalMachines: number;
  warningMachines: number;
  normalMachines: number;
  averageUptimePercent: number;
  totalParts: number;
  criticalPartsCount: number;
  safetyIncidents24hCount: number;
  ytdMaintenanceCost: number;
}

export interface InventoryDistributionPoint {
  category: InventoryCategory;
  itemCount: number;
  totalQuantity: number;
  totalValue: number;
}

export interface MachineStatusByCategoryPoint {
  category: MachineCategory;
  critical: number;
  warning: number;
  normal: number;
  total: number;
}

export interface CriticalPartSummary {
  id: string;
  partNumber: string;
  name: string;
  machineId: string;
  machineName: string;
  machineCode: string;
  category: PartCategory;
  criticality: PartCriticality;
  condition: PartCondition;
  stockQuantity: number;
  minThreshold: number;
  wearPercent: number;
  leadTimeDays: number;
}

export interface DashboardSummary {
  plant: Plant;
  overview: DashboardOverview;
  topCriticalParts: CriticalPartSummary[];
}
