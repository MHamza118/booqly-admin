'use client';

import { clearAdminSession, getAdminToken } from './auth';
import { getApiBaseUrl } from './config';

/**
 * Authenticated fetch against the Booqly backend.
 * Clears the local admin session on 401.
 * Never appends tokens to URLs — Authorization header only.
 */
export async function adminFetch(path, options = {}) {
  const { auth = true, headers: extraHeaders, ...rest } = options;
  const headers = {
    Accept: 'application/json',
    ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
    ...extraHeaders,
  };

  if (auth) {
    const token = getAdminToken();
    if (!token) {
      const error = new Error('ADMIN_AUTH_REQUIRED');
      error.name = 'AdminAuthError';
      throw error;
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const base = getApiBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${cleanPath}`;

  const response = await fetch(url, {
    ...rest,
    headers,
    credentials: 'omit',
    cache: 'no-store',
  });

  if (response.status === 401 && auth) {
    clearAdminSession();
  }

  return response;
}

export async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
