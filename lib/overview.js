'use client';

import { adminFetch, parseJsonSafe } from './api';

export const OVERVIEW_PERIODS = [
  { key: 'this_month', label: 'This month' },
  { key: 'last_7_days', label: 'Last 7 days' },
  { key: 'last_30_days', label: 'Last 30 days' },
  { key: 'last_month', label: 'Last month' },
  { key: 'this_year', label: 'This year' },
];

const ALLOWED_PERIODS = new Set(OVERVIEW_PERIODS.map((p) => p.key));

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to view overview.',
  notFound: 'Overview data is temporarily unavailable. Please try again shortly.',
  generic: 'Unable to load overview right now. Please try again.',
};

function normalizePeriod(periodKey) {
  return ALLOWED_PERIODS.has(periodKey) ? periodKey : 'this_month';
}

function isValidOverviewPayload(data) {
  return (
    data &&
    typeof data === 'object' &&
    data.kpis &&
    typeof data.kpis === 'object' &&
    data.needsAttention &&
    Array.isArray(data.sections) &&
    data.bookingSplit &&
    Array.isArray(data.bookingSplit.items) &&
    data.support &&
    Array.isArray(data.latestPurchases)
  );
}

export function formatNumber(value) {
  const n = Number(value) || 0;
  return n.toLocaleString('en-US');
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function formatSignedNumber(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n).toLocaleString('en-US');
  if (n > 0) return `+${abs}`;
  if (n < 0) return `-${abs}`;
  return abs;
}

export function formatPercentChange(value) {
  const n = Number(value) || 0;
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}

/**
 * Never surface backend/route/SQL messages to the UI.
 * Error copy is fixed client-side only.
 */
export async function fetchOverview(periodKey = 'this_month', options = {}) {
  const { signal } = options;
  const period = normalizePeriod(periodKey);

  let response;
  try {
    response = await adminFetch(
      `/admin/dashboard/overview?period=${encodeURIComponent(period)}`,
      { signal }
    );
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, aborted: true, message: '' };
    }
    if (err?.name === 'AdminAuthError') {
      return { ok: false, unauthorized: true, message: MSG.unauthorized };
    }
    return { ok: false, message: MSG.network };
  }

  const payload = await parseJsonSafe(response);

  if (response.status === 401) {
    return { ok: false, unauthorized: true, message: MSG.unauthorized };
  }

  if (response.status === 403) {
    return { ok: false, message: MSG.forbidden };
  }

  if (response.status === 404) {
    return { ok: false, message: MSG.notFound };
  }

  if (!response.ok) {
    return { ok: false, message: MSG.generic };
  }

  if (!payload?.status || !isValidOverviewPayload(payload.data)) {
    return { ok: false, message: MSG.generic };
  }

  return { ok: true, data: payload.data };
}

export function buildBookingSplitView(bookingSplit) {
  const items = bookingSplit?.items || [];
  const total = items.reduce((sum, item) => sum + (Number(item.count) || 0), 0) || 1;
  return items.map((item) => {
    const count = Number(item.count) || 0;
    const pct = (count / total) * 100;
    return {
      label: item.label,
      value: formatNumber(count),
      count,
      segStyle: {
        height: '100%',
        width: `${Math.max(pct, count > 0 ? 0.5 : 0).toFixed(2)}%`,
        background: item.color,
      },
      dotStyle: {
        width: 10,
        height: 10,
        borderRadius: 3,
        flexShrink: 0,
        background: item.color,
      },
    };
  });
}

export function buildSectionsView(sections) {
  return (sections || []).map((s) => ({
    ...s,
    usersLabel: `${formatNumber(s.users)} users`,
    bookingsLabel: s.bookingsLabel,
    bookings: formatNumber(s.bookings),
    paid: formatNumber(s.paid),
    revenue: formatMoney(s.revenue),
    extra: s.extra,
    extraLabel: s.extraLabel,
    dotStyle: {
      width: 12,
      height: 12,
      borderRadius: '50%',
      flexShrink: 0,
      background: s.color,
    },
  }));
}

export function buildPurchasesView(purchases) {
  const colors = {
    Client: '#4A70A3',
    'Solo pro': '#A8457A',
    'Suite owner': '#3D6698',
  };
  return (purchases || []).map((p) => {
    const name = p.name || 'Unknown';
    const ini = name
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();
    const bg = colors[p.type] || '#3D6698';
    return {
      ...p,
      ini: ini || 'A',
      amount: p.amountLabel || formatMoney(p.amount),
      avStyle: {
        width: 36,
        height: 36,
        borderRadius: '50%',
        background: bg,
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 13,
        fontWeight: 600,
        flexShrink: 0,
      },
    };
  });
}

export function buildTicketsView(tickets) {
  return (tickets || []).map((t) => {
    const openLike = t.statusKey === 'open' || t.status === 'Open';
    return {
      ...t,
      style: {
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        background: openLike ? '#FBE1EC' : '#E4ECF7',
        color: openLike ? '#7A2752' : '#1F3F66',
      },
    };
  });
}
