'use client';
/* Phone Users — live /admin/users data. */
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  deleteUser,
  fetchUserBookings,
  fetchUserDetail,
  fetchUsers,
  updateUser,
} from '../../lib/users';
import { getAdminSession } from '../../lib/auth';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'client', label: 'Clients' },
  { id: 'solo', label: 'Solo' },
  { id: 'suite', label: 'Suite' },
  { id: 'suspended', label: 'Suspended' },
];

const chip = (bg, fg, extra = {}) => ({
  display: 'inline-block',
  flexShrink: 0,
  padding: '3px 10px',
  borderRadius: 999,
  fontSize: 13,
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
};

const BADGE_STYLE = {
  pub: chip('#E4ECF7', '#1F3F66'),
  priv: chip('#EEF1F6', '#3A4356'),
  pending: chip('#FBE1EC', '#7A2752'),
};

export default function PhoneUsers() {
  const router = useRouter();
  const [tab, setTab] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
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
  const [initial, setInitial] = useState('A');

  useEffect(() => {
    const session = getAdminSession();
    const name = session?.user?.name || 'Admin';
    setInitial(name.trim().charAt(0).toUpperCase() || 'A');
  }, []);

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
        { page, limit: 25, tab, search },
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
          itemsPerPage: 25,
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
  }, [page, tab, search, retryKey, router]);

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
    return `${pagination.totalItems.toLocaleString('en-US')} users`;
  }, [pagination]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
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
    <div style={{ position: 'relative', width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: '#F4F6FB', fontFamily: "'Outfit', system-ui, sans-serif", color: '#141B2D' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 5, minHeight: 64, padding: 'env(safe-area-inset-top, 0px) 16px 0', boxSizing: 'border-box', background: '#FFFFFF', borderBottom: '1px solid #E3E8F0', display: 'flex', alignItems: 'center', gap: 8 }}>
        {selectedId ? (
          <button type="button" onClick={() => setSelectedId(null)} style={{ border: 'none', background: 'transparent', font: 'inherit', fontWeight: 700, color: '#2F5A8A', cursor: 'pointer' }}>
            ← Back
          </button>
        ) : (
          <>
            <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Booqly</span>
            <span style={{ padding: '2px 7px', borderRadius: 6, background: '#FBE1EC', color: '#7A2752', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>ADMIN</span>
          </>
        )}
        <span style={{ flexGrow: 1 }} />
        <span style={{ width: 36, height: 36, borderRadius: '50%', background: '#3D6698', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>{initial}</span>
      </header>

      {!selectedId ? (
        <main style={{ padding: '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: 14, flexGrow: 1 }}>
          <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 26 }}>Users</h1>

          {toast ? (
            <div role="status" style={{ padding: '10px 12px', borderRadius: 12, background: '#141B2D', color: '#FFFFFF', fontSize: 14 }}>{toast}</div>
          ) : null}

          {error ? (
            <div style={{ borderRadius: 12, background: '#FBE1EC', color: '#7A2752', padding: '12px 14px', fontWeight: 600, fontSize: 14 }}>
              {error}
              <button type="button" onClick={() => setRetryKey((k) => k + 1)} style={{ marginLeft: 10, border: 'none', background: 'transparent', color: '#1F3F66', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Retry</button>
            </div>
          ) : null}

          <input
            type="search"
            aria-label="Search users"
            placeholder="Search name or email"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ height: 44, border: '1px solid #8A94A6', borderRadius: 12, padding: '0 14px', font: 'inherit', fontSize: 14, background: '#FFFFFF' }}
          />

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
            {TABS.map((t) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setPage(1);
                  }}
                  style={{
                    flexShrink: 0,
                    height: 44,
                    padding: '0 16px',
                    borderRadius: 999,
                    font: 'inherit',
                    fontSize: 13,
                    cursor: 'pointer',
                    border: on ? 'none' : '1px solid #D5DCE7',
                    background: on ? '#141B2D' : '#FFFFFF',
                    color: on ? '#FFFFFF' : '#141B2D',
                    fontWeight: on ? 600 : 500,
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 13, color: '#4A5468' }}>{pageLabel}</div>

          <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, overflow: 'hidden', opacity: loading ? 0.7 : 1 }}>
            {loading && !rows.length ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#4A5468' }}>Loading users…</div>
            ) : null}
            {!loading && !rows.length ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#4A5468' }}>
                {search ? `No users match “${search}”.` : 'No users in this filter.'}
              </div>
            ) : null}
            {rows.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedId(u.id)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', border: 'none', borderTop: '1px solid #EDF0F5', background: '#FFFFFF', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }}
              >
                <span style={{ width: 40, height: 40, borderRadius: '50%', background: u.color, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, opacity: u.isSuspended ? 0.5 : 1 }}>{u.ini}</span>
                <span style={{ flexGrow: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>{u.name}</span>
                  <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{u.typeLabel} · {u.email}</span>
                </span>
                <span style={STATUS_STYLE[u.statusLabel] || STATUS_STYLE.Active}>{u.statusLabel}</span>
              </button>
            ))}
          </section>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} style={{ flex: 1, height: 44, borderRadius: 12, border: '1px solid #D5DCE7', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: '#2F5A8A', cursor: page <= 1 ? 'not-allowed' : 'pointer', opacity: page <= 1 ? 0.5 : 1 }}>Previous</button>
            <button type="button" disabled={page >= (pagination.totalPages || 1)} onClick={() => setPage((p) => p + 1)} style={{ flex: 1, height: 44, borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: '#2F5A8A', cursor: page >= (pagination.totalPages || 1) ? 'not-allowed' : 'pointer', opacity: page >= (pagination.totalPages || 1) ? 0.5 : 1 }}>Next</button>
          </div>
        </main>
      ) : (
        <main style={{ padding: '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: 14, flexGrow: 1 }}>
          {toast ? (
            <div role="status" style={{ padding: '10px 12px', borderRadius: 12, background: '#141B2D', color: '#FFFFFF', fontSize: 14 }}>{toast}</div>
          ) : null}

          {detailLoading || !sel ? (
            <div style={{ color: '#4A5468' }}>Loading details…</div>
          ) : (
            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 52, height: 52, borderRadius: '50%', background: sel.color, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 600 }}>{sel.ini}</span>
                <span style={{ flexGrow: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 18, fontWeight: 700 }}>{sel.name}</span>
                  <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{sel.typeLabel} · {sel.email}</span>
                </span>
                <span style={STATUS_STYLE[sel.statusLabel] || STATUS_STYLE.Active}>{sel.statusLabel}</span>
              </div>

              {sel.isSuspended ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 14, background: '#FBE1EC' }}>
                  <span style={{ fontSize: 14, color: '#4A1630' }}>This account is suspended.</span>
                  <button type="button" disabled={busy} onClick={() => runSuspend(false)} style={{ height: 40, borderRadius: 10, border: '1px solid #A8457A', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: '#8E2F5F', cursor: 'pointer' }}>Unsuspend</button>
                </div>
              ) : null}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {sel.badges.map((b, i) => (
                  <span key={`${b.label}-${i}`} style={BADGE_STYLE[b.kind] || BADGE_STYLE.pub}>{b.label}</span>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 12, color: '#4A5468' }}>{sel.bookingsLabel}</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{bookingTotal == null ? '—' : bookingTotal.toLocaleString('en-US')}</div>
                </div>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 12, color: '#4A5468' }}>Member since</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{sel.joined}</div>
                </div>
              </div>

              <div>
                <h2 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700 }}>Subscription</h2>
                <div style={{ background: '#F4F6FB', borderRadius: 14, padding: 14, fontSize: 14 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{subscription?.plan || 'No active plan'}</div>
                  <div style={{ color: '#4A5468', marginTop: 6 }}>{subscription?.status || '—'} · Started {subscription?.started || '—'}</div>
                </div>
              </div>

              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700 }}>Recent bookings</h2>
                {bookings.length === 0 ? (
                  <div style={{ padding: '10px 0', borderTop: '1px solid #EDF0F5', color: '#4A5468', fontSize: 14 }}>No bookings yet.</div>
                ) : (
                  bookings.slice(0, 8).map((h) => (
                    <div key={h.id} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: '1px solid #EDF0F5', fontSize: 14 }}>
                      <span style={{ width: 72, color: '#4A5468' }}>{h.date}</span>
                      <span style={{ flexGrow: 1 }}>{h.what}</span>
                      <span style={{ fontWeight: 700 }}>{h.amount}</span>
                    </div>
                  ))
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {!sel.isSuspended ? (
                  <button type="button" disabled={busy} onClick={() => setConfirm({ type: 'suspend', name: sel.name })} style={{ flex: 1, height: 48, borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Suspend</button>
                ) : null}
                <button type="button" disabled={busy} onClick={() => setConfirm({ type: 'delete', name: sel.name })} style={{ flex: 1, height: 48, borderRadius: 12, border: '1.5px solid #A8457A', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: '#8E2F5F', cursor: 'pointer' }}>Delete</button>
              </div>
            </section>
          )}
        </main>
      )}

      {confirm ? (
        <>
          <div onClick={() => !busy && setConfirm(null)} style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(20, 27, 45, 0.5)' }} />
          <section role="dialog" aria-modal="true" style={{ position: 'absolute', zIndex: 11, left: 16, right: 16, top: 220, boxSizing: 'border-box', background: '#FFFFFF', borderRadius: 24, padding: '24px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center', boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)' }}>
            <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>
              {confirm.type === 'delete' ? `Delete ${confirm.name}?` : `Suspend ${confirm.name}?`}
            </h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#4A5468' }}>
              {confirm.type === 'delete'
                ? 'This permanently deletes the user from the database. This cannot be undone.'
                : 'They won’t be able to log in until you unsuspend them.'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button type="button" disabled={busy} onClick={() => setConfirm(null)} style={{ height: 48, borderRadius: 14, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Cancel</button>
              <button type="button" disabled={busy} onClick={() => (confirm.type === 'delete' ? runDelete() : runSuspend(true))} style={{ height: 48, borderRadius: 14, border: 'none', background: '#A8457A', font: 'inherit', fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}>
                {busy ? 'Working…' : confirm.type === 'delete' ? 'Delete' : 'Suspend'}
              </button>
            </div>
          </section>
        </>
      ) : null}

      <nav aria-label="Admin" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', minHeight: 78, padding: '8px 10px calc(14px + env(safe-area-inset-bottom, 0px))', boxSizing: 'border-box', background: '#FFFFFF', borderTop: '1px solid #E3E8F0', display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
        <TabLink href="/" label="Overview" icon="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        <TabLink href="/users" label="Users" icon="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" current />
        <TabLink href="/bookings" label="Bookings" icon="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4" />
        <TabLink href="/support" label="Support" icon="M4 5h16v11H9l-5 4z" />
        <TabLink href="/more" label="More" icon="M4 6h16M4 12h16M4 18h16" />
      </nav>
    </div>
  );
}

function TabLink({ href, label, icon, current }) {
  const color = current ? '#2F5A8A' : '#636C7E';
  return (
    <Link href={href} aria-current={current ? 'page' : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textDecoration: 'none', color, fontSize: 13, fontWeight: current ? 700 : 500 }}>
      <span style={{ width: 48, height: 30, borderRadius: 15, background: current ? '#E4ECF7' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
      </span>
      {label}
    </Link>
  );
}
