import { ApiError } from "./client";
import type { ApiClient, GetRequestOptions, QueryParams } from "./client";

export interface HttpApiClientConfig {
  baseUrl: string;
  headers?: Record<string, string>;
  fetchImpl?: typeof fetch;
}

function buildRequestUrl(baseUrl: string, path: string, params?: QueryParams): string {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${normalizedBase}${normalizedPath}`;

  if (!params) {
    return url;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `${url}?${query}` : url;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let message = response.statusText || `Request failed with status ${response.status}`;
  let code = `HTTP_${response.status}`;
  let details: unknown;

  try {
    const payload = (await response.json()) as {
      message?: unknown;
      code?: unknown;
      details?: unknown;
    };
    if (typeof payload.message === "string" && payload.message.length > 0) {
      message = payload.message;
    }
    if (typeof payload.code === "string" && payload.code.length > 0) {
      code = payload.code;
    }
    if ("details" in payload) {
      details = payload.details;
    }
  } catch {
    // Non-JSON error body; keep HTTP status fallback.
  }

  return new ApiError(message, response.status, code, details);
}

export function createHttpApiClient(config: HttpApiClientConfig): ApiClient {
  const fetchFn = config.fetchImpl ?? globalThis.fetch;

  return {
    async get<T>(path: string, options?: GetRequestOptions): Promise<T> {
      const url = buildRequestUrl(config.baseUrl, path, options?.params);
      const response = await fetchFn(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...config.headers,
          ...options?.headers,
        },
        signal: options?.signal,
      });

      if (!response.ok) {
        throw await parseErrorResponse(response);
      }

      return (await response.json()) as T;
    },
  };
}
