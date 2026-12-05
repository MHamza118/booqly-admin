'use client';

import { adminFetch, parseJsonSafe } from './api';

export const VERIFICATION_FILTERS = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
];

export const REJECT_REASONS = [
  "Can't read the document",
  "Name doesn't match",
  'Document expired',
  'Looks edited',
];

const ALLOWED_FILTERS = new Set(VERIFICATION_FILTERS.map((f) => f.id));

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to manage verification.',
  notFound: 'That document could not be found.',
  generic: 'Unable to load verification right now. Please try again.',
  approve: 'Unable to approve this document right now. Please try again.',
  reject: 'Unable to reject this document right now. Please try again.',
  reupload: 'Unable to request a new upload right now. Please try again.',
};

function normalizeFilter(filter) {
  return ALLOWED_FILTERS.has(filter) ? filter : 'pending';
}

function friendlyError(status, fallback) {
  if (status === 401) return { unauthorized: true, message: MSG.unauthorized };
  if (status === 403) return { message: MSG.forbidden };
  if (status === 404) return { message: MSG.notFound };
  return { message: fallback || MSG.generic };
}

async function request(path, options = {}) {
  let response;
  try {
    response = await adminFetch(path, options);
  } catch (err) {
    if (err?.name === 'AbortError') return { ok: false, aborted: true, message: '' };
    if (err?.name === 'AdminAuthError') {
      return { ok: false, unauthorized: true, message: MSG.unauthorized };
    }
    return { ok: false, message: MSG.network };
  }
  const payload = await parseJsonSafe(response);
  return { response, payload };
}

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString('en-US');
}

export function initialsFromName(name) {
  const parts = String(name || 'U')
    .trim()
    .replace(/\(.*\)/, '')
    .split(/\s+/)
    .filter(Boolean);
  const ini = parts
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return ini || 'U';
}

export function avatarStyle(roleLabel) {
  const colors = {
    Client: '#4A70A3',
    'Solo pro': '#A8457A',
    'Suite owner': '#3D6698',
    'Team member': '#3D6698',
  };
  const bg = colors[roleLabel] || '#3D6698';
  return {
    width: 40,
    height: 40,
    borderRadius: '50%',
    flexShrink: 0,
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 600,
    background: bg,
  };
}

export function statusChipStyle(status) {
  const map = {
    Pending: { background: '#FBE1EC', color: '#7A2752' },
    Approved: { background: '#E4ECF7', color: '#1F3F66' },
    Rejected: { background: '#EEF1F6', color: '#3A4356' },
  };
  const c = map[status] || map.Pending;
  return {
    display: 'inline-block',
    flexShrink: 0,
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    ...c,
  };
}

export function badgeChipStyle(badgePublic) {
  return badgePublic
    ? {
        display: 'inline-block',
        flexShrink: 0,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        background: '#E4ECF7',
        color: '#1F3F66',
      }
    : {
        display: 'inline-block',
        flexShrink: 0,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        background: '#EEF1F6',
        color: '#3A4356',
      };
}

export function isImageUrl(url) {
  if (!url) return false;
  return /\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(url);
}

export function isPdfUrl(url) {
  if (!url) return false;
  return /\.pdf(\?|$)/i.test(url);
}

export async function fetchVerificationSummary(options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    '/admin/verification/summary',
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      ...friendlyError(response.status, MSG.generic),
    };
  }
  return {
    ok: true,
    data: payload?.data || {
      pending: 0,
      verifiedThisMonth: 0,
      rejectedThisMonth: 0,
      avgReviewTime: null,
    },
  };
}

export async function fetchVerificationQueue(
  { page = 1, limit = 50, status = 'pending', search = '' } = {},
  options = {}
) {
  const { signal } = options;
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  params.set('status', normalizeFilter(status));
  if (search) params.set('search', search);

  const { response, payload, ...early } = await request(
    `/admin/verification?${params.toString()}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      ...friendlyError(response.status, MSG.generic),
    };
  }
  return {
    ok: true,
    items: Array.isArray(payload?.data?.items) ? payload.data.items : [],
    pagination: payload?.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: limit,
    },
  };
}

export async function approveVerification(userId, docType, options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/verification/${userId}/${docType}/approve`,
    { method: 'POST', signal, body: '{}' }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      message:
        (payload && payload.message) ||
        friendlyError(response.status, MSG.approve).message,
      unauthorized: response.status === 401,
    };
  }
  return { ok: true, data: payload?.data || null };
}

export async function rejectVerification(userId, docType, reason, options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/verification/${userId}/${docType}/reject`,
    {
      method: 'POST',
      signal,
      body: JSON.stringify({ reason }),
    }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      message:
        (payload && payload.message) ||
        friendlyError(response.status, MSG.reject).message,
      unauthorized: response.status === 401,
    };
  }
  return { ok: true, data: payload?.data || null };
}

export async function requestVerificationUpload(
  userId,
  docType,
  options = {}
) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/verification/${userId}/${docType}/request-upload`,
    { method: 'POST', signal, body: '{}' }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      message:
        (payload && payload.message) ||
        friendlyError(response.status, MSG.reupload).message,
      unauthorized: response.status === 401,
    };
  }
  return { ok: true, data: payload?.data || null };
}
