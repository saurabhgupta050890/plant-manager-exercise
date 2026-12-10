import type { Machine, MachineDetails, MachineListParams } from "../types";
import { toQueryParams } from "./client";
import type { RequestOptions } from "./client";
import { getApiClient } from "./runtime";

export function getMachines(
  params?: MachineListParams,
  options?: RequestOptions,
): Promise<Machine[]> {
  return getApiClient().get<Machine[]>("/machines", {
    ...options,
    params: toQueryParams(params),
  });
}

export function getMachineById(id: string, options?: RequestOptions): Promise<MachineDetails> {
  return getApiClient().get<MachineDetails>(`/machines/${encodeURIComponent(id)}`, options);
}
