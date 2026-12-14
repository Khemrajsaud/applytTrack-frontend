import { ApiError } from "./api-error";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
).replace(/\/+$/, "");

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  json?: unknown;
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload !== "object" || payload === null || !("message" in payload)) {
    return fallback || "The API request failed.";
  }

  const message = payload.message;
  if (typeof message === "string") {
    return message;
  }

  if (Array.isArray(message)) {
    const messages = message.filter(
      (item): item is string => typeof item === "string",
    );
    if (messages.length > 0) {
      return messages.join(", ");
    }
  }

  return fallback || "The API request failed.";
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T | undefined> {
  const { json, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers);
  headers.set("Accept", "application/json");

  const request: RequestInit = {
    ...fetchOptions,
    headers,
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
    throw new ApiError(
      `Could not reach the backend at ${url.origin}.${reason}`,
      0,
      error,
    );
  }

  const responseText = await response.text();
  let responseBody: unknown;

  if (responseText) {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      try {
        responseBody = JSON.parse(responseText);
      } catch {
        throw new ApiError(
          "The backend returned invalid JSON.",
          response.status,
          responseText,
        );
      }
    } else {
      responseBody = responseText;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(responseBody, response.statusText),
      response.status,
      responseBody,
    );
  }

  if (response.status === 204 || !responseText) {
    return undefined;
  }

  return responseBody as T;
}
