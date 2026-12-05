'use client';
/* Phone Bookings — live /admin/bookings data. */
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAdminSession } from '../../lib/auth';
import {
  BOOKING_FILTERS,
  BOOKING_PERIODS,
  avatarStyle,
  cancelBooking,
  fetchBookingDetail,
  fetchBookingSummary,
  fetchBookings,
  formatBookingDate,
  formatBookingTime,
  formatDuration,
  formatMoney,
  formatNumber,
  formatTimelineWhen,
  initialsFromName,
  sendUserMessage,
  statusChipStyle,
} from '../../lib/bookings';

const ISSUE_CHIP = {
  display: 'inline-block',
  flexShrink: 0,
  padding: '3px 10px',
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  background: '#FBE1EC',
  color: '#7A2752',
};

function pillStyle(on) {
  return {
    flexShrink: 0,
    height: 44,
    padding: '0 16px',
    borderRadius: 999,
    font: 'inherit',
    fontSize: 13,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    border: on ? 'none' : '1px solid #D5DCE7',
    background: on ? '#141B2D' : '#FFFFFF',
    color: on ? '#FFFFFF' : '#141B2D',
    fontWeight: on ? 600 : 500,
  };
}

export default function PhoneBookings() {
  const router = useRouter();
  const session = getAdminSession();
  const adminIni = initialsFromName(session?.user?.name || session?.user?.email || 'A');

  const [period, setPeriod] = useState('this_month');
  const [filter, setFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    upcoming: 0,
    cancelled: 0,
    noShows: 0,
    issues: 0,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [messageTo, setMessageTo] = useState(null);
  const [messageText, setMessageText] = useState('');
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
    if (selectedId) return undefined;
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const [listRes, sumRes] = await Promise.all([
        fetchBookings(
          { page, limit: 25, period, filter, search },
          { signal: controller.signal }
        ),
        fetchBookingSummary(period, { signal: controller.signal }),
      ]);
      if (cancelled || listRes.aborted || sumRes.aborted) return;
      if (listRes.unauthorized || sumRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!listRes.ok) {
        setError(listRes.message || 'Unable to load bookings right now. Please try again.');
        setRows([]);
        setLoading(false);
        return;
      }
      setRows(listRes.bookings);
      setPagination(listRes.pagination);
      if (sumRes.ok) setSummary(sumRes.summary);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, period, filter, search, retryKey, selectedId, router]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    const controller = new AbortController();
    let cancelled = false;

    async function loadDetail() {
      setDetailLoading(true);
      const result = await fetchBookingDetail(selectedId, { signal: controller.signal });
      if (cancelled || result.aborted) return;
      if (result.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!result.ok) {
        setToast(result.message || 'Unable to load this booking.');
        setDetail(null);
        setDetailLoading(false);
        return;
      }
      setDetail(result.booking);
      setDetailLoading(false);
    }

    loadDetail();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedId, router]);

  const countLabel = useMemo(() => {
    const n = pagination.totalItems || rows.length;
    return `${n.toLocaleString('en-US')} ${n === 1 ? 'booking' : 'bookings'}`;
  }, [pagination.totalItems, rows.length]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  }

  async function runCancel() {
    if (!detail || busy) return;
    setBusy(true);
    const result = await cancelBooking(detail.id);
    setBusy(false);
    if (result.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!result.ok) {
      flash(result.message || 'Unable to cancel this booking.');
      setConfirm(null);
      return;
    }
    setDetail(result.booking);
    setConfirm(null);
    flash(`${result.booking.code} cancelled.`);
    setRetryKey((k) => k + 1);
  }

  function openMessage(user) {
    if (!user?.id) return;
    setMessageText('');
    setMessageTo({ id: user.id, name: user.name || 'User' });
  }

  async function runSendMessage() {
    if (!messageTo || busy) return;
    const text = messageText.trim();
    if (!text) {
      flash('Enter a message before sending.');
      return;
    }
    setBusy(true);
    const result = await sendUserMessage(messageTo.id, text);
    setBusy(false);
    if (result.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!result.ok) {
      flash(result.message || 'Unable to send this message.');
      return;
    }
    const name = messageTo.name;
    setMessageTo(null);
    setMessageText('');
    flash(`Message sent to ${name}.`);
  }

  const listView = !selectedId;
  const sel = detail;
  const canCancel = !!sel && sel.canCancel;

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: '#F4F6FB', fontFamily: "'Outfit', system-ui, sans-serif", color: '#141B2D' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 5, minHeight: 64, padding: 'env(safe-area-inset-top, 0px) 16px 0', boxSizing: 'border-box', background: '#FFFFFF', borderBottom: '1px solid #E3E8F0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Booqly</span>
        <span style={{ padding: '2px 7px', borderRadius: 6, background: '#FBE1EC', color: '#7A2752', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>ADMIN</span>
        <span style={{ flexGrow: 1 }} />
        <span aria-label="Admin account" style={{ width: 36, height: 36, borderRadius: '50%', background: '#3D6698', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>{adminIni}</span>
      </header>

      {listView ? (
        <main style={{ padding: '20px 16px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, flexGrow: 1, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 26 }}>Bookings</h1>
            <select
              aria-label="Period"
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setPage(1);
              }}
              style={{ height: 44, border: '1px solid #8A94A6', borderRadius: 12, padding: '0 12px', font: 'inherit', fontSize: 14, fontWeight: 500, background: '#FFFFFF', color: '#141B2D' }}
            >
              {BOOKING_PERIODS.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </div>

          <label style={{ height: 48, background: '#FFFFFF', border: '1px solid #8A94A6', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', color: '#4A5468' }}>
            <input
              type="search"
              aria-label="Search bookings"
              placeholder="Client, provider or booking ID"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ border: 'none', outline: 'none', flexGrow: 1, minWidth: 0, font: 'inherit', fontSize: 15, background: 'transparent', color: '#141B2D' }}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <section style={{ background: '#E4ECF7', borderRadius: 16, padding: '12px 14px' }}>
              <div style={{ fontSize: 13, color: '#2F5A8A' }}>Upcoming</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#1F3F66' }}>{loading ? '—' : formatNumber(summary.upcoming)}</div>
            </section>
            <section style={{ background: '#FBE1EC', borderRadius: 16, padding: '12px 14px' }}>
              <div style={{ fontSize: 13, color: '#5E2141' }}>With issues</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#4A1630' }}>{loading ? '—' : `${formatNumber(summary.issues)} open`}</div>
            </section>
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

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -16px', padding: '0 16px' }}>
            {BOOKING_FILTERS.map((f) => {
              const on = filter === f.id;
              const label = f.id === 'issue' ? `${f.label} · ${summary.issues}` : f.label;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setFilter(f.id);
                    setPage(1);
                  }}
                  style={pillStyle(on)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 13, color: '#4A5468' }}>{loading ? 'Loading…' : countLabel}</div>

          {loading ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#4A5468' }}>Loading bookings…</div>
          ) : rows.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', fontSize: 15, color: '#4A5468' }}>No bookings match your search or filter.</div>
          ) : (
            rows.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer', width: '100%' }}
              >
                <span style={{ display: 'flex', alignItems: 'flex-start', gap: 8, width: '100%' }}>
                  <span style={{ flexGrow: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{b.service}</span>
                    <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>
                      {b.code} · {formatBookingDate(b.dateTime)}, {formatBookingTime(b.dateTime)}
                    </span>
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>{formatMoney(b.paid)}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', fontSize: 13 }}>
                  <span style={avatarStyle(b.client.typeLabel, 28)}>{initialsFromName(b.client.name)}</span>
                  <span style={{ flexGrow: 1, minWidth: 0, color: '#3A4356' }}>
                    <span style={{ fontWeight: 600, color: '#141B2D' }}>{b.client.name}</span> with {b.provider.name}
                  </span>
                </span>
                <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span style={statusChipStyle(b.statusLabel)}>{b.statusLabel}</span>
                  {b.hasIssue ? <span style={ISSUE_CHIP}>⚠ {b.issue?.kind || 'Issue'}</span> : null}
                </span>
              </button>
            ))
          )}

          {!loading && pagination.totalPages > 1 ? (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, paddingTop: 8 }}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{ height: 44, padding: '0 16px', borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: page <= 1 ? '#8A94A6' : '#2F5A8A', cursor: page <= 1 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                style={{ height: 44, padding: '0 16px', borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontWeight: 600, color: page >= pagination.totalPages ? '#8A94A6' : '#2F5A8A', cursor: page >= pagination.totalPages ? 'not-allowed' : 'pointer' }}
              >
                Next
              </button>
            </div>
          ) : null}
        </main>
      ) : (
        <main style={{ padding: '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setDetail(null);
            }}
            style={{ alignSelf: 'flex-start', height: 44, padding: '0 12px 0 6px', border: 'none', borderRadius: 10, background: 'transparent', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#2F5A8A', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}
          >
            ← All bookings
          </button>

          {toast ? (
            <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 14, background: '#141B2D', color: '#FFFFFF', fontSize: 14 }}>
              <span style={{ flexGrow: 1 }}>{toast}</span>
              <button type="button" onClick={() => setToast('')} aria-label="Dismiss" style={{ border: 'none', background: 'transparent', color: '#FFFFFF', fontSize: 18, cursor: 'pointer' }}>×</button>
            </div>
          ) : null}

          {detailLoading || !sel ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#4A5468' }}>Loading booking…</div>
          ) : (
            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: '#4A5468', fontWeight: 600 }}>{sel.code}</div>
                  <h2 style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 700 }}>{sel.service}</h2>
                  <div style={{ marginTop: 2, fontSize: 14, color: '#4A5468' }}>
                    {formatBookingDate(sel.dateTime)} · {formatBookingTime(sel.dateTime)}
                  </div>
                </div>
                <span style={statusChipStyle(sel.statusLabel)}>{sel.statusLabel}</span>
              </div>

              {sel.hasIssue && sel.issue ? (
                <div style={{ background: '#FBE1EC', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: '#4A1630', flexGrow: 1 }}>{sel.issue.kind}</span>
                    <span style={{ ...ISSUE_CHIP, background: '#FFFFFF' }}>{sel.issue.state}</span>
                  </div>
                  <div style={{ fontSize: 14, lineHeight: 1.5, color: '#5E2141' }}>{sel.issue.text}</div>
                </div>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid #E3E8F0', borderRadius: 14 }}>
                  <span style={avatarStyle(sel.client.typeLabel, 36)}>{initialsFromName(sel.client.name)}</span>
                  <span style={{ flexGrow: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{sel.client.name}</span>
                    <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>Client · {sel.client.email || '—'}</span>
                  </span>
                  {sel.client.id ? (
                    <button type="button" onClick={() => openMessage(sel.client)} style={{ height: 44, padding: '0 12px', borderRadius: 10, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 13, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Message</button>
                  ) : null}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid #E3E8F0', borderRadius: 14 }}>
                  <span style={avatarStyle(sel.provider.typeLabel, 36)}>{initialsFromName(sel.provider.name)}</span>
                  <span style={{ flexGrow: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{sel.provider.name}</span>
                    <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{sel.provider.typeLabel}</span>
                  </span>
                  {sel.provider.id ? (
                    <button type="button" onClick={() => openMessage(sel.provider)} style={{ height: 44, padding: '0 12px', borderRadius: 10, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 13, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Message</button>
                  ) : null}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, color: '#4A5468' }}>Duration</div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{formatDuration(sel.durationMins)}</div>
                </div>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, color: '#4A5468' }}>Payment</div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{sel.paymentStatus || '—'}</div>
                </div>
              </div>

              <div style={{ background: '#F4F6FB', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 700 }}>Payment</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#4A5468' }}>Service price</span><span style={{ fontWeight: 600 }}>{formatMoney(sel.price)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#4A5468' }}>Deposit</span><span style={{ fontWeight: 600 }}>{sel.deposit ? formatMoney(sel.deposit) : 'None'}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#4A5468' }}>Total charged</span><span style={{ fontWeight: 700 }}>{formatMoney(sel.paid)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#4A5468' }}>Refunded</span><span style={{ fontWeight: 600, color: '#7A2752' }}>{sel.refunded ? `−${formatMoney(sel.refunded)}` : '—'}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#4A5468' }}>Method</span><span style={{ fontWeight: 600 }}>{sel.paymentMethodLabel}</span></div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 15, fontWeight: 700 }}>Timeline</div>
                {(sel.timeline || []).length === 0 ? (
                  <span style={{ fontSize: 14, color: '#636C7E' }}>No timeline events yet.</span>
                ) : (
                  sel.timeline.map((t, i) => (
                    <div key={`${t.when}-${i}`} style={{ display: 'flex', gap: 10 }}>
                      <span style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        marginTop: 4,
                        flexShrink: 0,
                        background: i === sel.timeline.length - 1 ? '#5F86B9' : '#C9D1DE',
                      }} />
                      <span>
                        <span style={{ display: 'block', fontSize: 14, fontWeight: 500 }}>{t.what}</span>
                        <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{formatTimelineWhen(t.when)}</span>
                      </span>
                    </div>
                  ))
                )}
              </div>

              {canCancel ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirm({ code: sel.code, client: sel.client.name, provider: sel.provider.name })}
                  style={{ width: '100%', height: 48, borderRadius: 14, border: '1.5px solid #A8457A', background: '#FFFFFF', font: 'inherit', fontSize: 14, fontWeight: 600, color: '#8E2F5F', cursor: 'pointer' }}
                >
                  Cancel booking
                </button>
              ) : null}
            </section>
          )}
        </main>
      )}

      {confirm ? (
        <>
          <div onClick={() => !busy && setConfirm(null)} style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(20, 27, 45, 0.5)' }} />
          <section role="alertdialog" aria-modal="true" style={{ position: 'absolute', zIndex: 21, left: 16, right: 16, top: 200, boxSizing: 'border-box', background: '#FFFFFF', borderRadius: 24, padding: '24px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)' }}>
            <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Cancel {confirm.code}?</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#4A5468' }}>
              {confirm.client} and {confirm.provider} will see this booking as cancelled. This can’t be undone from admin.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <button type="button" disabled={busy} onClick={() => setConfirm(null)} style={{ height: 48, borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Keep booking</button>
              <button type="button" disabled={busy} onClick={runCancel} style={{ height: 48, borderRadius: 12, border: 'none', background: '#A8457A', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}>
                {busy ? 'Cancelling…' : 'Cancel booking'}
              </button>
            </div>
          </section>
        </>
      ) : null}

      {messageTo ? (
        <>
          <div onClick={() => !busy && setMessageTo(null)} style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(20, 27, 45, 0.5)' }} />
          <section role="dialog" aria-modal="true" style={{ position: 'absolute', zIndex: 21, left: 16, right: 16, top: 160, boxSizing: 'border-box', background: '#FFFFFF', borderRadius: 24, padding: '24px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)' }}>
            <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Message {messageTo.name}</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#4A5468' }}>They’ll get this in their Booqly chat.</p>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#3A4356' }}>Message</span>
              <textarea
                rows={4}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message…"
                disabled={busy}
                style={{ border: '1px solid #8A94A6', borderRadius: 12, padding: '10px 12px', font: 'inherit', fontSize: 15, resize: 'vertical', outline: 'none', color: '#141B2D', background: '#FFFFFF' }}
              />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <button type="button" disabled={busy} onClick={() => setMessageTo(null)} style={{ height: 48, borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}>Cancel</button>
              <button type="button" disabled={busy || !messageText.trim()} onClick={runSendMessage} style={{ height: 48, borderRadius: 12, border: 'none', background: '#3D6698', font: 'inherit', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: busy || !messageText.trim() ? 'not-allowed' : 'pointer', opacity: busy || !messageText.trim() ? 0.7 : 1 }}>
                {busy ? 'Sending…' : 'Send'}
              </button>
            </div>
          </section>
        </>
      ) : null}

      <nav aria-label="Admin" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', minHeight: 78, padding: '8px 10px calc(14px + env(safe-area-inset-bottom, 0px))', boxSizing: 'border-box', background: '#FFFFFF', borderTop: '1px solid #E3E8F0', display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
        <TabLink href="/" label="Overview" icon="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        <TabLink href="/users" label="Users" icon="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
        <TabLink href="/bookings" label="Bookings" icon="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4" current />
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
