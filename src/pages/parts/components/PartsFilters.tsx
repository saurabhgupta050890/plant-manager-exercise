import { useSearch } from "@tanstack/react-router";
import { RotateCcwIcon } from "lucide-react";
import { FilterSelect } from "@/components/FilterSelect";
import { Button } from "@/components/ui/button";
import type { PartCategory, PartCondition, PartCriticality } from "@/types";
import {
  PART_CATEGORY_FILTER_OPTIONS,
  PART_CONDITION_FILTER_OPTIONS,
  PART_CRITICALITY_FILTER_OPTIONS,
  PARTS_ROUTE_PATH,
} from "../constants";
import { usePartsSearchActions } from "../hooks";
import { hasActivePartsFilters } from "../searchParams";

export function PartsFilters() {
  const search = useSearch({ from: PARTS_ROUTE_PATH });
  const { updatePartsSearch, resetPartsSearch } = usePartsSearchActions();

  const hasActiveFilters = hasActivePartsFilters(search);

  return (
    <>
      <FilterSelect<PartCriticality | "all">
        items={PART_CRITICALITY_FILTER_OPTIONS}
        value={search.criticality}
        onChange={(criticality) => updatePartsSearch({ criticality })}
        ariaLabel="Filter parts by criticality"
        triggerClassName="min-w-36"
      />

      <FilterSelect<PartCondition | "all">
        items={PART_CONDITION_FILTER_OPTIONS}
        value={search.condition}
        onChange={(condition) => updatePartsSearch({ condition })}
        ariaLabel="Filter parts by condition"
        triggerClassName="min-w-40"
      />

      <FilterSelect<PartCategory | "all">
        items={PART_CATEGORY_FILTER_OPTIONS}
        value={search.category}
        onChange={(category) => updatePartsSearch({ category })}
        ariaLabel="Filter parts by category"
        triggerClassName="min-w-40"
      />

      {hasActiveFilters ? (
        <Button variant="ghost" size="sm" onClick={resetPartsSearch}>
          <RotateCcwIcon data-icon="inline-start" />
          Reset
        </Button>
      ) : null}
    </>
  );
}
