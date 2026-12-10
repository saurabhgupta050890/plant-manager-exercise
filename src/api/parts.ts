import type { PaginatedResponse, Part, PartDetails, PartListParams } from "../types";
import { toQueryParams } from "./client";
import type { RequestOptions } from "./client";
import { getApiClient } from "./runtime";

export function getParts(
  params?: PartListParams,
  options?: RequestOptions,
): Promise<PaginatedResponse<Part>> {
  return getApiClient().get<PaginatedResponse<Part>>("/parts", {
    ...options,
    params: toQueryParams(params),
  });
}

export function getPartById(id: string, options?: RequestOptions): Promise<PartDetails> {
  return getApiClient().get<PartDetails>(`/parts/${encodeURIComponent(id)}`, options);
}

export function getPartsByMachine(
  machineId: string,
  params?: Omit<PartListParams, "machineId">,
  options?: RequestOptions,
): Promise<PaginatedResponse<Part>> {
  return getApiClient().get<PaginatedResponse<Part>>(
    `/machines/${encodeURIComponent(machineId)}/parts`,
    {
      ...options,
      params: toQueryParams(params),
    },
  );
}
