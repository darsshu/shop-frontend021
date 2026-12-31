import { getClientApiUrl } from './utils';

let csrfTokenMemory: string | null = null;

export function setCsrfToken(token: string | null): void {
  csrfTokenMemory = token;
}

export function getCsrfToken(): string | null {
  return csrfTokenMemory;
}

export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(status: number, message: string, details?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  isFormData?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method || 'GET';
  const headers: Record<string, string> = {};

  if (!options.isFormData && options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (method !== 'GET' && csrfTokenMemory) {
    headers['X-CSRF-Token'] = csrfTokenMemory;
  }

  const res = await fetch(`${getClientApiUrl()}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: options.isFormData
      ? (options.body as FormData)
      : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
    cache: 'no-store',
  });

  const payload = await res.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server',
  }));

  if (!res.ok || payload?.success === false) {
    throw new ApiError(
      res.status,
      payload?.message || `Request failed (${res.status})`,
      payload?.details
    );
  }

  return payload as T;
}
