import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { getMachineById, getMachines } from "../api";
import type { MachineListParams } from "../types";
import { queryKeys } from "./keys";

export function machinesListQueryOptions(params?: MachineListParams) {
  return queryOptions({
    queryKey: queryKeys.machines.list(params),
    queryFn: ({ signal }) => getMachines(params, { signal }),
  });
}

export function machineDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: queryKeys.machines.detail(id),
    queryFn: ({ signal }) => getMachineById(id, { signal }),
    enabled: Boolean(id),
  });
}

export function useMachines(params?: MachineListParams) {
  return useQuery({
    ...machinesListQueryOptions(params),
    placeholderData: keepPreviousData,
  });
}

export function useMachine(id: string) {
  return useQuery(machineDetailQueryOptions(id));
}
