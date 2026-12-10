import type { Machine, MachineDetails, MachineListParams, PaginatedResponse } from "../types";
import { toQueryParams } from "./client";
import type { RequestOptions } from "./client";
import { getApiClient } from "./runtime";

export function getMachines(
  params?: MachineListParams,
  options?: RequestOptions,
): Promise<PaginatedResponse<Machine>> {
  return getApiClient().get<PaginatedResponse<Machine>>("/machines", {
    ...options,
    params: toQueryParams(params),
  });
}

export function getMachineById(id: string, options?: RequestOptions): Promise<MachineDetails> {
  return getApiClient().get<MachineDetails>(`/machines/${encodeURIComponent(id)}`, options);
}
