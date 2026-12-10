import type { ApiClient } from "./client";
import { mockApiClient } from "./mock";

let activeClient: ApiClient = mockApiClient;

export function getApiClient(): ApiClient {
  return activeClient;
}

export function setApiClient(client: ApiClient): void {
  activeClient = client;
}

export function resetApiClient(): void {
  activeClient = mockApiClient;
}
