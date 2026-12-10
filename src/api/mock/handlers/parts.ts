import { mockDb } from "../data";
import { PART_CONDITION_PRIORITY, PART_CRITICALITY_PRIORITY } from "../../../types";
import type {
  PaginatedResponse,
  Part,
  PartDetails,
  PartSortField,
  SortOrder,
} from "../../../types";
import { ApiError } from "../../client";
import type { QueryParams } from "../../client";
import { compareValues, getNumberParam, getStringParam, matchesSearch, paginate } from "../helpers";

function getPartSortValue(part: Part, field: PartSortField): string | number {
  switch (field) {
    case "name":
      return part.name;
    case "partNumber":
      return part.partNumber;
    case "category":
      return part.category;
    case "criticality":
      return PART_CRITICALITY_PRIORITY[part.criticality];
    case "condition":
      return PART_CONDITION_PRIORITY[part.condition];
    case "stockQuantity":
      return part.stockQuantity;
    case "unitCost":
      return part.unitCost;
    case "operatingHours":
      return part.operatingHours;
    case "updatedAt":
      return part.updatedAt;
  }
}

function filterAndSortParts(params?: QueryParams): PaginatedResponse<Part> {
  const search = getStringParam(params, "search");
  const category = getStringParam(params, "category") ?? "all";
  const criticality = getStringParam(params, "criticality") ?? "all";
  const condition = getStringParam(params, "condition") ?? "all";
  const machineId = getStringParam(params, "machineId");
  const inventoryItemId = getStringParam(params, "inventoryItemId");
  const sortBy = (getStringParam(params, "sortBy") ?? "criticality") as PartSortField;
  const sortOrder = (getStringParam(params, "sortOrder") ?? "asc") as SortOrder;
  const page = getNumberParam(params, "page") ?? 1;
  const pageSize = getNumberParam(params, "pageSize") ?? 20;

  const filtered = mockDb.parts.filter((part) => {
    if (category !== "all" && part.category !== category) {
      return false;
    }
    if (criticality !== "all" && part.criticality !== criticality) {
      return false;
    }
    if (condition !== "all" && part.condition !== condition) {
      return false;
    }
    if (machineId && part.machineId !== machineId) {
      return false;
    }
    if (inventoryItemId && part.inventoryItemId !== inventoryItemId) {
      return false;
    }
    return matchesSearch([part.name, part.partNumber, part.supplier, part.notes], search);
  });

  const sorted = [...filtered].sort((a, b) => {
    const primary = compareValues(
      getPartSortValue(a, sortBy),
      getPartSortValue(b, sortBy),
      sortOrder,
    );
    if (primary !== 0) {
      return primary;
    }
    const conditionOrder = compareValues(
      PART_CONDITION_PRIORITY[a.condition],
      PART_CONDITION_PRIORITY[b.condition],
      "asc",
    );
    if (conditionOrder !== 0) {
      return conditionOrder;
    }
    return compareValues(a.name, b.name, "asc");
  });

  return paginate(sorted, page, pageSize);
}

export function handlePartsList(params?: QueryParams): PaginatedResponse<Part> {
  return filterAndSortParts(params);
}

export function handlePartById(id: string): PartDetails {
  const part = mockDb.parts.find((entry) => entry.id === id);
  if (!part) {
    throw new ApiError(`Part "${id}" was not found.`, 404, "PART_NOT_FOUND");
  }

  const machine = mockDb.machines.find((m) => m.id === part.machineId);
  const inventoryItem = part.inventoryItemId
    ? mockDb.inventory.find((item) => item.id === part.inventoryItemId)
    : undefined;

  return {
    ...part,
    machineName: machine?.name ?? "Unassigned Machine",
    machineCode: machine?.code ?? "N/A",
    inventoryItemName: inventoryItem?.name ?? null,
  };
}

export function handlePartsByMachine(
  machineId: string,
  params?: QueryParams,
): PaginatedResponse<Part> {
  const machineExists = mockDb.machines.some((entry) => entry.id === machineId);
  if (!machineExists) {
    throw new ApiError(`Machine "${machineId}" does not exist.`, 400, "INVALID_MACHINE_ID");
  }
  return filterAndSortParts({ ...params, machineId });
}
