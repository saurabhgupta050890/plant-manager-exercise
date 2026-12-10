import { useLocation, useNavigate } from "@tanstack/react-router";
import { getHashParam, setHashParam } from "@/lib/hashParams";
import {
  DEFAULT_MACHINES_SEARCH,
  MACHINE_DETAILS_HASH_KEY,
  MACHINES_ROUTE_PATH,
  type MachinesSearchState,
} from "./constants";

export function useMachinesSearchActions() {
  const navigate = useNavigate({ from: MACHINES_ROUTE_PATH });

  const updateMachinesSearch = (
    patch: Partial<MachinesSearchState>,
    options?: { replace?: boolean },
  ) => {
    void navigate({
      replace: options?.replace,
      search: (prev) => ({
        ...prev,
        ...patch,
        page: patch.page ?? 1,
      }),
    });
  };

  const resetMachinesSearch = () => {
    void navigate({
      search: DEFAULT_MACHINES_SEARCH,
    });
  };

  return {
    updateMachinesSearch,
    resetMachinesSearch,
  };
}

export function useMachineDetailsActions() {
  const navigate = useNavigate({ from: MACHINES_ROUTE_PATH });

  const openMachineDetails = (machineId: string) => {
    void navigate({
      to: ".",
      search: true,
      hash: (prevHash) => setHashParam(prevHash ?? "", MACHINE_DETAILS_HASH_KEY, machineId),
      resetScroll: false,
      hashScrollIntoView: false,
    });
  };

  const closeMachineDetails = () => {
    void navigate({
      to: ".",
      search: true,
      hash: (prevHash) => setHashParam(prevHash ?? "", MACHINE_DETAILS_HASH_KEY, null),
      replace: true,
      resetScroll: false,
      hashScrollIntoView: false,
    });
  };

  return {
    openMachineDetails,
    closeMachineDetails,
  };
}

export function useSelectedMachineId(): string | null {
  return useLocation({
    select: (location) => getHashParam(location.hash, MACHINE_DETAILS_HASH_KEY),
  });
}
