'use client';

const AUTH_KEY = 'booqly_admin_session';

export function getAdminSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAdminSession(session) {
  window.localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  window.localStorage.removeItem(AUTH_KEY);
}

export function isAdminAuthenticated() {
  return Boolean(getAdminSession());
}
