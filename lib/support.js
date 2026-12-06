'use client';

import { adminFetch, parseJsonSafe } from './api';

export const SUPPORT_STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'closed', label: 'Closed' },
];

export const SUPPORT_CATEGORIES = [
  { id: 'all', label: 'All topics' },
  { id: 'billing', label: 'Billing' },
  { id: 'payment', label: 'Payment' },
  { id: 'app_issue', label: 'App issue' },
  { id: 'verification', label: 'Verification' },
  { id: 'account', label: 'Account' },
];

const ALLOWED_STATUS = new Set(SUPPORT_STATUS_FILTERS.map((f) => f.id));
const ALLOWED_CATEGORY = new Set(SUPPORT_CATEGORIES.map((c) => c.id));

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to manage support.',
  notFound: 'That ticket could not be found.',
  generic: 'Unable to load support right now. Please try again.',
  reply: 'Unable to send this reply right now. Please try again.',
  update: 'Unable to update this ticket right now. Please try again.',
  closed: 'This ticket is closed and cannot be replied to.',
};

function normalizeStatus(status) {
  return ALLOWED_STATUS.has(status) ? status : 'open';
}

function normalizeCategory(category) {
  return ALLOWED_CATEGORY.has(category) ? category : 'all';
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

export function formatDurationHours(hours) {
  if (hours == null || Number.isNaN(Number(hours))) return '—';
  const h = Number(hours);
  if (h < 1) {
    const mins = Math.max(1, Math.round(h * 60));
    return `${mins}m`;
  }
  if (h < 24) {
    const whole = Math.floor(h);
    const mins = Math.round((h - whole) * 60);
    if (mins <= 0) return `${whole}h`;
    return `${whole}h ${mins}m`;
  }
  const days = Math.floor(h / 24);
  const rem = Math.round(h % 24);
  if (rem <= 0) return `${days}d`;
  return `${days}d ${rem}h`;
}

export function formatRelativeAge(dateValue) {
  if (!dateValue) return '';
  const then = new Date(dateValue).getTime();
  if (!Number.isFinite(then)) return '';
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatWhen(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function statusChipStyle(status) {
  const map = {
    open: { background: '#FBE1EC', color: '#7A2752' },
    in_progress: { background: '#E4ECF7', color: '#1F3F66' },
    resolved: { background: '#EEF1F6', color: '#3A4356' },
    closed: { background: '#EEF1F6', color: '#3A4356' },
  };
  const c = map[status] || map.open;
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

export function categoryChipStyle(category) {
  const map = {
    billing: { background: '#E4ECF7', color: '#1F3F66' },
    payment: { background: '#E4ECF7', color: '#1F3F66' },
    app_issue: { background: '#EEF1F6', color: '#3A4356' },
    verification: { background: '#E4ECF7', color: '#1F3F66' },
    account: { background: '#EEF1F6', color: '#3A4356' },
  };
  const c = map[category] || { background: '#EEF1F6', color: '#3A4356' };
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

export function userDisplayName(user) {
  if (!user) return 'Unknown';
  if (user.role === 'suite' && user.businessName) return user.businessName;
  return user.name || user.email || 'Unknown';
}

export function isOverdueOpen(ticket) {
  if (!ticket || ticket.status !== 'open' || ticket.firstResponseAt) return false;
  const created = new Date(ticket.createdAt).getTime();
  if (!Number.isFinite(created)) return false;
  return Date.now() - created >= 2 * 60 * 60 * 1000;
}

export function buildTicketHistory(ticket) {
  if (!ticket) return [];
  const items = [];
  if (ticket.createdAt) {
    items.push({
      id: 'created',
      what: 'Ticket opened',
      when: formatWhen(ticket.createdAt),
      who: userDisplayName(ticket.user),
    });
  }
  if (ticket.firstResponseAt) {
    items.push({
      id: 'first_response',
      what: 'First admin reply',
      when: formatWhen(ticket.firstResponseAt),
      who: 'Support',
    });
  }
  if (ticket.resolvedAt) {
    items.push({
      id: 'resolved',
      what: 'Marked resolved',
      when: formatWhen(ticket.resolvedAt),
      who: 'Support',
    });
  }
  if (ticket.closedAt) {
    items.push({
      id: 'closed',
      what: 'Closed',
      when: formatWhen(ticket.closedAt),
      who: 'Support',
    });
  }
  return items;
}

export async function fetchSupportStats(options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request('/admin/support/stats', {
    signal,
  });
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  return {
    ok: true,
    data: payload?.data || {
      openTickets: { count: 0 },
      inProgress: { count: 0 },
      resolvedThisWeek: { count: 0 },
      resolved: { count: 0 },
      avgResponseTime: { hours: null },
      avgResolveTime: { hours: null },
    },
  };
}

export async function fetchSupportAssignees(options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request('/admin/support/assignees', {
    signal,
  });
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  return {
    ok: true,
    assignees: Array.isArray(payload?.data) ? payload.data : [],
  };
}

export async function fetchSupportTickets(
  {
    page = 1,
    limit = 50,
    status = 'open',
    category = 'all',
    assignedToId = '',
    search = '',
  } = {},
  options = {}
) {
  const { signal } = options;
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  params.set('status', normalizeStatus(status));
  const cat = normalizeCategory(category);
  if (cat !== 'all') params.set('category', cat);
  if (assignedToId) params.set('assignedToId', assignedToId);
  if (search) params.set('search', search);

  const { response, payload, ...early } = await request(
    `/admin/support/tickets?${params.toString()}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  return {
    ok: true,
    tickets: Array.isArray(payload?.data?.tickets) ? payload.data.tickets : [],
    pagination: payload?.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: limit,
    },
  };
}

export async function fetchSupportTicket(id, options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/support/tickets/${id}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  return { ok: true, data: payload?.data || null };
}

export async function replySupportTicket(id, message, options = {}) {
  const { signal, isInternal = false } = options;
  const text = String(message || '').trim();
  if (!text) return { ok: false, message: 'Write a reply before sending.' };

  const { response, payload, ...early } = await request(
    `/admin/support/tickets/${id}/messages`,
    {
      method: 'POST',
      signal,
      body: JSON.stringify({ message: text, isInternal }),
    }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    const closed =
      response.status === 400 &&
      String(payload?.message || '').toLowerCase().includes('closed');
    return {
      ok: false,
      unauthorized: response.status === 401,
      message: closed
        ? MSG.closed
        : (payload && payload.message) ||
          friendlyError(response.status, MSG.reply).message,
    };
  }
  return { ok: true, data: payload?.data || null };
}

export async function updateSupportTicket(id, body, options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/support/tickets/${id}`,
    {
      method: 'PUT',
      signal,
      body: JSON.stringify(body),
    }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      unauthorized: response.status === 401,
      message:
        (payload && payload.message) ||
        friendlyError(response.status, MSG.update).message,
    };
  }
  return { ok: true, data: payload?.data || null };
}
