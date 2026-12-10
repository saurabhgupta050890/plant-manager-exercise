import { normalizePath } from "@/lib/utils";
import { ApiError } from "../client";
import type { ApiClient, GetRequestOptions, QueryParams } from "../client";
import {
  handleDashboardSummary,
  handleInventoryDistribution,
  handleMachineStatusByCategory,
  handleMaintenanceCosts,
  handleRecentActivities,
  handleSafetyIncidents24h,
} from "./handlers/dashboard";
import { handleInventoryById, handleInventoryList } from "./handlers/inventory";
import { handleMachineById, handleMachinesList } from "./handlers/machines";
import { handlePartById, handlePartsByMachine, handlePartsList } from "./handlers/parts";

export interface MockApiConfig {
  minDelayMs: number;
  maxDelayMs: number;
  errorRate: number;
}

export interface MockRequestOptions {
  signal?: AbortSignal;
  delayMs?: number;
}

function parseEnvNumber(
  raw: string | undefined,
  fallback: number,
  bounds?: { min?: number; max?: number },
): number {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  let value = parsed;
  if (typeof bounds?.min === "number") {
    value = Math.max(bounds.min, value);
  }
  if (typeof bounds?.max === "number") {
    value = Math.min(bounds.max, value);
  }
  return value;
}

export function resolveDefaultMockApiConfig(
  env?: Partial<ImportMetaEnv> & { MODE?: string },
): MockApiConfig {
  const sourceEnv =
    env ??
    (typeof import.meta !== "undefined" && typeof import.meta.env !== "undefined"
      ? import.meta.env
      : undefined);

  const isTest = sourceEnv?.MODE === "test";
  const defaultMinDelay = isTest ? 0 : 150;
  const defaultMaxDelay = isTest ? 0 : 300;

  const minDelayMs = parseEnvNumber(sourceEnv?.VITE_MOCK_API_MIN_DELAY_MS, defaultMinDelay, {
    min: 0,
  });
  const maxDelayMs = parseEnvNumber(
    sourceEnv?.VITE_MOCK_API_MAX_DELAY_MS,
    Math.max(minDelayMs, defaultMaxDelay),
    { min: minDelayMs },
  );
  const errorRate = parseEnvNumber(sourceEnv?.VITE_MOCK_API_ERROR_RATE, 0, {
    min: 0,
    max: 1,
  });

  return {
    minDelayMs,
    maxDelayMs,
    errorRate,
  };
}

let config: MockApiConfig = resolveDefaultMockApiConfig();

export function configureMockApi(partial: Partial<MockApiConfig>): void {
  config = { ...config, ...partial };
}

export function getMockApiConfig(): MockApiConfig {
  return { ...config };
}

function createAbortError(): Error {
  if (typeof DOMException !== "undefined") {
    return new DOMException("The request was aborted.", "AbortError");
  }
  const error = new Error("The request was aborted.");
  error.name = "AbortError";
  return error;
}

function computeDelay(overrideMs?: number): number {
  if (typeof overrideMs === "number") {
    return Math.max(0, overrideMs);
  }
  const min = Math.max(0, config.minDelayMs);
  const max = Math.max(min, config.maxDelayMs);
  if (max === 0) {
    return 0;
  }
  return Math.floor(min + Math.random() * (max - min + 1));
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }
  if (ms <= 0) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      reject(createAbortError());
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function mockRequest<T>(operation: () => T, options?: MockRequestOptions): Promise<T> {
  const signal = options?.signal;
  if (signal?.aborted) {
    throw createAbortError();
  }

  await wait(computeDelay(options?.delayMs), signal);

  if (signal?.aborted) {
    throw createAbortError();
  }

  if (config.errorRate > 0 && Math.random() < config.errorRate) {
    throw new ApiError(
      "Simulated network error while contacting plant service.",
      503,
      "SERVICE_UNAVAILABLE",
    );
  }

  const result = operation();
  return structuredClone(result);
}

function dispatchMockGet(path: string, params?: QueryParams): unknown {
  const normalized = normalizePath(path);

  switch (normalized) {
    case "/dashboard/summary":
      return handleDashboardSummary();
    case "/dashboard/charts/inventory-distribution":
      return handleInventoryDistribution();
    case "/dashboard/charts/machine-status-by-category":
      return handleMachineStatusByCategory();
    case "/dashboard/charts/safety-incidents-24h":
      return handleSafetyIncidents24h();
    case "/dashboard/charts/maintenance-costs":
      return handleMaintenanceCosts();
    case "/dashboard/activities":
      return handleRecentActivities(params);
    case "/inventory":
      return handleInventoryList(params);
    case "/machines":
      return handleMachinesList(params);
    case "/parts":
      return handlePartsList(params);
    default:
      break;
  }

  const inventoryMatch = /^\/inventory\/([^/]+)$/.exec(normalized);
  if (inventoryMatch) {
    return handleInventoryById(decodeURIComponent(inventoryMatch[1]));
  }

  const machinePartsMatch = /^\/machines\/([^/]+)\/parts$/.exec(normalized);
  if (machinePartsMatch) {
    return handlePartsByMachine(decodeURIComponent(machinePartsMatch[1]), params);
  }

  const machineMatch = /^\/machines\/([^/]+)$/.exec(normalized);
  if (machineMatch) {
    return handleMachineById(decodeURIComponent(machineMatch[1]));
  }

  const partMatch = /^\/parts\/([^/]+)$/.exec(normalized);
  if (partMatch) {
    return handlePartById(decodeURIComponent(partMatch[1]));
  }

  throw new ApiError(`Mock route "${normalized}" not found.`, 404, "ROUTE_NOT_FOUND");
}

export function createMockApiClient(): ApiClient {
  return {
    get<T>(path: string, options?: GetRequestOptions): Promise<T> {
      return mockRequest(() => dispatchMockGet(path, options?.params) as T, {
        signal: options?.signal,
      });
    },
  };
}

export const mockApiClient: ApiClient = createMockApiClient();
