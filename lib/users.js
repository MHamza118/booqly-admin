'use client';

import { adminFetch, parseJsonSafe } from './api';

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to manage users.',
  notFound: 'That user could not be found.',
  generic: 'Unable to load users right now. Please try again.',
  update: 'Unable to update this user right now. Please try again.',
  remove: 'Unable to delete this user right now. Please try again.',
  bookings: 'Unable to load booking history right now. Please try again.',
};

const PLAN_LABELS = {
  client_free: 'Free',
  client_referral: 'Referral plan',
  client_premium: 'Full access',
  solo_basic: 'Basic',
  solo_pro: 'Pro',
  solo_premium: 'Premium',
  suite_starter: 'Starter Suite',
  suite_growing: 'Growing Suite',
  suite_pro: 'Pro Suite',
  suite_elite: 'Elite Suite',
};

const ROLE_LABELS = {
  client: 'Client',
  solo: 'Solo pro',
  suite: 'Suite owner',
};

const ROLE_COLORS = {
  client: '#4A70A3',
  solo: '#A8457A',
  suite: '#3D6698',
};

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

export function formatUserRole(role) {
  return ROLE_LABELS[role] || 'User';
}

export function roleColor(role) {
  return ROLE_COLORS[role] || '#3D6698';
}

export function formatPlanType(planType) {
  return PLAN_LABELS[planType] || planType || 'No plan';
}

export function initialsFromName(name) {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const ini = parts
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return ini || 'U';
}

export function formatJoined(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function mapUserRow(user) {
  const role = user.role === 'solo' || user.role === 'suite' || user.role === 'client' ? user.role : 'client';
  const displayName = user.businessName || user.name || 'Unknown user';
  const suspended = Boolean(user.isSuspended);
  let statusLabel = 'Active';
  if (suspended) statusLabel = 'Suspended';
  else if (user.status === 'pending') statusLabel = 'Pending';
  else if (user.status === 'rejected') statusLabel = 'Rejected';
  else if (user.status === 'verified') statusLabel = 'Active';

  const badges = [];
  if (user.accountVerified) badges.push({ label: 'Account verified', kind: 'pub' });
  if (user.identityVerified) badges.push({ label: 'Identity verified', kind: 'priv' });
  if (user.professionalVerified) badges.push({ label: 'Professional verified', kind: 'pub' });
  if (user.businessVerified) badges.push({ label: 'Business verified', kind: 'pub' });
  if (user.identityDocumentUrl && !user.identityVerified) {
    badges.push({ label: 'ID waiting for review', kind: 'pending' });
  }
  if (user.professionalDocumentUrl && !user.professionalVerified) {
    badges.push({ label: 'Licence waiting for review', kind: 'pending' });
  }
  if (user.businessDocumentUrl && !user.businessVerified) {
    badges.push({ label: 'Business document waiting for review', kind: 'pending' });
  }

  return {
    id: user.id,
    name: displayName,
    email: user.email || '—',
    phone: user.phone || '',
    role,
    typeLabel: formatUserRole(role),
    statusLabel,
    isSuspended: suspended,
    accountStatus: user.status || null,
    accountVerified: Boolean(user.accountVerified),
    joined: formatJoined(user.createdAt),
    createdAt: user.createdAt,
    badges,
    color: roleColor(role),
    ini: initialsFromName(displayName),
    bookingsLabel: role === 'client' ? 'Bookings made' : 'Bookings received',
    raw: user,
  };
}

export function mapSubscriptionSummary(user) {
  const subs = Array.isArray(user?.subscriptions) ? user.subscriptions : [];
  const active =
    subs.find((s) => s.status === 'active' || s.status === 'past_due' || s.status === 'trialing') ||
    subs[0] ||
    null;

  if (!active) {
    return {
      plan: 'No active plan',
      status: '—',
      started: '—',
      endsLabel: '—',
      endsDate: '—',
      rows: [],
    };
  }

  const isTrial = active.status === 'trialing';
  return {
    plan: formatPlanType(active.planType),
    status: isTrial ? 'Trial' : active.status === 'canceled' ? 'Canceled' : 'Active',
    started: formatShortDate(active.currentPeriodStart || active.createdAt),
    endsLabel: isTrial ? 'Trial ends' : active.cancelAtPeriodEnd ? 'Access ends' : 'Renews',
    endsDate: formatShortDate(active.trialEnd || active.currentPeriodEnd),
    rows: subs.slice(0, 5).map((s) => ({
      id: s.id,
      date: formatShortDate(s.createdAt),
      what: `${s.status === 'trialing' ? 'Trial' : 'Plan'} · ${formatPlanType(s.planType)}`,
      amount: '—',
    })),
  };
}

export function mapBookingRows(bookings = []) {
  return (bookings || []).map((b) => {
    const services = Array.isArray(b.services)
      ? b.services.map((s) => s.name).filter(Boolean).join(', ')
      : '';
    return {
      id: b.id,
      date: formatShortDate(b.dateTime),
      what: services || b.status || 'Booking',
      amount: formatMoney(b.price),
      status: b.status,
    };
  });
}

async function requestUsersList(qs, signal) {
  const result = await request(`/admin/users?${qs.toString()}`, { signal });
  if (result.aborted || result.unauthorized || result.message) {
    return {
      ok: false,
      aborted: result.aborted,
      unauthorized: result.unauthorized,
      message: result.message,
    };
  }
  const { response, payload } = result;
  if (!response?.ok || !payload?.status || !payload?.data) {
    return {
      ok: false,
      status: response?.status,
      ...friendlyError(response?.status, MSG.generic),
    };
  }
  return {
    ok: true,
    users: (payload.data.users || []).map(mapUserRow),
    pagination: payload.data.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: (payload.data.users || []).length,
      itemsPerPage: 25,
    },
  };
}

export async function fetchUsers(params = {}, options = {}) {
  const {
    page = 1,
    limit = 25,
    tab = 'all',
    search = '',
  } = params;

  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('limit', String(safeLimit));

  if (tab === 'client' || tab === 'solo' || tab === 'suite') {
    qs.set('role', tab);
  }
  if (search.trim()) {
    qs.set('search', search.trim().slice(0, 100));
  }

  // Prefer server-side suspended filter when the API supports it.
  if (tab === 'suspended') {
    const withFlag = new URLSearchParams(qs);
    withFlag.set('isSuspended', 'true');
    const primary = await requestUsersList(withFlag, options.signal);
    if (primary.ok || primary.aborted || primary.unauthorized) {
      return primary;
    }

    // Older API builds reject unknown isSuspended → fall back to client filter.
    if (primary.status === 400) {
      const fallbackQs = new URLSearchParams(qs);
      fallbackQs.set('page', '1');
      fallbackQs.set('limit', '100');
      const fallback = await requestUsersList(fallbackQs, options.signal);
      if (!fallback.ok) return fallback;
      const suspended = fallback.users.filter((u) => u.isSuspended);
      return {
        ok: true,
        users: suspended,
        pagination: {
          currentPage: 1,
          totalPages: 1,
          totalItems: suspended.length,
          itemsPerPage: suspended.length || safeLimit,
        },
      };
    }

    return primary;
  }

  return requestUsersList(qs, options.signal);
}

export async function fetchUserDetail(id, options = {}) {
  const result = await request(`/admin/users/${encodeURIComponent(id)}`, {
    signal: options.signal,
  });
  if (result.aborted || result.unauthorized || result.message) return result;
  const { response, payload } = result;
  if (!response.ok || !payload?.status || !payload?.data) {
    return { ok: false, ...friendlyError(response?.status, MSG.generic) };
  }
  return {
    ok: true,
    user: mapUserRow(payload.data),
    subscription: mapSubscriptionSummary(payload.data),
    raw: payload.data,
  };
}

export async function fetchUserBookings(id, options = {}) {
  const qs = new URLSearchParams({ page: '1', limit: '20' });
  const result = await request(
    `/admin/users/${encodeURIComponent(id)}/bookings?${qs.toString()}`,
    { signal: options.signal }
  );
  if (result.aborted || result.unauthorized || result.message) return result;
  const { response, payload } = result;
  if (!response.ok || !payload?.status || !payload?.data) {
    return { ok: false, ...friendlyError(response?.status, MSG.bookings) };
  }
  return {
    ok: true,
    bookingType: payload.data.bookingType,
    bookings: mapBookingRows(payload.data.bookings),
    totalItems: payload.data.pagination?.totalItems || 0,
  };
}

export async function updateUser(id, body) {
  const result = await request(`/admin/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  if (result.aborted || result.unauthorized || result.message) return result;
  const { response, payload } = result;
  if (!response.ok || !payload?.status) {
    const safe =
      payload?.message === 'Another user with this email already exists' ||
      payload?.message === 'You cannot suspend your own admin account'
        ? payload.message
        : null;
    const fallback = friendlyError(response?.status, MSG.update);
    return {
      ok: false,
      unauthorized: fallback.unauthorized,
      message: safe || fallback.message,
    };
  }
  return { ok: true, user: mapUserRow(payload.data) };
}

export async function deleteUser(id) {
  // force=true → hard delete (permanent row removal), not soft-delete.
  const result = await request(
    `/admin/users/${encodeURIComponent(id)}?force=true`,
    {
      method: 'DELETE',
    }
  );
  if (result.aborted || result.unauthorized || result.message) return result;
  const { response, payload } = result;
  if (!response.ok || !payload?.status) {
    const safe =
      payload?.message === 'You cannot delete your own admin account'
        ? payload.message
        : null;
    return {
      ok: false,
      message: safe || friendlyError(response?.status, MSG.remove).message,
      unauthorized: response?.status === 401,
    };
  }
  return { ok: true };
}

export function usersToCsv(rows) {
  const header = ['id', 'name', 'email', 'role', 'status', 'joined'];
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [header.join(',')];
  for (const u of rows) {
    lines.push(
      [
        u.id,
        u.name,
        u.email,
        u.typeLabel,
        u.statusLabel,
        u.joined,
      ]
        .map(escape)
        .join(',')
    );
  }
  return lines.join('\n');
}
