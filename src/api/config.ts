/**
 * Environment-driven API configuration.
 *
 * Drop a real backend in by setting `VITE_API_BASE_URL` (and optionally
 * `VITE_API_MODE=live`). With no base URL the app runs against the in-memory
 * mock transport, so every screen stays fully functional offline.
 */
export type ApiMode = 'mock' | 'live';

export interface ApiConfig {
  mode: ApiMode;
  baseUrl: string;
  timeoutMs: number;
  mockLatencyMs: number;
  mockFailureRate: number;
}

function toPositiveNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function toRate(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(0.5, Math.max(0, parsed));
}

const env = import.meta.env;
const rawBaseUrl = (env.VITE_API_BASE_URL ?? '').trim();
const rawMode = (env.VITE_API_MODE ?? '').trim().toLowerCase();

export const apiConfig: ApiConfig = {
  baseUrl: rawBaseUrl.replace(/\/+$/, ''),
  mode: rawMode === 'live' || rawMode === 'mock' ? rawMode : rawBaseUrl ? 'live' : 'mock',
  timeoutMs: toPositiveNumber(env.VITE_API_TIMEOUT_MS, 12000),
  mockLatencyMs: toPositiveNumber(env.VITE_API_MOCK_LATENCY_MS, 240),
  mockFailureRate: toRate(env.VITE_API_MOCK_FAILURE_RATE, 0),
};

/** localStorage key holding the bearer token injected into every live request. */
export const API_AUTH_TOKEN_KEY = 'aigameria_api_token_v1';

export function readApiToken(): string | null {
  try {
    return window.localStorage.getItem(API_AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function writeApiToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(API_AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(API_AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota / private mode failures — the app keeps working as a guest.
  }
}
