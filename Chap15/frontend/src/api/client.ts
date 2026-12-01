// A thin fetch wrapper that handles JSON, bearer auth, and transparent
// refresh-token rotation. The access token lives only in memory; the refresh
// token is persisted to localStorage so a page reload can recover the session.
// A stricter alternative would be an httpOnly cookie for the refresh token.

import type { AuthResponse } from "./types.js";

// Base URL for the API. Empty string in development so requests use relative
// /api paths handled by the Vite dev-server proxy.
const API_URL = import.meta.env.VITE_API_URL ?? "";

const REFRESH_TOKEN_KEY = "refreshToken";

// Module-level access token. Kept out of localStorage to reduce XSS exposure.
let accessToken: string | null = null;

// AppInitializer registers a callback here so the client can trigger a Redux
// logout WITHOUT importing the store. Importing the store would create a cycle
// (store -> authSlice -> endpoints -> client -> store).
let onAuthFailure: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string | null): void {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
    return;
  }
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function clearTokens(): void {
  accessToken = null;
  setRefreshToken(null);
}

export function registerAuthFailureCallback(callback: () => void): void {
  onAuthFailure = callback;
}

// Apply tokens from an auth response to the in-memory + persisted stores.
export function applyAuthTokens(auth: AuthResponse): void {
  setAccessToken(auth.accessToken);
  setRefreshToken(auth.refreshToken);
}

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Attempt to exchange the stored refresh token for a new token pair. Returns
// true on success. On failure it clears tokens so callers can stop retrying.
async function tryRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return false;
  }

  const response = await fetch(`${API_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    return false;
  }

  const auth = (await response.json()) as AuthResponse;
  applyAuthTokens(auth);
  return true;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  // Internal flag so a refreshed request is only retried once.
  retried?: boolean;
}

// Core request helper. Adds JSON headers, the bearer token, and on a 401 will
// refresh once and retry. If refresh fails it clears tokens, invokes the
// auth-failure callback, and redirects to /login.
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401 && !options.retried) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return request<T>(path, { ...options, retried: true });
    }
    // Refresh failed: tear down the session and bounce to login.
    clearTokens();
    if (onAuthFailure) {
      onAuthFailure();
    }
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new ApiError(401, "Session expired");
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = (await response.json()) as { error?: string; message?: string };
      message = errorBody.error ?? errorBody.message ?? message;
    } catch {
      // Body was not JSON; keep the default message.
    }
    throw new ApiError(response.status, message);
  }

  // 204 No Content has no body to parse.
  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export { ApiError };
