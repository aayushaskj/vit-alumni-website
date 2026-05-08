'use client';

import { useCallback, useMemo } from 'react';
import { useAuth } from '@clerk/nextjs';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown
  ) {
    super(message);
  }
}

export function useApi() {
  const { getToken } = useAuth();

  // getToken from Clerk is stable across renders, so this callback is too —
  // critical: any consumer that puts `apiFetch` in a useEffect/useCallback
  // dependency array would otherwise re-fire on every render.
  const apiFetch = useCallback(async function <T = unknown>(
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
  }, [getToken]);

  // Memoize the wrapper object so its identity is also stable.
  return useMemo(() => ({ apiFetch }), [apiFetch]);
}
