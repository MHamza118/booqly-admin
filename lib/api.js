'use client';

import { clearAdminSession, getAdminToken } from './auth';
import { getApiBaseUrl } from './config';

/**
 * Authenticated fetch against the Booqly backend.
 * Clears the local admin session on 401.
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
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(url, { ...rest, headers });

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
