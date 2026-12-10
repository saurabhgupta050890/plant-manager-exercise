import type {
  InventoryCategory,
  InventoryStatus,
  MachineCategory,
  MachineStatus,
  PartCategory,
  PartCondition,
  PartCriticality,
} from "./plant";

export type SortOrder = "asc" | "desc";

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type InventorySortField =
  | "name"
  | "sku"
  | "category"
  | "quantity"
  | "unitCost"
  | "status"
  | "updatedAt";

export interface InventoryListParams extends PaginationParams {
  search?: string;
  category?: InventoryCategory | "all";
  status?: InventoryStatus | "all";
  machineId?: string;
  sortBy?: InventorySortField;
  sortOrder?: SortOrder;
}

export type MachineSortField =
  | "status"
  | "name"
  | "code"
  | "category"
  | "uptimePercent"
  | "temperatureC"
  | "utilizationPercent"
  | "nextMaintenanceDate";

export interface MachineListParams extends PaginationParams {
  search?: string;
  category?: MachineCategory | "all";
  status?: MachineStatus | "all";
  sortBy?: MachineSortField;
  sortOrder?: SortOrder;
}

export type PartSortField =
  | "name"
  | "partNumber"
  | "category"
  | "criticality"
  | "condition"
  | "stockQuantity"
  | "unitCost"
  | "operatingHours"
  | "updatedAt";

export interface PartListParams extends PaginationParams {
  search?: string;
  category?: PartCategory | "all";
  criticality?: PartCriticality | "all";
  condition?: PartCondition | "all";
  machineId?: string;
  inventoryItemId?: string;
  sortBy?: PartSortField;
  sortOrder?: SortOrder;
}
