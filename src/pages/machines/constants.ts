import { formatEnumLabel } from "@/lib/format";
import {
  type InventoryStatus,
  MACHINE_CATEGORIES,
  MACHINE_STATUSES,
  type MachineCategory,
  type MachineSortField,
  type MachineStatus,
  type PartCondition,
  type PartCriticality,
  type SortOrder,
} from "@/types";

export const MACHINES_ROUTE_PATH = "/machines" as const;

export const MACHINE_DETAILS_HASH_KEY = "machineId";

export const DEFAULT_MACHINES_PAGE_SIZE = 9;

export const MACHINES_PAGE_SIZE_OPTIONS = [6, 9, 12, 18] as const;

export const MACHINE_SORT_OPTIONS: readonly { label: string; value: MachineSortField }[] = [
  { label: "Sort: Status Priority", value: "status" },
  { label: "Sort: Name", value: "name" },
  { label: "Sort: Code", value: "code" },
  { label: "Sort: Category", value: "category" },
  { label: "Sort: Uptime %", value: "uptimePercent" },
  { label: "Sort: Temperature", value: "temperatureC" },
  { label: "Sort: Utilization %", value: "utilizationPercent" },
  { label: "Sort: Next Maintenance", value: "nextMaintenanceDate" },
];

export const MACHINE_SORT_FIELDS: readonly MachineSortField[] = MACHINE_SORT_OPTIONS.map(
  (option) => option.value,
);

export const MACHINE_STATUS_FILTER_OPTIONS: readonly {
  label: string;
  value: MachineStatus | "all";
}[] = [
  { label: "All Statuses", value: "all" },
  ...MACHINE_STATUSES.map((status) => ({
    label: formatEnumLabel(status),
    value: status,
  })),
];

export const MACHINE_CATEGORY_FILTER_OPTIONS: readonly {
  label: string;
  value: MachineCategory | "all";
}[] = [
  { label: "All Categories", value: "all" },
  ...MACHINE_CATEGORIES.map((category) => ({
    label: category,
    value: category,
  })),
];

export interface MachinesSearchState {
  search: string;
  category: MachineCategory | "all";
  status: MachineStatus | "all";
  sortBy: MachineSortField;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
}

export const DEFAULT_MACHINES_SEARCH: MachinesSearchState = {
  search: "",
  category: "all",
  status: "all",
  sortBy: "status",
  sortOrder: "asc",
  page: 1,
  pageSize: DEFAULT_MACHINES_PAGE_SIZE,
};

export const MACHINE_STATUS_BADGE_VARIANT: Record<
  MachineStatus,
  "destructive" | "secondary" | "outline"
> = {
  critical: "destructive",
  warning: "secondary",
  normal: "outline",
};

export const PART_CRITICALITY_BADGE_VARIANT: Record<
  PartCriticality,
  "destructive" | "default" | "secondary" | "outline"
> = {
  critical: "destructive",
  high: "default",
  medium: "secondary",
  low: "outline",
};

export const PART_CONDITION_BADGE_VARIANT: Record<
  PartCondition,
  "destructive" | "secondary" | "outline"
> = {
  failed: "destructive",
  needs_replacement: "destructive",
  worn: "secondary",
  healthy: "outline",
};

export const INVENTORY_STATUS_BADGE_VARIANT: Record<
  InventoryStatus,
  "destructive" | "secondary" | "outline"
> = {
  out_of_stock: "destructive",
  low_stock: "secondary",
  in_stock: "outline",
};
