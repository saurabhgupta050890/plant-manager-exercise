import { mockDb } from "../data";
import type {
  InventoryItem,
  InventoryItemDetails,
  InventorySortField,
  PaginatedResponse,
  SortOrder,
} from "../../../types";
import { ApiError } from "../../client";
import type { QueryParams } from "../../client";
import { compareValues, getNumberParam, getStringParam, matchesSearch, paginate } from "../helpers";

function getInventorySortValue(item: InventoryItem, field: InventorySortField): string | number {
  switch (field) {
    case "name":
      return item.name;
    case "sku":
      return item.sku;
    case "category":
      return item.category;
    case "quantity":
      return item.quantity;
    case "unitCost":
      return item.unitCost;
    case "status":
      return item.status;
    case "updatedAt":
      return item.updatedAt;
  }
}

export function handleInventoryList(params?: QueryParams): PaginatedResponse<InventoryItem> {
  const search = getStringParam(params, "search");
  const category = getStringParam(params, "category") ?? "all";
  const status = getStringParam(params, "status") ?? "all";
  const machineId = getStringParam(params, "machineId");
  const sortBy = (getStringParam(params, "sortBy") ?? "updatedAt") as InventorySortField;
  const sortOrder = (getStringParam(params, "sortOrder") ?? "desc") as SortOrder;
  const page = getNumberParam(params, "page") ?? 1;
  const pageSize = getNumberParam(params, "pageSize") ?? 20;

  const filtered = mockDb.inventory.filter((item) => {
    if (category !== "all" && item.category !== category) {
      return false;
    }
    if (status !== "all" && item.status !== status) {
      return false;
    }
    if (machineId && item.machineId !== machineId) {
      return false;
    }
    return matchesSearch(
      [item.name, item.sku, item.supplier, item.location, item.description],
      search,
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    const primary = compareValues(
      getInventorySortValue(a, sortBy),
      getInventorySortValue(b, sortBy),
      sortOrder,
    );
    if (primary !== 0) {
      return primary;
    }
    return compareValues(a.name, b.name, "asc");
  });

  return paginate(sorted, page, pageSize);
}

export function handleInventoryById(id: string): InventoryItemDetails {
  const item = mockDb.inventory.find((entry) => entry.id === id);
  if (!item) {
    throw new ApiError(`Inventory item "${id}" was not found.`, 404, "INVENTORY_NOT_FOUND");
  }

  const machine = mockDb.machines.find((m) => m.id === item.machineId);
  const linkedPartSet = new Set(item.partIds);
  const parts = mockDb.parts.filter(
    (part) => linkedPartSet.has(part.id) || part.inventoryItemId === item.id,
  );

  return {
    ...item,
    machineName: machine?.name ?? "Unassigned Machine",
    machineCode: machine?.code ?? "N/A",
    parts,
  };
}
