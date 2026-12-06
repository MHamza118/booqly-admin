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

/** Prefer real name; if session still has placeholder "Admin", show email. */
export function getAdminDisplayName(session = getAdminSession()) {
  const email =
    (session?.user?.email && String(session.user.email).trim()) || '';
  const rawName =
    (session?.user?.name && String(session.user.name).trim()) || '';
  if (rawName && rawName.toLowerCase() !== 'admin') return rawName;
  return email || rawName || 'Admin';
}

export function getAdminDisplayInitial(name) {
  const source = String(name || 'Admin');
  const base = source.includes('@') ? source.split('@')[0] : source;
  return base.trim().charAt(0).toUpperCase() || 'A';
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
      message: 'Your account has been suspended. Contact support.',
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      message: 'Sign in failed. Please try again.',
    };
  }

  if (!payload?.status || !payload?.token) {
    return {
      ok: false,
      message: 'Invalid admin credentials.',
    };
  }

  const user = payload.data;
  if (!user || user.role !== 'admin') {
    return {
      ok: false,
      message: 'This account is not authorized for admin access.',
    };
  }

  const rawName =
    typeof user.name === 'string' ? user.name.trim() : '';
  const userEmail =
    typeof user.email === 'string' ? user.email.trim() : '';
  // create-admin defaults name to "Admin" — prefer email for sidebar display.
  const displayName =
    rawName && rawName.toLowerCase() !== 'admin'
      ? rawName
      : userEmail || rawName || 'Admin';

  const adminRole =
    typeof user.adminRole === 'string' && user.adminRole.trim()
      ? user.adminRole.trim().toLowerCase()
      : 'owner';

  setAdminSession({
    token: payload.token,
    user: {
      id: user.id,
      email: userEmail || '',
      name: displayName,
      role: user.role,
      adminRole,
      status: user.status,
    },
  });

  return { ok: true, user: getAdminSession()?.user };
}

export function logoutAdmin() {
  clearAdminSession();
}
