'use client';

import { adminFetch, parseJsonSafe } from './api';

export const PAYMENT_PERIODS = [
  { key: 'this_month', label: 'This month' },
  { key: 'last_7_days', label: 'Last 7 days' },
  { key: 'last_30_days', label: 'Last 30 days' },
  { key: 'last_month', label: 'Last month' },
  { key: 'this_year', label: 'This year' },
];

export const PAYMENT_TABS = [
  { id: 'failed', label: 'Failed & refunded', phoneLabel: 'Failed' },
  { id: 'payouts', label: 'Payouts', phoneLabel: 'Payouts' },
  { id: 'clients', label: 'Client payments', phoneLabel: 'Clients' },
];

const ALLOWED_PERIODS = new Set(PAYMENT_PERIODS.map((p) => p.key));

const METHOD_COLORS = {
  apple_pay: '#3D6698',
  stripe_card: '#5F86B9',
  paypal: '#9CB7DC',
  google_pay: '#7A8496',
  cash: '#E0A3BD',
  other: '#A8457A',
};

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to view payments.',
  generic: 'Unable to load payments right now. Please try again.',
};

function normalizePeriod(periodKey) {
  return ALLOWED_PERIODS.has(periodKey) ? periodKey : 'this_month';
}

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

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString('en-US');
}

export function formatMoney(value, { cents = false } = {}) {
  const n = Number(value) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(n);
}

export function statusChipStyle(status) {
  const map = {
    Failed: { background: '#FBE1EC', color: '#7A2752' },
    Refunded: { background: '#EEF1F6', color: '#3A4356' },
    Paid: { background: '#3D6698', color: '#FFFFFF' },
    Pending: { background: '#E4ECF7', color: '#1F3F66' },
    'On hold': { background: '#FBE1EC', color: '#7A2752' },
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

export function stripeChipStyle(stripe) {
  const map = {
    Connected: { background: '#E4ECF7', color: '#1F3F66' },
    'Needs update': { background: '#FBE1EC', color: '#7A2752' },
    'Not connected': { background: '#A8457A', color: '#FFFFFF' },
  };
  const c = map[stripe] || map['Not connected'];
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

export function methodColor(method, index = 0) {
  if (METHOD_COLORS[method]) return METHOD_COLORS[method];
  const fallback = Object.values(METHOD_COLORS);
  return fallback[index % fallback.length];
}

export function buildMethodsView(breakdown) {
  const rows = Array.isArray(breakdown) ? breakdown : [];
  return rows.map((m, i) => {
    const color = methodColor(m.method, i);
    const share = Math.round(Number(m.percentage) || 0);
    return {
      method: m.method,
      label: m.label || m.method,
      share,
      shareLabel: `${share}%`,
      value: formatMoney(m.gross || 0),
      fee: m.isCash ? 'No fee' : `${formatMoney(m.amount || 0)} fee`,
      color,
      isCash: !!m.isCash,
    };
  });
}

export function buildServicesView(breakdown) {
  const rows = Array.isArray(breakdown) ? breakdown : [];
  const maxPct = Math.max(...rows.map((r) => Number(r.percentage) || 0), 1);
  return rows.map((s) => {
    const pct = Number(s.percentage) || 0;
    return {
      label: s.category || 'Other',
      amount: formatMoney(s.amount || 0),
      barWidth: `${Math.max(4, Math.round((pct / maxPct) * 100))}%`,
    };
  });
}

function qs(period, extra = {}) {
  const params = new URLSearchParams();
  params.set('period', normalizePeriod(period));
  Object.entries(extra).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v));
  });
  return params.toString();
}

export async function fetchPaymentSummary(periodKey = 'this_month', options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/payments/summary?${qs(periodKey)}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
  if (!payload?.status || !payload?.data) {
    return { ok: false, message: MSG.generic };
  }
  return { ok: true, data: payload.data };
}

export async function fetchCommissionByMethod(periodKey = 'this_month', options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/payments/commission-by-method?${qs(periodKey)}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
  return {
    ok: true,
    data: payload?.data || { totalGross: 0, totalCommission: 0, breakdown: [] },
  };
}

export async function fetchCommissionByCategory(periodKey = 'this_month', options = {}) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/payments/commission-by-category?${qs(periodKey)}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
  return {
    ok: true,
    data: payload?.data || { totalCommission: 0, breakdown: [] },
  };
}

export async function fetchTopClients(
  { period = 'this_month', limit = 10 } = {},
  options = {}
) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/payments/top-clients?${qs(period, { limit })}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
  return {
    ok: true,
    clients: Array.isArray(payload?.data?.clients) ? payload.data.clients : [],
  };
}

export async function fetchFailedPayments(
  { period = 'this_month', page = 1, limit = 25 } = {},
  options = {}
) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/payments/failed?${qs(period, { page, limit })}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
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

export async function fetchPaymentProblems(
  { period = 'this_month', limit = 10 } = {},
  options = {}
) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/payments/problems?${qs(period, { limit })}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
  return {
    ok: true,
    clients: Array.isArray(payload?.data?.clients) ? payload.data.clients : [],
  };
}

export async function fetchPayouts(
  { page = 1, limit = 25 } = {},
  options = {}
) {
  const { signal } = options;
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  const { response, payload, ...early } = await request(
    `/admin/payments/payouts?${params.toString()}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) return { ok: false, ...friendlyError(response.status, MSG.generic) };
  return {
    ok: true,
    items: Array.isArray(payload?.data?.payouts) ? payload.data.payouts : [],
    pagination: payload?.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: limit,
    },
  };
}

/** Client-side CSV of currently loaded rows (no fake toast). */
export function downloadCsv(filename, headers, rows) {
  const escape = (v) => {
    const s = String(v ?? '');
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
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
