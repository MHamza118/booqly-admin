'use client';

import { adminFetch, parseJsonSafe } from './api';

export const BOOKING_PERIODS = [
  { key: 'this_month', label: 'This month' },
  { key: 'last_7_days', label: 'Last 7 days' },
  { key: 'last_30_days', label: 'Last 30 days' },
  { key: 'last_month', label: 'Last month' },
  { key: 'this_year', label: 'This year' },
];

export const BOOKING_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'no_show', label: 'No-shows' },
  { id: 'issue', label: 'Has issue' },
];

const ALLOWED_PERIODS = new Set(BOOKING_PERIODS.map((p) => p.key));
const ALLOWED_FILTERS = new Set(BOOKING_FILTERS.map((f) => f.id));

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to manage bookings.',
  notFound: 'That booking could not be found.',
  generic: 'Unable to load bookings right now. Please try again.',
  detail: 'Unable to load this booking right now. Please try again.',
  cancel: 'Unable to cancel this booking right now. Please try again.',
  cancelBlocked: 'This booking cannot be cancelled.',
};

function normalizePeriod(periodKey) {
  return ALLOWED_PERIODS.has(periodKey) ? periodKey : 'this_month';
}

function normalizeFilter(filter) {
  return ALLOWED_FILTERS.has(filter) ? filter : 'all';
}

function friendlyError(status, fallback) {
  if (status === 401) return { unauthorized: true, message: MSG.unauthorized };
  if (status === 403) return { message: MSG.forbidden };
  if (status === 404) return { message: MSG.notFound };
  if (status === 400) return { message: MSG.cancelBlocked };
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

export function formatMoney(value) {
  const n = Number(value) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: n % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(n);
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

export function formatBookingDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatBookingTime(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDuration(mins) {
  const m = Number(mins) || 0;
  if (!m) return '—';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (!rem) return h === 1 ? '1 hr' : `${h} hr`;
  return `${h} hr ${rem} min`;
}

export function formatTimelineWhen(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function statusChipStyle(statusLabel) {
  const map = {
    Upcoming: { background: '#E4ECF7', color: '#1F3F66' },
    Completed: { background: '#3D6698', color: '#FFFFFF' },
    Cancelled: { background: '#EEF1F6', color: '#3A4356' },
    'No-show': { background: '#FBE1EC', color: '#7A2752' },
    'Deposit expired': { background: '#FBE1EC', color: '#7A2752' },
    'Past due': { background: '#EEF1F6', color: '#3A4356' },
  };
  const colors = map[statusLabel] || { background: '#EEF1F6', color: '#3A4356' };
  return {
    display: 'inline-block',
    flexShrink: 0,
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    ...colors,
  };
}

export function avatarStyle(typeLabel, size = 36) {
  const colors = {
    Client: '#4A70A3',
    'Solo pro': '#A8457A',
    'Team member': '#3D6698',
    'Suite owner': '#3D6698',
  };
  return {
    width: size,
    height: size,
    borderRadius: '50%',
    background: colors[typeLabel] || '#3D6698',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: Math.round(size * 0.36),
    fontWeight: 600,
    flexShrink: 0,
  };
}

function normalizeBooking(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const client = raw.client || {};
  const provider = raw.provider || {};
  return {
    id: raw.id,
    code: raw.code || raw.id,
    service: raw.service || 'Service',
    durationMins: Number(raw.durationMins) || 0,
    dateTime: raw.dateTime,
    status: raw.status,
    statusLabel: raw.statusLabel || raw.status || '—',
    paymentStatus: raw.paymentStatus || null,
    paymentMethod: raw.paymentMethod || null,
    paymentMethodLabel: raw.paymentMethodLabel || '—',
    price: Number(raw.price) || 0,
    deposit: Number(raw.deposit) || 0,
    paid: Number(raw.paid) || 0,
    refunded: Number(raw.refunded) || 0,
    remainingBalance: Number(raw.remainingBalance) || 0,
    hasIssue: Boolean(raw.hasIssue),
    issue: raw.issue || null,
    canCancel: Boolean(raw.canCancel),
    client: {
      id: client.id || null,
      name: client.name || 'Client',
      email: client.email || '',
      typeLabel: client.typeLabel || 'Client',
      role: client.role || 'client',
    },
    provider: {
      id: provider.id || null,
      name: provider.name || 'Provider',
      email: provider.email || '',
      typeLabel: provider.typeLabel || 'Solo pro',
      role: provider.role || 'solo',
    },
    services: Array.isArray(raw.services) ? raw.services : [],
    timeline: Array.isArray(raw.timeline) ? raw.timeline : [],
    marketplace: raw.marketplace || null,
  };
}

/**
 * Never surface backend/route/SQL messages to the UI.
 */
export async function fetchBookingSummary(periodKey = 'this_month', options = {}) {
  const { signal } = options;
  const period = normalizePeriod(periodKey);
  const result = await request(`/admin/bookings/summary?period=${encodeURIComponent(period)}`, {
    signal,
  });
  if (result.aborted || result.unauthorized) return result;
  if (!result.response) return result;

  if (!result.response.ok || !result.payload?.status) {
    return {
      ok: false,
      ...friendlyError(result.response.status, MSG.generic),
    };
  }

  const data = result.payload.data || {};
  return {
    ok: true,
    summary: {
      total: Number(data.total) || 0,
      upcoming: Number(data.upcoming) || 0,
      cancelled: Number(data.cancelled) || 0,
      noShows: Number(data.noShows) || 0,
      issues: Number(data.issues) || 0,
      period: data.period || { key: period, label: 'This month' },
    },
  };
}

export async function fetchBookings(params = {}, options = {}) {
  const { signal } = options;
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.min(Math.max(Number(params.limit) || 25, 1), 100);
  const period = normalizePeriod(params.period);
  const filter = normalizeFilter(params.filter);
  const search = String(params.search || '').trim();

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    period,
    filter,
  });
  if (search) qs.set('search', search);

  const result = await request(`/admin/bookings?${qs.toString()}`, { signal });
  if (result.aborted || result.unauthorized) return result;
  if (!result.response) return result;

  if (!result.response.ok || !result.payload?.status) {
    return {
      ok: false,
      ...friendlyError(result.response.status, MSG.generic),
    };
  }

  const data = result.payload.data || {};
  const bookings = Array.isArray(data.bookings)
    ? data.bookings.map(normalizeBooking).filter(Boolean)
    : [];

  return {
    ok: true,
    bookings,
    pagination: data.pagination || {
      currentPage: page,
      totalPages: 1,
      totalItems: bookings.length,
      itemsPerPage: limit,
    },
    period: data.period || { key: period, label: 'This month' },
  };
}

export async function fetchBookingDetail(id, options = {}) {
  const { signal } = options;
  if (!id) return { ok: false, message: MSG.notFound };

  const result = await request(`/admin/bookings/${encodeURIComponent(id)}`, { signal });
  if (result.aborted || result.unauthorized) return result;
  if (!result.response) return result;

  if (!result.response.ok || !result.payload?.status) {
    return {
      ok: false,
      ...friendlyError(result.response.status, MSG.detail),
    };
  }

  const booking = normalizeBooking(result.payload.data?.booking);
  if (!booking) return { ok: false, message: MSG.detail };
  return { ok: true, booking };
}

export async function cancelBooking(id, options = {}) {
  const { signal } = options;
  if (!id) return { ok: false, message: MSG.notFound };

  const result = await request(`/admin/bookings/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    signal,
  });
  if (result.aborted || result.unauthorized) return result;
  if (!result.response) return result;

  if (!result.response.ok || !result.payload?.status) {
    return {
      ok: false,
      ...friendlyError(result.response.status, MSG.cancel),
    };
  }

  const booking = normalizeBooking(result.payload.data?.booking);
  return { ok: true, booking };
}

/**
 * Send an in-app chat message to a user (client or provider).
 * Never surfaces backend/route/SQL messages to the UI.
 */
export async function sendUserMessage(userId, content, options = {}) {
  const { signal } = options;
  const text = String(content || '').trim();
  if (!userId) return { ok: false, message: 'That user could not be found.' };
  if (!text) return { ok: false, message: 'Enter a message before sending.' };

  const result = await request(`/admin/users/${encodeURIComponent(userId)}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: text }),
    signal,
  });
  if (result.aborted || result.unauthorized) return result;
  if (!result.response) return result;

  if (!result.response.ok || !result.payload?.status) {
    const status = result.response.status;
    if (status === 401) return { ok: false, unauthorized: true, message: MSG.unauthorized };
    if (status === 403) return { ok: false, message: MSG.forbidden };
    if (status === 404) return { ok: false, message: 'That user could not be found.' };
    return { ok: false, message: 'Unable to send this message right now. Please try again.' };
  }

  return { ok: true };
}

export function bookingsToCsv(rows) {
  const header = [
    'Code',
    'ID',
    'Service',
    'Client',
    'Provider',
    'DateTime',
    'Status',
    'Paid',
    'Price',
    'Deposit',
    'Payment method',
  ];
  const lines = [header.join(',')];
  for (const b of rows) {
    const cols = [
      b.code,
      b.id,
      b.service,
      b.client?.name,
      b.provider?.name,
      b.dateTime,
      b.statusLabel,
      b.paid,
      b.price,
      b.deposit,
      b.paymentMethodLabel,
    ].map((v) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    });
    lines.push(cols.join(','));
  }
  return lines.join('\n');
}
