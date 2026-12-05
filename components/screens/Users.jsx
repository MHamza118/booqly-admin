'use client';
/* Users admin — live /admin/users data. */
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import {
  deleteUser,
  fetchUserBookings,
  fetchUserDetail,
  fetchUsers,
  updateUser,
  usersToCsv,
} from '../../lib/users';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'client', label: 'Clients' },
  { id: 'solo', label: 'Solo pros' },
  { id: 'suite', label: 'Suite owners' },
  { id: 'suspended', label: 'Suspended' },
];

const chip = (bg, fg, extra = {}) => ({
  display: 'inline-block',
  flexShrink: 0,
  padding: '3px 10px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  background: bg,
  color: fg,
  ...extra,
});

const STATUS_STYLE = {
  Active: chip('#E4ECF7', '#1F3F66'),
  Pending: chip('#FFFFFF', '#2F5A8A', { boxShadow: 'inset 0 0 0 1px #8A94A6' }),
  Rejected: chip('#EEF1F6', '#3A4356'),
  Suspended: chip('#A8457A', '#FFFFFF'),
  Trial: chip('#FFFFFF', '#2F5A8A', { boxShadow: 'inset 0 0 0 1px #8A94A6' }),
  Canceled: chip('#EEF1F6', '#3A4356'),
};

const BADGE_STYLE = {
  pub: chip('#E4ECF7', '#1F3F66'),
  priv: chip('#EEF1F6', '#3A4356'),
  pending: chip('#FBE1EC', '#7A2752'),
};

function pillStyle(on) {
  return {
    height: 40,
    padding: '0 16px',
    borderRadius: 999,
    font: 'inherit',
    fontSize: 14,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    border: on ? 'none' : '1px solid #D5DCE7',
    background: on ? '#141B2D' : '#FFFFFF',
    color: on ? '#FFFFFF' : '#141B2D',
    fontWeight: on ? 600 : 500,
  };
}

export default function Users() {
  const router = useRouter();
  const [tab, setTab] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingTotal, setBookingTotal] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const result = await fetchUsers(
        { page, limit, tab, search },
        { signal: controller.signal }
      );
      if (cancelled || result.aborted) return;
      if (result.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!result.ok) {
        setError(result.message || 'Unable to load users right now. Please try again.');
        setRows([]);
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalItems: 0,
          itemsPerPage: limit,
        });
        setLoading(false);
        return;
      }
      setError('');
      setRows(result.users);
      setPagination(result.pagination);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, limit, tab, search, retryKey, router]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      setSubscription(null);
      setBookings([]);
      setBookingTotal(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    async function loadDetail() {
      setDetailLoading(true);
      const [userRes, bookingRes] = await Promise.all([
        fetchUserDetail(selectedId, { signal: controller.signal }),
        fetchUserBookings(selectedId, { signal: controller.signal }),
      ]);
      if (cancelled) return;
      if (userRes.unauthorized || bookingRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!userRes.ok) {
        setToast(userRes.message || 'Unable to load this user.');
        setDetail(null);
        setDetailLoading(false);
        return;
      }
      setDetail(userRes.user);
      setSubscription(userRes.subscription);
      if (bookingRes.ok) {
        setBookings(bookingRes.bookings);
        setBookingTotal(bookingRes.totalItems);
      } else {
        setBookings([]);
        setBookingTotal(null);
      }
      setDetailLoading(false);
    }

    loadDetail();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedId, router]);

  const pageLabel = useMemo(() => {
    if (!pagination.totalItems) return '0 results';
    const start = (pagination.currentPage - 1) * pagination.itemsPerPage + 1;
    const end = Math.min(
      pagination.currentPage * pagination.itemsPerPage,
      pagination.totalItems
    );
    return `${start}–${end} of ${pagination.totalItems.toLocaleString('en-US')}`;
  }, [pagination]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  }

  function exportCsv() {
    if (!rows.length) {
      flash('No users to export on this page.');
      return;
    }
    const csv = usersToCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booqly-users-page-${pagination.currentPage}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Exported ${rows.length} users as CSV.`);
  }

  async function runSuspend(nextSuspended) {
    if (!detail || busy) return;
    setBusy(true);
    const result = await updateUser(detail.id, { isSuspended: nextSuspended });
    setBusy(false);
    if (result.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!result.ok) {
      flash(result.message || 'Unable to update this user.');
      return;
    }
    setDetail(result.user);
    setRows((prev) => prev.map((u) => (u.id === result.user.id ? { ...u, ...result.user } : u)));
    if (tab === 'suspended' && !nextSuspended) {
      setRows((prev) => prev.filter((u) => u.id !== result.user.id));
      setSelectedId(null);
    }
    flash(nextSuspended ? `${result.user.name} was suspended.` : `${result.user.name} can log in again.`);
    setConfirm(null);
  }

  async function runDelete() {
    if (!detail || busy) return;
    setBusy(true);
    const result = await deleteUser(detail.id);
    setBusy(false);
    if (result.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!result.ok) {
      flash(result.message || 'Unable to delete this user.');
      return;
    }
    const name = detail.name;
    setRows((prev) => prev.filter((u) => u.id !== detail.id));
    setSelectedId(null);
    setConfirm(null);
    flash(`${name} was deleted.`);
    setRetryKey((k) => k + 1);
  }

  const sel = detail;

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexWrap: 'wrap', background: '#F4F6FB', fontFamily: "'Outfit', system-ui, sans-serif", color: '#141B2D' }}>
      <div className="adm-side" style={{ flex: '0 0 240px', background: '#FFFFFF', borderRight: '1px solid #E3E8F0' }}>
        <AdminSidebar active="users" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '32px 36px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1280 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
          <h1 style={{ flexGrow: 1, margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 30 }}>Users</h1>
          <button type="button" onClick={exportCsv} style={{ height: 44, padding: '0 16px', borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 14, fontWeight: 600, color: '#2F5A8A', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            Export CSV
          </button>
          <label style={{ height: 44, width: 300, maxWidth: '100%', background: '#FFFFFF', border: '1px solid #8A94A6', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', color: '#4A5468', boxSizing: 'border-box' }}>
            <input
              type="search"
              aria-label="Search users"
              placeholder="Search name or email"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ border: 'none', outline: 'none', flexGrow: 1, minWidth: 0, font: 'inherit', fontSize: 14, background: 'transparent', color: '#141B2D' }}
            />
          </label>
        </div>

        {toast ? (
          <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 14, background: '#141B2D', color: '#FFFFFF', fontSize: 14 }}>
            <span style={{ flexGrow: 1 }}>{toast}</span>
            <button type="button" onClick={() => setToast('')} aria-label="Dismiss" style={{ border: 'none', background: 'transparent', color: '#FFFFFF', fontSize: 18, cursor: 'pointer' }}>×</button>
          </div>
        ) : null}

        {error ? (
          <div style={{ borderRadius: 12, background: '#FBE1EC', color: '#7A2752', padding: '12px 14px', fontWeight: 600, fontSize: 14 }}>
            {error}
            <button type="button" onClick={() => setRetryKey((k) => k + 1)} style={{ marginLeft: 12, border: 'none', background: 'transparent', color: '#1F3F66', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Retry
            </button>
          </div>
        ) : null}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setPage(1);
                setSelectedId(null);
              }}
              style={pillStyle(tab === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
          <section style={{ flex: '999 1 560px', minWidth: 0, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, overflowX: 'auto', opacity: loading ? 0.7 : 1 }}>
            <table style={{ width: '100%', minWidth: 700, borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#4A5468', fontSize: 12 }}>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>USER</th>
                  <th style={{ padding: '14px 12px', fontWeight: 600 }}>TYPE</th>
                  <th style={{ padding: '14px 12px', fontWeight: 600 }}>ACCOUNT</th>
                  <th style={{ padding: '14px 12px', fontWeight: 600 }}>JOINED</th>
                  <th style={{ padding: '14px 20px 14px 12px', fontWeight: 600 }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setSelectedId(u.id)}
                    style={{ background: selectedId === u.id ? '#F3F7FC' : 'transparent', cursor: 'pointer' }}
                  >
                    <td style={{ padding: '12px 20px', borderTop: '1px solid #EDF0F5' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 36, height: 36, borderRadius: '50%', background: u.color, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, flexShrink: 0, opacity: u.isSuspended ? 0.5 : 1 }}>{u.ini}</span>
                        <span>
                          <span style={{ display: 'block', fontWeight: 600 }}>{u.name}</span>
                          <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{u.email}</span>
                        </span>
                      </span>
                    </td>
                    <td style={{ padding: 12, borderTop: '1px solid #EDF0F5', color: '#3A4356' }}>{u.typeLabel}</td>
                    <td style={{ padding: 12, borderTop: '1px solid #EDF0F5', color: '#3A4356' }}>{u.accountStatus || '—'}</td>
                    <td style={{ padding: 12, borderTop: '1px solid #EDF0F5', color: '#3A4356' }}>{u.joined}</td>
                    <td style={{ padding: '12px 20px 12px 12px', borderTop: '1px solid #EDF0F5' }}>
                      <span style={STATUS_STYLE[u.statusLabel] || STATUS_STYLE.Active}>{u.statusLabel}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && !rows.length ? (
              <div style={{ padding: '32px 20px', textAlign: 'center', color: '#4A5468' }}>Loading users…</div>
            ) : null}
            {!loading && !rows.length ? (
              <div style={{ padding: '32px 20px', textAlign: 'center', fontSize: 15, color: '#4A5468' }}>
                {search ? `No users match “${search}”.` : 'No users in this filter.'}
              </div>
            ) : null}

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: '12px 20px', borderTop: '1px solid #EDF0F5', fontSize: 14, color: '#3A4356' }}>
              <span style={{ flexGrow: 1 }}>Showing <strong>{pageLabel}</strong></span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                Rows per page
                <select
                  aria-label="Rows per page"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  style={{ height: 36, border: '1px solid #8A94A6', borderRadius: 10, padding: '0 8px', font: 'inherit', fontSize: 14, background: '#FFFFFF' }}
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </label>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid #D5DCE7', background: page <= 1 ? '#F4F6FB' : '#FFFFFF', color: page <= 1 ? '#8A94A6' : '#2F5A8A', font: 'inherit', fontSize: 16, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}
              >
                ‹
              </button>
              <button
                type="button"
                disabled={page >= (pagination.totalPages || 1)}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next page"
                style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid #3D6698', background: '#FFFFFF', color: '#2F5A8A', font: 'inherit', fontSize: 16, cursor: page >= (pagination.totalPages || 1) ? 'not-allowed' : 'pointer', opacity: page >= (pagination.totalPages || 1) ? 0.5 : 1 }}
              >
                ›
              </button>
            </div>
          </section>

          {sel ? (
            <aside aria-label="Selected user" style={{ flex: '1 1 360px', minWidth: 0, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {detailLoading ? (
                <div style={{ color: '#4A5468', fontSize: 14 }}>Loading details…</div>
              ) : null}

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 52, height: 52, borderRadius: '50%', background: sel.color, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 600, flexShrink: 0 }}>{sel.ini}</span>
                <span style={{ flexGrow: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 18, fontWeight: 700 }}>{sel.name}</span>
                  <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{sel.typeLabel} · {sel.email}</span>
                </span>
                <span style={STATUS_STYLE[sel.statusLabel] || STATUS_STYLE.Active}>{sel.statusLabel}</span>
              </div>

              {sel.isSuspended ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 14, background: '#FBE1EC' }}>
                  <span style={{ flexGrow: 1, fontSize: 14, color: '#4A1630' }}>This account is suspended. They can’t log in, book or chat.</span>
                  <button type="button" disabled={busy} onClick={() => runSuspend(false)} style={{ height: 34, padding: '0 12px', borderRadius: 10, border: '1px solid #A8457A', background: '#FFFFFF', font: 'inherit', fontSize: 13, fontWeight: 600, color: '#8E2F5F', cursor: 'pointer' }}>
                    Unsuspend
                  </button>
                </div>
              ) : null}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {sel.badges.map((b, i) => (
                  <span key={`${b.label}-${i}`} style={BADGE_STYLE[b.kind] || BADGE_STYLE.pub}>{b.label}</span>
                ))}
                <Link href="/verification" style={{ fontSize: 12, fontWeight: 600, alignSelf: 'center', marginLeft: 4 }}>Verification</Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 12, color: '#4A5468' }}>{sel.bookingsLabel}</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>
                    {bookingTotal == null ? '—' : bookingTotal.toLocaleString('en-US')}
                  </div>
                </div>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 12, color: '#4A5468' }}>Member since</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{sel.joined}</div>
                </div>
              </div>

              {sel.phone ? (
                <div style={{ fontSize: 14, color: '#3A4356' }}>Phone · <strong>{sel.phone}</strong></div>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Subscription</h2>
                <div style={{ background: '#F4F6FB', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>{subscription?.plan || 'No active plan'}</span>
                    <span style={{ fontWeight: 600 }}>{subscription?.status || '—'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#4A5468' }}>Started</span>
                    <span style={{ fontWeight: 600 }}>{subscription?.started || '—'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#4A5468' }}>{subscription?.endsLabel || 'Renews'}</span>
                    <span style={{ fontWeight: 600 }}>{subscription?.endsDate || '—'}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700 }}>Recent bookings</h2>
                {bookings.length === 0 ? (
                  <div style={{ padding: '9px 0', borderTop: '1px solid #EDF0F5', fontSize: 14, color: '#4A5468' }}>No bookings yet.</div>
                ) : (
                  bookings.slice(0, 8).map((h) => (
                    <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderTop: '1px solid #EDF0F5', fontSize: 14 }}>
                      <span style={{ width: 72, color: '#4A5468' }}>{h.date}</span>
                      <span style={{ flexGrow: 1 }}>{h.what}</span>
                      <span style={{ fontWeight: 700 }}>{h.amount}</span>
                    </div>
                  ))
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {!sel.isSuspended ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirm({ type: 'suspend', name: sel.name })}
                    style={{ flex: '1 1 0', height: 48, borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 14, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}
                  >
                    Suspend
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirm({ type: 'delete', name: sel.name })}
                  style={{ flex: '1 1 0', height: 48, borderRadius: 12, border: '1.5px solid #A8457A', background: '#FFFFFF', font: 'inherit', fontSize: 14, fontWeight: 600, color: '#8E2F5F', cursor: 'pointer' }}
                >
                  Delete user
                </button>
              </div>
            </aside>
          ) : null}
        </div>
      </main>

      {confirm ? (
        <>
          <div onClick={() => !busy && setConfirm(null)} style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(20, 27, 45, 0.5)' }} />
          <section role="dialog" aria-modal="true" style={{ position: 'absolute', zIndex: 11, left: '50%', top: 260, transform: 'translateX(-50%)', width: 420, maxWidth: 'calc(100% - 32px)', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: 24, padding: '24px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center', boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)' }}>
            <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>
              {confirm.type === 'delete' ? `Delete ${confirm.name}?` : `Suspend ${confirm.name}?`}
            </h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#4A5468' }}>
              {confirm.type === 'delete'
                ? 'This permanently deletes the user from the database. This cannot be undone.'
                : 'They won’t be able to log in until you unsuspend them.'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <button type="button" disabled={busy} onClick={() => setConfirm(null)} style={{ height: 48, borderRadius: 14, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Cancel</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => (confirm.type === 'delete' ? runDelete() : runSuspend(true))}
                style={{ height: 48, borderRadius: 14, border: 'none', background: '#A8457A', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
              >
                {busy ? 'Working…' : confirm.type === 'delete' ? 'Delete user' : 'Suspend'}
              </button>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
