import { apiConfig, readApiToken, type ApiConfig } from './config';
import { ApiError, toApiError } from './errors';
import type { ApiTransport, QueryParams, RequestOptions } from './types';

export interface HttpClientOptions {
  config?: ApiConfig;
  /** Returns the bearer token to inject, or null for anonymous calls. */
  getAuthToken?: () => string | null;
}

export function buildRequestUrl(
  baseUrl: string,
  path: string,
  query?: QueryParams,
): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${normalizedBase}${normalizedPath}`;
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.append(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

function parseJson(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { message: text.slice(0, 180) };
  }
}

/**
 * Live transport: real `fetch` with timeout, auth header injection and
 * response normalization. Swap the base URL in env and every service works.
 */
export function createHttpTransport(options: HttpClientOptions = {}): ApiTransport {
  const config = options.config ?? apiConfig;
  const getAuthToken = options.getAuthToken ?? readApiToken;

  return {
    async request<T>(path: string, requestOptions: RequestOptions = {}): Promise<T> {
      const controller = new AbortController();
      const externalSignal = requestOptions.signal;
      const abortFromOutside = () => controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          controller.abort();
        } else {
          externalSignal.addEventListener('abort', abortFromOutside);
        }
      }

      const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

      try {
        const headers: Record<string, string> = {
          Accept: 'application/json',
          ...requestOptions.headers,
        };
        const token = getAuthToken();
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        let body: string | undefined;
        if (requestOptions.body !== undefined) {
          headers['Content-Type'] = 'application/json';
          body = JSON.stringify(requestOptions.body);
        }

        const response = await fetch(
          buildRequestUrl(config.baseUrl, path, requestOptions.query),
          {
            method: requestOptions.method ?? 'GET',
            headers,
            body,
            signal: controller.signal,
            cache: 'no-store',
            credentials: 'omit',
          },
        );

        if (response.status === 204) {
          return undefined as T;
        }

        const text = await response.text();
        const payload = parseJson(text);

        if (!response.ok) {
          throw toApiError(payload, response.status, payload);
        }

        return payload as T;
      } catch (error) {
        if (controller.signal.aborted && !externalSignal?.aborted) {
          throw new ApiError('The request timed out.', {
            status: 0,
            code: 'timeout',
          });
        }
        throw toApiError(error);
      } finally {
        clearTimeout(timeout);
        externalSignal?.removeEventListener('abort', abortFromOutside);
      }
    },
  };
}
