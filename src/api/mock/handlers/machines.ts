import { mockDb } from "../data";
import { MACHINE_STATUS_PRIORITY } from "../../../types";
import type {
  Machine,
  MachineDetails,
  MachineSortField,
  PaginatedResponse,
  SortOrder,
} from "../../../types";
import { ApiError } from "../../client";
import type { QueryParams } from "../../client";
import { compareValues, getNumberParam, getStringParam, matchesSearch, paginate } from "../helpers";

function getMachineSortValue(machine: Machine, field: MachineSortField): string | number {
  switch (field) {
    case "status":
      return MACHINE_STATUS_PRIORITY[machine.status];
    case "name":
      return machine.name;
    case "code":
      return machine.code;
    case "category":
      return machine.category;
    case "uptimePercent":
      return machine.uptimePercent;
    case "temperatureC":
      return machine.temperatureC;
    case "utilizationPercent":
      return machine.utilizationPercent;
    case "nextMaintenanceDate":
      return machine.nextMaintenanceDate;
  }
}

export function handleMachinesList(params?: QueryParams): PaginatedResponse<Machine> {
  const search = getStringParam(params, "search");
  const category = getStringParam(params, "category") ?? "all";
  const status = getStringParam(params, "status") ?? "all";
  const sortBy = (getStringParam(params, "sortBy") ?? "status") as MachineSortField;
  const sortOrder = (getStringParam(params, "sortOrder") ?? "asc") as SortOrder;
  const page = getNumberParam(params, "page") ?? 1;
  const pageSize = getNumberParam(params, "pageSize") ?? 9;

  const filtered = mockDb.machines.filter((machine) => {
    if (category !== "all" && machine.category !== category) {
      return false;
    }
    if (status !== "all" && machine.status !== status) {
      return false;
    }
    return matchesSearch(
      [
        machine.name,
        machine.code,
        machine.location,
        machine.manufacturer,
        machine.model,
        machine.operator,
        machine.notes,
      ],
      search,
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    const primary = compareValues(
      getMachineSortValue(a, sortBy),
      getMachineSortValue(b, sortBy),
      sortOrder,
    );
    if (primary !== 0) {
      return primary;
    }
    return compareValues(a.name, b.name, "asc");
  });

  return paginate(sorted, page, pageSize);
}

export function handleMachineById(id: string): MachineDetails {
  const machine = mockDb.machines.find((entry) => entry.id === id);
  if (!machine) {
    throw new ApiError(`Machine "${id}" was not found.`, 404, "MACHINE_NOT_FOUND");
  }

  const parts = mockDb.parts.filter((part) => part.machineId === id);
  const inventoryItems = mockDb.inventory.filter((item) => item.machineId === id);
  const criticalPartCount = parts.filter((part) => part.criticality === "critical").length;

  return {
    ...machine,
    parts,
    inventoryItems,
    partCount: parts.length,
    inventoryItemCount: inventoryItems.length,
    criticalPartCount,
  };
}
