export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 500, code = "API_ERROR", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryParamValue>;

export interface RequestOptions {
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export interface GetRequestOptions extends RequestOptions {
  params?: QueryParams;
}

export interface ApiClient {
  get<T>(path: string, options?: GetRequestOptions): Promise<T>;
}

export function toQueryParams(input?: object): QueryParams | undefined {
  if (!input) {
    return undefined;
  }
  const params: QueryParams = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    ) {
      params[key] = value;
    }
  }
  return Object.keys(params).length > 0 ? params : undefined;
}
