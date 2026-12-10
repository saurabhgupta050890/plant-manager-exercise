import { useSearch } from "@tanstack/react-router";
import { RotateCcwIcon } from "lucide-react";
import { FilterSelect } from "@/components/FilterSelect";
import { Button } from "@/components/ui/button";
import type { InventoryCategory, InventoryStatus } from "@/types";
import {
  INVENTORY_CATEGORY_FILTER_OPTIONS,
  INVENTORY_ROUTE_PATH,
  INVENTORY_STATUS_FILTER_OPTIONS,
} from "../constants";
import { useInventorySearchActions } from "../hooks";
import { hasActiveInventoryFilters } from "../searchParams";

export function InventoryFilters() {
  const search = useSearch({ from: INVENTORY_ROUTE_PATH });
  const { updateInventorySearch, resetInventorySearch } = useInventorySearchActions();

  const hasActiveFilters = hasActiveInventoryFilters(search);

  return (
    <>
      <FilterSelect<InventoryStatus | "all">
        items={INVENTORY_STATUS_FILTER_OPTIONS}
        value={search.status}
        onChange={(status) => updateInventorySearch({ status })}
        ariaLabel="Filter inventory by status"
        triggerClassName="min-w-36"
      />

      <FilterSelect<InventoryCategory | "all">
        items={INVENTORY_CATEGORY_FILTER_OPTIONS}
        value={search.category}
        onChange={(category) => updateInventorySearch({ category })}
        ariaLabel="Filter inventory by category"
        triggerClassName="min-w-44"
      />

      {hasActiveFilters ? (
        <Button variant="ghost" size="sm" onClick={resetInventorySearch}>
          <RotateCcwIcon data-icon="inline-start" />
          Reset
        </Button>
      ) : null}
    </>
  );
}
