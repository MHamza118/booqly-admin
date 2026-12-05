'use client';

import { getApiBaseUrl } from './config';

const AUTH_KEY = 'booqly_admin_session';

function readSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getAdminSession() {
  const session = readSession();
  if (!session?.token || session?.user?.role !== 'admin') return null;
  return session;
}

export function getAdminToken() {
  return getAdminSession()?.token || null;
}

export function setAdminSession(session) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(AUTH_KEY);
}

export function isAdminAuthenticated() {
  return Boolean(getAdminToken());
}

/**
 * Real admin login against POST /auth/login.
 * Rejects any non-admin account even if credentials are valid for another role.
 */
export async function loginAdmin(email, password) {
  const trimmed = String(email || '').trim().toLowerCase();
  if (!trimmed || !password) {
    return { ok: false, message: 'Enter your email and password to continue.' };
  }

  let response;
  try {
    response = await fetch(`${getApiBaseUrl()}/auth/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: trimmed,
        password,
        role: 'admin',
      }),
    });
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the server. Check your connection and try again.',
    };
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.status === 403) {
    return {
      ok: false,
      message: payload?.message || 'Your account has been suspended. Contact support.',
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      message: payload?.message || 'Sign in failed. Please try again.',
    };
  }

  if (!payload?.status || !payload?.token) {
    return {
      ok: false,
      message: payload?.message || 'Invalid admin credentials.',
    };
  }

  const user = payload.data;
  if (!user || user.role !== 'admin') {
    return {
      ok: false,
      message: 'This account is not authorized for admin access.',
    };
  }

  setAdminSession({
    token: payload.token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name || 'Admin',
      role: user.role,
      status: user.status,
    },
  });

  return { ok: true, user: getAdminSession()?.user };
}

export function logoutAdmin() {
  clearAdminSession();
}
