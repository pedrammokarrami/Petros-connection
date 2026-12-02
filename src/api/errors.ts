/**
 * Typed error surface for every network call in the app.
 *
 * UI never sees raw `fetch` failures: services reject with `ApiError`, and
 * `describeApiError` turns it into short, human copy for empty/error states.
 */
export type ApiErrorCode =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'server'
  | 'unknown';

const STATUS_CODE_MAP: Record<number, ApiErrorCode> = {
  400: 'validation',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  408: 'timeout',
  422: 'validation',
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor(
    message: string,
    options: { status?: number; code?: ApiErrorCode; details?: unknown } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.code = options.code ?? 'unknown';
    this.details = options.details;
  }
}

interface ErrorPayload {
  message?: unknown;
  error?: unknown;
  code?: unknown;
}

function readMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const candidate = payload as ErrorPayload;
  if (typeof candidate.message === 'string' && candidate.message.trim()) {
    return candidate.message.trim();
  }
  if (typeof candidate.error === 'string' && candidate.error.trim()) {
    return candidate.error.trim();
  }
  return null;
}

function readCode(payload: unknown): ApiErrorCode | null {
  if (!payload || typeof payload !== 'object') return null;
  const candidate = payload as ErrorPayload;
  return typeof candidate.code === 'string' ? (candidate.code as ApiErrorCode) : null;
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof ApiError && error.code === 'aborted')
  );
}

/**
 * Normalizes anything thrown by a transport into a single `ApiError`.
 * A response body (JSON) can be passed as the first argument to enrich the copy.
 */
export function toApiError(error: unknown, status?: number, payload?: unknown): ApiError {
  if (error instanceof ApiError && typeof status !== 'number') {
    return error;
  }

  const resolvedStatus = status ?? 0;
  const payloadMessage = readMessage(payload);
  const payloadCode = readCode(payload);

  if (error instanceof ApiError) {
    return new ApiError(payloadMessage ?? error.message, {
      status: resolvedStatus || error.status,
      code: payloadCode ?? error.code,
      details: payload,
    });
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError('The request was cancelled.', { status: 0, code: 'aborted' });
  }

  const mappedStatusCode = STATUS_CODE_MAP[resolvedStatus];

  if (payloadMessage) {
    return new ApiError(payloadMessage, {
      status: resolvedStatus,
      code: payloadCode ?? mappedStatusCode ?? (resolvedStatus >= 500 ? 'server' : 'unknown'),
      details: payload,
    });
  }

  if (resolvedStatus) {
    return new ApiError(
      resolvedStatus >= 500 ? 'The server hiccuped.' : 'That request was rejected.',
      {
        status: resolvedStatus,
        code:
          payloadCode ??
          mappedStatusCode ??
          (resolvedStatus >= 500 ? 'server' : 'unknown'),
        details: payload,
      },
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message || 'Network request failed.', {
      status: 0,
      code: 'network',
    });
  }

  return new ApiError('Something went wrong.', { status: 0, code: 'unknown' });
}

/** Short, non-technical copy for inline error states. */
export function describeApiError(error: unknown): string {
  const apiError = toApiError(error);
  switch (apiError.code) {
    case 'timeout':
      return 'Timed out. Retry.';
    case 'aborted':
      return 'Cancelled.';
    case 'network':
      return 'Offline. Retry.';
    case 'unauthorized':
      return 'Sign in required.';
    case 'forbidden':
      return 'No access.';
    case 'not_found':
      return 'Not found.';
    case 'validation':
      return apiError.message || 'Check the fields.';
    case 'server':
      return 'Server error. Retry.';
    default:
      return apiError.message || 'Something went wrong.';
  }
}
