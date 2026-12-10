import { useSearch } from "@tanstack/react-router";
import { ArrowDownWideNarrowIcon, ArrowUpNarrowWideIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MachineCategory, MachineSortField, MachineStatus } from "@/types";
import {
  MACHINE_CATEGORY_FILTER_OPTIONS,
  MACHINE_SORT_OPTIONS,
  MACHINE_STATUS_FILTER_OPTIONS,
  MACHINES_ROUTE_PATH,
} from "../constants";
import { useMachinesSearchActions } from "../hooks";
import { hasActiveMachinesFilters } from "../searchParams";
import { MachinesSearch } from "./MachinesSearch";

interface ToolbarSelectProps<T extends string> {
  items: readonly { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  triggerClassName?: string;
}

function ToolbarSelect<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  triggerClassName,
}: ToolbarSelectProps<T>) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) {
          onChange(nextValue as T);
        }
      }}
    >
      <SelectTrigger aria-label={ariaLabel} className={triggerClassName}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function MachinesToolbar() {
  const search = useSearch({ from: MACHINES_ROUTE_PATH });
  const { updateMachinesSearch, resetMachinesSearch } = useMachinesSearchActions();

  const hasActiveFilters = hasActiveMachinesFilters(search);
  const SortDirectionIcon =
    search.sortOrder === "asc" ? ArrowUpNarrowWideIcon : ArrowDownWideNarrowIcon;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <MachinesSearch />

        <div className="flex flex-wrap items-center gap-2">
          <ToolbarSelect<MachineStatus | "all">
            items={MACHINE_STATUS_FILTER_OPTIONS}
            value={search.status}
            onChange={(status) => updateMachinesSearch({ status })}
            ariaLabel="Filter by status"
            triggerClassName="min-w-34"
          />

          <ToolbarSelect<MachineCategory | "all">
            items={MACHINE_CATEGORY_FILTER_OPTIONS}
            value={search.category}
            onChange={(category) => updateMachinesSearch({ category })}
            ariaLabel="Filter by category"
            triggerClassName="min-w-42"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ToolbarSelect<MachineSortField>
          items={MACHINE_SORT_OPTIONS}
          value={search.sortBy}
          onChange={(sortBy) => updateMachinesSearch({ sortBy })}
          ariaLabel="Sort machines by"
          triggerClassName="min-w-44"
        />

        <Button
          variant="outline"
          size="default"
          onClick={() =>
            updateMachinesSearch({
              sortOrder: search.sortOrder === "asc" ? "desc" : "asc",
            })
          }
          aria-label={`Sort order: ${search.sortOrder === "asc" ? "ascending" : "descending"}`}
        >
          <SortDirectionIcon data-icon="inline-start" />
          {search.sortOrder === "asc" ? "Asc" : "Desc"}
        </Button>

        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={resetMachinesSearch}>
            <RotateCcwIcon data-icon="inline-start" />
            Reset
          </Button>
        ) : null}
      </div>
    </div>
  );
}
