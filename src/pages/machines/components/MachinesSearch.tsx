import { useSearch } from "@tanstack/react-router";
import { SearchInput } from "@/components/SearchInput";
import { MACHINES_ROUTE_PATH } from "../constants";
import { useMachinesSearchActions } from "../hooks";

export function MachinesSearch() {
  const urlSearch = useSearch({ from: MACHINES_ROUTE_PATH, select: (state) => state.search });
  const { updateMachinesSearch } = useMachinesSearchActions();

  const handleDebouncedChange = (nextSearch: string) => {
    if (nextSearch === urlSearch) {
      return;
    }
    updateMachinesSearch({ search: nextSearch }, { replace: true });
  };

  return (
    <SearchInput
      value={urlSearch}
      onDebouncedChange={handleDebouncedChange}
      aria-label="Search machines"
      placeholder="Search name, code, location, operator..."
      className="sm:max-w-xs"
    />
  );
}
