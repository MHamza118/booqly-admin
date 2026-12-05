'use client';

import { adminFetch, parseJsonSafe } from './api';

const MSG = {
  network: 'Unable to reach the server. Check your connection and try again.',
  unauthorized: 'Session expired. Please sign in again.',
  forbidden: 'You do not have permission to moderate content.',
  notFound: 'That report could not be found.',
  generic: 'Unable to load moderation right now. Please try again.',
  action: 'Unable to complete that action right now. Please try again.',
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

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString('en-US');
}

export function relativeAge(from) {
  if (!from) return '—';
  const then = new Date(from).getTime();
  if (Number.isNaN(then)) return '—';
  const mins = Math.max(0, Math.floor((Date.now() - then) / 60000));
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export function statusChipStyle(status) {
  const map = {
    'Needs review': { background: '#FBE1EC', color: '#7A2752' },
    Kept: { background: '#3D6698', color: '#FFFFFF' },
    Removed: { background: '#EEF1F6', color: '#3A4356' },
    Dismissed: { background: '#EEF1F6', color: '#3A4356' },
    Warned: { background: '#E4ECF7', color: '#1F3F66' },
    Suspended: { background: '#A8457A', color: '#FFFFFF' },
    Approved: { background: '#E4ECF7', color: '#1F3F66' },
    Rejected: { background: '#EEF1F6', color: '#3A4356' },
  };
  const c = map[status] || map['Needs review'];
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

function contentTypeLabel(type) {
  const map = {
    message: 'Chat message',
    photo: 'Photo in chat',
    service_listing: 'Service listing',
    profile: 'Profile',
  };
  return map[type] || type || 'Content';
}

function reasonLabel(reason) {
  const map = {
    inappropriate_content: 'Inappropriate content',
    nudity: 'Nudity',
    misleading_information: 'Misleading information',
    impersonation: 'Impersonation',
    harassment: 'Harassment',
  };
  return map[reason] || reason || 'Reported';
}

function reviewDisplayStatus(apiStatus, moderationType) {
  if (apiStatus === 'pending' || apiStatus === 'flagged') return 'Needs review';
  if (moderationType === 'flag') {
    // approved flag = review removed/hidden; rejected flag = kept
    if (apiStatus === 'approved') return 'Removed';
    if (apiStatus === 'rejected') return 'Kept';
  }
  if (apiStatus === 'approved') return 'Approved';
  if (apiStatus === 'rejected') return 'Removed';
  return apiStatus || 'Needs review';
}

function contentDisplayStatus(apiStatus) {
  if (apiStatus === 'pending') return 'Needs review';
  if (apiStatus === 'dismissed') return 'Dismissed';
  if (apiStatus === 'warned') return 'Warned';
  if (apiStatus === 'suspended') return 'Suspended';
  return apiStatus || 'Needs review';
}

export function mapReviewItem(raw) {
  const who = raw.reviewer?.name || 'Unknown';
  const about = raw.provider?.name || 'Provider';
  const stars = Number(raw.review?.rating) || 0;
  const text = raw.review?.comment || '(No comment)';
  const isFlag = raw.moderationType === 'flag';
  const isSemi = raw.moderationType === 'semi_verified';
  const status = reviewDisplayStatus(raw.status, raw.moderationType);
  const title = isFlag
    ? raw.flagReason
      ? `Flagged review: ${String(raw.flagReason).slice(0, 60)}`
      : 'Flagged review'
    : 'Semi-verified review waiting for approval';

  return {
    id: `review:${raw.moderationType}:${raw.id}`,
    kind: 'review',
    sourceId: raw.id,
    moderationType: raw.moderationType,
    reviewId: raw.review?.id || (isSemi ? raw.id : null),
    title,
    who,
    about,
    booking: raw.review?.id
      ? `Review ${String(raw.review.id).slice(0, 8)}`
      : '—',
    stars,
    text,
    reason: isFlag
      ? raw.flagReason
        ? `Flagged: ${raw.flagReason}`
        : raw.flaggedBy?.name
          ? `Reported by ${raw.flaggedBy.name}`
          : 'Flagged for review'
      : 'Semi-verified review needs admin approval before it is public.',
    check: raw.review?.type
      ? `Review type: ${raw.review.type}. Public: ${raw.review.isPublic ? 'yes' : 'no'}.`
      : 'Review details on file.',
    age: relativeAge(raw.submittedAt),
    status,
    apiStatus: raw.status,
    open: status === 'Needs review',
    submittedAt: raw.submittedAt,
    adminNote: raw.adminNote,
    proofDocument: raw.review?.proofDocument || null,
  };
}

export function mapContentItem(raw) {
  const who =
    raw.reportedUser?.businessName ||
    raw.reportedUser?.name ||
    'Unknown user';
  const reporter = raw.reporter?.name || 'Someone';
  const type = contentTypeLabel(raw.contentType);
  const status = contentDisplayStatus(raw.status);
  const preview = raw.contentPreview || '(No preview)';
  const title =
    reasonLabel(raw.reason) ||
    (raw.contentType === 'profile' ? 'Profile report' : 'Content report');

  return {
    id: `content:${raw.id}`,
    kind: 'content',
    sourceId: raw.id,
    type,
    contentType: raw.contentType,
    title,
    who,
    about: `reported by ${reporter}`,
    text: preview,
    thumbnailUrl: raw.contentThumbnailUrl || null,
    reason: `${reasonLabel(raw.reason)}${raw.details ? ` · ${raw.details}` : ''}`,
    check: raw.reportedUser?.isSuspended
      ? 'Reported account is already suspended.'
      : `Warnings on account: ${raw.reportedUser?.warningCount || 0}.`,
    age: relativeAge(raw.createdAt),
    status,
    apiStatus: raw.status,
    open: status === 'Needs review',
    reportedUserId: raw.reportedUserId || raw.reportedUser?.id,
    submittedAt: raw.createdAt,
    adminNote: raw.adminNote,
  };
}

export async function fetchReviewModeration(
  { page = 1, limit = 50, status = 'pending' } = {},
  options = {}
) {
  const { signal } = options;
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  params.set('moderationType', 'all');
  if (status && status !== 'all' && status !== 'done') {
    params.set('status', status);
  }

  const { response, payload, ...early } = await request(
    `/admin/reviews/moderation?${params.toString()}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  const items = Array.isArray(payload?.data?.items)
    ? payload.data.items.map(mapReviewItem)
    : [];
  return {
    ok: true,
    items,
    pagination: payload?.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: items.length,
      itemsPerPage: limit,
    },
  };
}

export async function fetchContentReports(
  { page = 1, limit = 50, status = 'pending' } = {},
  options = {}
) {
  const { signal } = options;
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  params.set('status', status || 'pending');

  const { response, payload, ...early } = await request(
    `/admin/content-reports?${params.toString()}`,
    { signal }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return { ok: false, ...friendlyError(response.status, MSG.generic) };
  }
  const reports = Array.isArray(payload?.data?.reports)
    ? payload.data.reports.map(mapContentItem)
    : [];
  return {
    ok: true,
    items: reports,
    pagination: payload?.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: reports.length,
      itemsPerPage: limit,
    },
  };
}

export async function fetchModerationSummary(options = {}) {
  const { signal } = options;
  const [reviewsPending, contentPending, flagsKept, flagsRemoved] =
    await Promise.all([
      fetchReviewModeration({ page: 1, limit: 1, status: 'pending' }, { signal }),
      fetchContentReports({ page: 1, limit: 1, status: 'pending' }, { signal }),
      fetchReviewModeration({ page: 1, limit: 1, status: 'rejected' }, { signal }),
      fetchReviewModeration({ page: 1, limit: 1, status: 'approved' }, { signal }),
    ]);

  if (
    reviewsPending.unauthorized ||
    contentPending.unauthorized ||
    flagsKept.unauthorized ||
    flagsRemoved.unauthorized
  ) {
    return { ok: false, unauthorized: true, message: MSG.unauthorized };
  }
  if (reviewsPending.aborted || contentPending.aborted) {
    return { ok: false, aborted: true, message: '' };
  }
  if (!reviewsPending.ok || !contentPending.ok) {
    return {
      ok: false,
      message: reviewsPending.message || contentPending.message || MSG.generic,
    };
  }

  const reviewsOpen = reviewsPending.pagination?.totalItems || 0;
  const contentOpen = contentPending.pagination?.totalItems || 0;

  return {
    ok: true,
    data: {
      needsReview: reviewsOpen + contentOpen,
      reviewsOpen,
      contentOpen,
      reviewsKept: flagsKept.ok ? flagsKept.pagination?.totalItems || 0 : 0,
      reviewsRemoved: flagsRemoved.ok
        ? flagsRemoved.pagination?.totalItems || 0
        : 0,
      escalated: null,
    },
  };
}

/** Keep review visible — dismiss the flag, or approve a semi-verified review. */
export async function keepReviewItem(item, options = {}) {
  const { signal } = options;
  if (item.moderationType === 'flag') {
    const { response, payload, ...early } = await request(
      `/admin/reviews/flags/${item.sourceId}/resolve`,
      {
        method: 'PUT',
        signal,
        body: JSON.stringify({ status: 'rejected' }),
      }
    );
    if (early.ok === false) return early;
    if (!response.ok) {
      return {
        ok: false,
        message: payload?.message || friendlyError(response.status, MSG.action).message,
        unauthorized: response.status === 401,
      };
    }
    return { ok: true };
  }

  const { response, payload, ...early } = await request(
    `/admin/reviews/${item.sourceId}/status`,
    {
      method: 'PUT',
      signal,
      body: JSON.stringify({ status: 'approved' }),
    }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      message: payload?.message || friendlyError(response.status, MSG.action).message,
      unauthorized: response.status === 401,
    };
  }
  return { ok: true };
}

/** Hide / reject the review. */
export async function removeReviewItem(item, options = {}) {
  const { signal } = options;
  if (item.moderationType === 'flag') {
    const { response, payload, ...early } = await request(
      `/admin/reviews/flags/${item.sourceId}/resolve`,
      {
        method: 'PUT',
        signal,
        body: JSON.stringify({ status: 'approved' }),
      }
    );
    if (early.ok === false) return early;
    if (!response.ok) {
      return {
        ok: false,
        message: payload?.message || friendlyError(response.status, MSG.action).message,
        unauthorized: response.status === 401,
      };
    }
    return { ok: true };
  }

  const reviewId = item.reviewId || item.sourceId;
  const { response, payload, ...early } = await request(
    `/admin/reviews/${reviewId}/status`,
    {
      method: 'PUT',
      signal,
      body: JSON.stringify({ status: 'rejected' }),
    }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      message: payload?.message || friendlyError(response.status, MSG.action).message,
      unauthorized: response.status === 401,
    };
  }
  return { ok: true };
}

export async function resolveContentAction(
  reportId,
  action,
  adminNote,
  options = {}
) {
  const { signal } = options;
  const { response, payload, ...early } = await request(
    `/admin/content-reports/${reportId}/action`,
    {
      method: 'POST',
      signal,
      body: JSON.stringify({
        action,
        ...(adminNote ? { adminNote } : {}),
      }),
    }
  );
  if (early.ok === false) return early;
  if (!response.ok) {
    return {
      ok: false,
      message: payload?.message || friendlyError(response.status, MSG.action).message,
      unauthorized: response.status === 401,
    };
  }
  return { ok: true, data: payload?.data || null };
}
