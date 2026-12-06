'use client';

import { adminFetch, parseJsonSafe } from './api';

export const SUBSCRIPTION_PERIODS = [
  { key: 'this_month', label: 'This month' },
  { key: 'last_7_days', label: 'Last 7 days' },
  { key: 'last_30_days', label: 'Last 30 days' },
  { key: 'last_month', label: 'Last month' },
  { key: 'this_year', label: 'This year' },
];

export const ACTIVITY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'renewed', label: 'Renewed' },
  { id: 'upgraded', label: 'Upgraded' },
  { id: 'downgraded', label: 'Downgraded' },
  { id: 'trial', label: 'Trial started' },
  { id: 'canceled', label: 'Canceled' },
];

const ALLOWED_PERIODS = new Set(SUBSCRIPTION_PERIODS.map((p) => p.key));
const ALLOWED_FILTERS = new Set(ACTIVITY_FILTERS.map((f) => f.id));

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to view subscriptions.',
  generic: 'Unable to load subscriptions right now. Please try again.',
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

export function actionChipStyle(actionKey) {
  const map = {
    new: { background: '#2F5A8A', color: '#FFFFFF' },
    renewed: { background: '#E4ECF7', color: '#1F3F66' },
    upgraded: { background: '#3D6698', color: '#FFFFFF' },
    downgraded: { background: '#FBF0F4', color: '#7A2752' },
    trial: {
      background: '#FFFFFF',
      color: '#2F5A8A',
      boxShadow: 'inset 0 0 0 1px #8A94A6',
    },
    canceled: { background: '#EEF1F6', color: '#3A4356' },
  };
  const c = map[actionKey] || map.new;
  return {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    marginRight: 4,
    ...c,
  };
}

export function phoneActionChipStyle(actionKey) {
  const map = {
    new: { background: '#2F5A8A', color: '#FFFFFF' },
    renewed: { background: '#E4ECF7', color: '#1F3F66' },
    upgraded: { background: '#3D6698', color: '#FFFFFF' },
    downgraded: { background: '#FBF0F4', color: '#7A2752' },
    trial: { background: '#FBE1EC', color: '#7A2752' },
    canceled: { background: '#EEF1F6', color: '#3A4356' },
  };
  const c = map[actionKey] || map.new;
  return {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
    ...c,
  };
}

export function channelBarColor(channel, index) {
  const colors = {
    ios: '#3D6698',
    android: '#9CB7DC',
    other: '#E0A3BD',
  };
  if (colors[channel]) return colors[channel];
  const fallback = ['#3D6698', '#9CB7DC', '#E0A3BD', '#A8457A'];
  return fallback[index % fallback.length];
}

function emptySummary() {
  return {
    period: { key: 'this_month', label: 'This month' },
    kpis: {
      revenueGross: 0,
      revenueNet: 0,
      storeFeeRate: 0.15,
      mrr: 0,
      activePaid: 0,
      onTrial: 0,
      canceledInPeriod: 0,
    },
    trialConversion: {
      windowDays: 90,
      onTrialNow: 0,
      soloPercent: null,
      suitePercent: null,
      clientPercent: null,
    },
    billingChannels: [],
    referral: {
      clientsOnPlan: 0,
      activeAt90DaysPercent: null,
      upgradedToFullAccessYtd: null,
    },
    planGroups: [],
  };
}

export async function fetchSubscriptionSummary(
  periodKey = 'this_month',
  options = {}
) {
  const { signal } = options;
  const period = normalizePeriod(periodKey);
  const { response, payload, ...early } = await request(
    `/admin/subscriptions/summary?period=${encodeURIComponent(period)}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  if (!payload?.status || !payload?.data?.kpis) {
    return { ok: false, message: MSG.generic };
  }
  return { ok: true, data: payload.data };
}

export async function fetchSubscriptionActivity(
  {
    period = 'this_month',
    filter = 'all',
    page = 1,
    limit = 25,
  } = {},
  options = {}
) {
  const { signal } = options;
  const params = new URLSearchParams();
  params.set('period', normalizePeriod(period));
  params.set('filter', normalizeFilter(filter));
  params.set('page', String(page));
  params.set('limit', String(limit));

  const { response, payload, ...early } = await request(
    `/admin/subscriptions?${params.toString()}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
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
    period: payload?.data?.period || null,
  };
}

export function buildPlanGroupsView(planGroups) {
  return (planGroups || []).map((g) => ({
    key: g.key || g.title,
    title: g.title,
    subscribers: formatNumber(g.paidCount || 0),
    total: formatMoney(g.totalMonthly || 0),
    plans: (g.plans || []).map((p) => ({
      name: p.name,
      priceLabel: p.isFree
        ? 'Free'
        : `${formatMoney(p.priceMonthly || 0, { cents: true })}/mo`,
      usersLabel: `${formatNumber(p.users || 0)} users`,
      revenue: formatMoney(p.revenue || 0),
      note: p.isFree ? 'Free · referred providers only' : null,
    })),
  }));
}

export { emptySummary };
