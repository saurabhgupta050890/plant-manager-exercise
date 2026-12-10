import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { getPartById, getParts, getPartsByMachine } from "../api";
import type { PartListParams } from "../types";
import { queryKeys } from "./keys";

export function partsListQueryOptions(params?: PartListParams) {
  return queryOptions({
    queryKey: queryKeys.parts.list(params),
    queryFn: ({ signal }) => getParts(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function partDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: queryKeys.parts.detail(id),
    queryFn: ({ signal }) => getPartById(id, { signal }),
    enabled: Boolean(id),
  });
}

export function partsByMachineQueryOptions(
  machineId: string,
  params?: Omit<PartListParams, "machineId">,
) {
  return queryOptions({
    queryKey: queryKeys.parts.byMachine(machineId, params),
    queryFn: ({ signal }) => getPartsByMachine(machineId, params, { signal }),
    enabled: Boolean(machineId),
    placeholderData: keepPreviousData,
  });
}

export function useParts(params?: PartListParams) {
  return useQuery(partsListQueryOptions(params));
}

export function usePart(id: string) {
  return useQuery(partDetailQueryOptions(id));
}

export function usePartsByMachine(machineId: string, params?: Omit<PartListParams, "machineId">) {
  return useQuery(partsByMachineQueryOptions(machineId, params));
}
