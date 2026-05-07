// Frontend API client — wraps fetch() and attaches the Clerk session token.
// All frontend code talks to /api/* through this.

import { useAuth } from '@clerk/clerk-react';

export class ApiError extends Error {
  constructor(public status: number, message: string, public data?: unknown) {
    super(message);
  }
}

/**
 * Hook that returns an `apiFetch` function with the Clerk JWT auto-attached.
 * Use it inside React components.
 */
export function useApi() {
  const { getToken } = useAuth();

  async function apiFetch<T = unknown>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await getToken();
    const headers = new Headers(options.headers);
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(path, { ...options, headers });

    if (!res.ok) {
      let errData: unknown;
      try {
        errData = await res.json();
      } catch {
        // ignore
      }
      throw new ApiError(res.status, `API error ${res.status}`, errData);
    }

    if (res.status === 204) return undefined as T;
    return res.json();
  }

  return { apiFetch };
}
