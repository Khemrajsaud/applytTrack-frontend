import { ApiError } from "./api-error";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export const AUTH_UNAUTHORIZED_EVENT = "applytrack:auth-unauthorized";

type RefreshHandler = () => Promise<string | null>;
let refreshHandler: RefreshHandler | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export function setAuthRefreshHandler(handler: RefreshHandler | null) {
  refreshHandler = handler;
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  accessToken?: string | null;
  getAccessToken?: () => Promise<string | null>;
  json?: unknown;
  /** Include browser credentials (cookies). Defaults to true for API auth flows. */
  credentials?: RequestCredentials;
  /** Skip CSRF header injection for this request. */
  skipCsrf?: boolean;
  /** Skip automatic 401 refresh+retry for this request. */
  skipAuthRetry?: boolean;
  /** Internal flag to avoid infinite refresh retries. */
  _retried?: boolean;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${name}=`));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(name.length + 1));
  } catch {
    return match.slice(name.length + 1);
  }
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload !== "object" || payload === null || !("message" in payload)) {
    return fallback || "The API request failed.";
  }

  const message = (payload as { message?: unknown }).message;
  if (typeof message === "string") return message;

  if (Array.isArray(message)) {
    const messages = message.filter((item): item is string => typeof item === "string");
    if (messages.length > 0) return messages.join(", ");
  }

  return fallback || "The API request failed.";
}

function isMutatingMethod(method?: string) {
  const m = (method ?? "GET").toUpperCase();
  return m !== "GET" && m !== "HEAD" && m !== "OPTIONS";
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const responseText = await response.text();
  if (!responseText) return undefined;

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(responseText);
    } catch {
      throw new ApiError("The backend returned invalid JSON.", response.status, responseText);
    }
  }
  return responseText;
}

async function runRefreshHandler(): Promise<string | null> {
  if (!refreshHandler) return null;
  if (!refreshInFlight) {
    refreshInFlight = refreshHandler().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T | undefined> {
  const {
    accessToken,
    getAccessToken,
    json,
    skipCsrf,
    skipAuthRetry,
    _retried,
    ...fetchOptions
  } = options;

  const resolvedAccessToken =
    accessToken !== undefined
      ? accessToken
      : getAccessToken
        ? await getAccessToken()
        : undefined;

  const headers = new Headers(fetchOptions.headers);
  headers.set("Accept", "application/json");

  if (resolvedAccessToken) {
    headers.set("Authorization", `Bearer ${resolvedAccessToken}`);
  }

  // CSRF double-submit: when refresh cookie is present, attach X-CSRF-Token for mutating requests.
  if (!skipCsrf && isMutatingMethod(fetchOptions.method)) {
    const csrf = getCookie("applytrack_csrf");
    if (csrf && !headers.has("X-CSRF-Token")) {
      headers.set("X-CSRF-Token", csrf);
    }
  }

  const request: RequestInit = {
    ...fetchOptions,
    headers,
    credentials: fetchOptions.credentials ?? "include",
    cache: fetchOptions.cache ?? "no-store",
  };

  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
    request.body = JSON.stringify(json);
  }

  const url = new URL(path.replace(/^\/+/, ""), `${API_BASE_URL}/`);
  let response: Response;

  try {
    response = await fetch(url, request);
  } catch (error) {
    const reason = error instanceof Error ? ` ${error.message}` : "";
    throw new ApiError(`Could not reach the backend at ${url.origin}.${reason}`, 0, error);
  }

  // Automatic single refresh+retry for protected resource 401s.
  const isAuthPath = path.startsWith("/auth/");
  if (
    response.status === 401 &&
    !isAuthPath &&
    !_retried &&
    !skipAuthRetry &&
    refreshHandler
  ) {
    const newToken = await runRefreshHandler();
    if (newToken) {
      return apiRequest<T>(path, {
        ...options,
        accessToken: newToken,
        _retried: true,
      });
    }
  }

  const responseBody = await parseResponseBody(response);

  if (!response.ok) {
    // For 401s, let the auth layer decide (it may refresh). Emit event as a fallback signal.
    if (response.status === 401 && typeof window !== "undefined" && !isAuthPath) {
      window.dispatchEvent(
        new CustomEvent(AUTH_UNAUTHORIZED_EVENT, { detail: { path, retried: _retried } }),
      );
    }

    throw new ApiError(
      getErrorMessage(responseBody, response.statusText),
      response.status,
      responseBody,
    );
  }

  if (response.status === 204 || responseBody === undefined) {
    return undefined;
  }

  return responseBody as T;
}

export async function apiRequestData<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const data = await apiRequest<T>(path, options);
  if (data === undefined) {
    throw new ApiError(`The backend returned no data for ${path}.`, 200);
  }

  return data;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
