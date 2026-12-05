'use client';

const DEFAULT_API_BASE = 'http://localhost:3000';

export function getApiBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE;
  return String(raw).replace(/\/+$/, '');
}
