import {
  getDashboardSummary,
  getInventoryDistribution,
  getMachineStatusByCategory,
  getMaintenanceCosts,
  getRecentActivities,
  getSafetyIncidents24h,
} from "./dashboard";
import { getInventoryItemById, getInventoryItems } from "./inventory";
import { getMachineById, getMachines } from "./machines";
import { getPartById, getParts, getPartsByMachine } from "./parts";

export { ApiError, toQueryParams } from "./client";
export type {
  ApiClient,
  GetRequestOptions,
  QueryParams,
  QueryParamValue,
  RequestOptions,
} from "./client";

export { createHttpApiClient } from "./httpClient";
export type { HttpApiClientConfig } from "./httpClient";

export { getApiClient, resetApiClient, setApiClient } from "./runtime";

export {
  compareValues,
  configureMockApi,
  createMockApiClient,
  getMockApiConfig,
  matchesSearch,
  mockApiClient,
  mockRequest,
  paginate,
  resolveDefaultMockApiConfig,
} from "./mock";
export type { MockApiConfig, MockRequestOptions } from "./mock";

export {
  getDashboardSummary,
  getInventoryDistribution,
  getMachineStatusByCategory,
  getMaintenanceCosts,
  getRecentActivities,
  getSafetyIncidents24h,
} from "./dashboard";

export { getInventoryItemById, getInventoryItems } from "./inventory";

export { getMachineById, getMachines } from "./machines";

export { getPartById, getParts, getPartsByMachine } from "./parts";

export const api = {
  dashboard: {
    getSummary: getDashboardSummary,
    getInventoryDistribution,
    getMachineStatusByCategory,
    getSafetyIncidents24h,
    getMaintenanceCosts,
    getRecentActivities,
  },
  inventory: {
    list: getInventoryItems,
    getById: getInventoryItemById,
  },
  machines: {
    list: getMachines,
    getById: getMachineById,
  },
  parts: {
    list: getParts,
    getById: getPartById,
    getByMachine: getPartsByMachine,
  },
} as const;
