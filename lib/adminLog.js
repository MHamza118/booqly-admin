'use client';

import { adminFetch, parseJsonSafe } from './api';
import { getAdminSession } from './auth';

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to view admin activity.',
  generic: 'Unable to load admin activity right now. Please try again.',
};

function friendlyError(status, fallback) {
  if (status === 401) return { unauthorized: true, message: MSG.unauthorized };
  if (status === 403) return { message: MSG.forbidden };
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

export const ACTIVITY_KINDS = [
  'all',
  'Money',
  'Account',
  'Privacy',
  'Content',
  'Verification',
];

export function kindChipCss(kind) {
  const map = {
    Money: 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #E4ECF7; color: #1F3F66',
    Account: 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #FBE1EC; color: #7A2752',
    Privacy: 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #141B2D; color: #FFFFFF',
    Content: 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #EEF1F6; color: #3A4356',
    Verification: 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #E4ECF7; color: #1F3F66',
  };
  return (
    map[kind] ||
    'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #EEF1F6; color: #3A4356'
  );
}

export function roleYesNoChip(yes) {
  return yes
    ? 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #E4ECF7; color: #1F3F66'
    : 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: #F4F6FB; color: #636C7E';
}

export async function fetchAdminActivity(
  { page = 1, limit = 25, actorId = 'all', type = 'all' } = {},
  options = {}
) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (actorId && actorId !== 'all') params.set('actorId', actorId);
  if (type && type !== 'all') params.set('type', type);

  const { response, payload, ...early } = await request(
    `/admin/activity?${params.toString()}`,
    { signal: options.signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }

  const data = payload?.data || {};
  return {
    ok: true,
    items: Array.isArray(data.items) ? data.items : [],
    pagination: data.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: limit,
    },
  };
}

export async function fetchAdminActivityActors(options = {}) {
  const { response, payload, ...early } = await request(
    '/admin/activity/actors',
    { signal: options.signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  return {
    ok: true,
    actors: Array.isArray(payload?.data?.actors) ? payload.data.actors : [],
  };
}

export async function fetchAdminRoles(options = {}) {
  const { response, payload, ...early } = await request('/admin/roles', {
    signal: options.signal,
  });
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  return {
    ok: true,
    roles: Array.isArray(payload?.data?.roles) ? payload.data.roles : [],
    note: payload?.data?.note || '',
  };
}

export async function inviteAdmin(
  { email, name = '', adminRole = 'support' } = {},
  options = {}
) {
  const { response, payload, ...early } = await request('/admin/roles/invite', {
    method: 'POST',
    body: JSON.stringify({ email, name, adminRole }),
    signal: options.signal,
  });
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      ...friendlyError(
        response.status,
        payload?.message || 'Unable to invite this admin right now.'
      ),
      message:
        payload?.message ||
        friendlyError(response.status, 'Unable to invite this admin right now.')
          .message,
    };
  }
  return {
    ok: true,
    message:
      payload?.message ||
      'Invite sent. They’ll get the Support role until you change it.',
    data: payload?.data,
  };
}

export function downloadActivityCsv(filename, rows) {
  const headers = ['When', 'Admin', 'Type', 'What they did', 'On', 'Note'];
  const escape = (v) => {
    const s = String(v ?? '');
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((r) =>
      [r.when, r.who, r.kind, r.what, r.on, r.note].map(escape).join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function currentAdminRoleLabel() {
  const session = getAdminSession();
  const role = String(session?.user?.adminRole || 'owner').toLowerCase();
  const map = {
    owner: 'Owner',
    support: 'Support',
    finance: 'Finance',
    trust_safety: 'Trust & Safety',
  };
  return map[role] || 'Owner';
}
