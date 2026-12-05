'use client';
/* Bookings admin — live /admin/bookings data. */
import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import {
  BOOKING_FILTERS,
  BOOKING_PERIODS,
  avatarStyle,
  bookingsToCsv,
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
  fontSize: 12,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  background: '#FBE1EC',
  color: '#7A2752',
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

export default function Bookings() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [filter, setFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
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
  const [periodLabel, setPeriodLabel] = useState('This month');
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
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const [listRes, sumRes] = await Promise.all([
        fetchBookings(
          { page, limit, period, filter, search },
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
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalItems: 0,
          itemsPerPage: limit,
        });
        setLoading(false);
        return;
      }
      setRows(listRes.bookings);
      setPagination(listRes.pagination);
      if (listRes.period?.label) setPeriodLabel(listRes.period.label);
      if (sumRes.ok) {
        setSummary(sumRes.summary);
        if (sumRes.summary?.period?.label) setPeriodLabel(sumRes.summary.period.label);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, limit, period, filter, search, retryKey, router]);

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

  const sortedRows = useMemo(() => {
    const list = [...rows];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'paid') cmp = (a.paid || 0) - (b.paid || 0);
      else cmp = new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [rows, sortKey, sortDir]);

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

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  function exportCsv() {
    if (!rows.length) {
      flash('No bookings to export on this page.');
      return;
    }
    const csv = bookingsToCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booqly-bookings-page-${pagination.currentPage}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Exported ${rows.length} bookings as CSV.`);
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
    setRows((prev) =>
      prev.map((b) => (b.id === result.booking.id ? { ...b, ...result.booking } : b))
    );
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

  const sel = detail;
  const canCancel = !!sel && sel.canCancel;

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexWrap: 'wrap', background: '#F4F6FB', fontFamily: "'Outfit', system-ui, sans-serif", color: '#141B2D' }}>
      <div className="adm-side" style={{ flex: '0 0 240px', background: '#FFFFFF', borderRight: '1px solid #E3E8F0' }}>
        <AdminSidebar active="bookings" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '32px 36px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1280 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
          <div style={{ flexGrow: 1 }}>
            <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 30 }}>Bookings</h1>
            <p style={{ margin: '4px 0 0', fontSize: 15, color: '#4A5468' }}>Every booking made in Booqly · {periodLabel}</p>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#3A4356' }}>
            <span>Period</span>
            <select
              aria-label="Period"
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setPage(1);
                setSelectedId(null);
              }}
              style={{ height: 44, border: '1px solid #8A94A6', borderRadius: 12, padding: '0 12px', font: 'inherit', fontSize: 14, fontWeight: 500, background: '#FFFFFF', color: '#141B2D' }}
            >
              {BOOKING_PERIODS.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </label>
          <button type="button" onClick={exportCsv} style={{ height: 44, padding: '0 16px', borderRadius: 12, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 14, fontWeight: 600, color: '#2F5A8A', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            Export CSV
          </button>
          <label style={{ height: 44, width: 320, maxWidth: '100%', background: '#FFFFFF', border: '1px solid #8A94A6', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', color: '#4A5468', boxSizing: 'border-box' }}>
            <input
              type="search"
              aria-label="Search bookings"
              placeholder="Client, provider or booking ID"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ border: 'none', outline: 'none', flexGrow: 1, minWidth: 0, font: 'inherit', fontSize: 14, background: 'transparent', color: '#141B2D' }}
            />
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16 }}>
          <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: '18px 20px' }}>
            <div style={{ fontSize: 14, color: '#4A5468' }}>Bookings</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{loading ? '—' : formatNumber(summary.total)}</div>
          </section>
          <section style={{ background: '#E4ECF7', borderRadius: 16, padding: '18px 20px' }}>
            <div style={{ fontSize: 14, color: '#2F5A8A' }}>Upcoming</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4, color: '#1F3F66' }}>{loading ? '—' : formatNumber(summary.upcoming)}</div>
          </section>
          <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: '18px 20px' }}>
            <div style={{ fontSize: 14, color: '#4A5468' }}>Cancelled · No-shows</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>
              {loading ? '—' : `${formatNumber(summary.cancelled)} · ${formatNumber(summary.noShows)}`}
            </div>
          </section>
          <section style={{ background: '#FBE1EC', borderRadius: 16, padding: '18px 20px' }}>
            <div style={{ fontSize: 14, color: '#5E2141' }}>Bookings with issues</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4, color: '#4A1630' }}>
              {loading ? '—' : `${formatNumber(summary.issues)} open`}
            </div>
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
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
                  setSelectedId(null);
                }}
                style={pillStyle(on)}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
          <section style={{ flex: '999 1 560px', minWidth: 0, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: 720, borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#4A5468', fontSize: 12 }}>
                  <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'left' }}>
                    <button type="button" onClick={() => toggleSort('date')} style={{ border: 'none', background: 'transparent', padding: '4px 0', font: 'inherit', fontSize: 12, fontWeight: 700, color: '#3A4356', cursor: 'pointer', display: 'inline-flex', gap: 4, alignItems: 'center', whiteSpace: 'nowrap' }}>
                      BOOKING · DATE <span aria-hidden="true">{sortKey === 'date' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>
                    </button>
                  </th>
                  <th style={{ padding: '14px 12px', fontWeight: 600 }}>CLIENT</th>
                  <th style={{ padding: '14px 12px', fontWeight: 600 }}>PROVIDER</th>
                  <th style={{ padding: '14px 12px', fontWeight: 600, textAlign: 'right' }}>
                    <button type="button" onClick={() => toggleSort('paid')} style={{ border: 'none', background: 'transparent', padding: '4px 0', font: 'inherit', fontSize: 12, fontWeight: 700, color: '#3A4356', cursor: 'pointer', display: 'inline-flex', gap: 4, alignItems: 'center', whiteSpace: 'nowrap' }}>
                      PAID <span aria-hidden="true">{sortKey === 'paid' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>
                    </button>
                  </th>
                  <th style={{ padding: '14px 20px 14px 12px', fontWeight: 600 }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '32px 20px', textAlign: 'center', color: '#4A5468' }}>Loading bookings…</td>
                  </tr>
                ) : sortedRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '32px 20px', textAlign: 'center', color: '#4A5468' }}>No bookings match your search or filter.</td>
                  </tr>
                ) : (
                  sortedRows.map((b) => {
                    const selected = selectedId === b.id;
                    return (
                      <tr
                        key={b.id}
                        onClick={() => setSelectedId(b.id)}
                        style={{ cursor: 'pointer', background: selected ? '#F3F7FC' : 'transparent' }}
                      >
                        <td style={{ padding: '12px 20px', borderTop: '1px solid #EDF0F5' }}>
                          <span style={{ display: 'block', fontWeight: 600 }}>{b.service}</span>
                          <span style={{ display: 'block', fontSize: 12, color: '#4A5468' }}>
                            {b.code} · {formatBookingDate(b.dateTime)}, {formatBookingTime(b.dateTime)}
                          </span>
                        </td>
                        <td style={{ padding: 12, borderTop: '1px solid #EDF0F5' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={avatarStyle(b.client.typeLabel, 28)}>{initialsFromName(b.client.name)}</span>
                            <span style={{ fontWeight: 500 }}>{b.client.name}</span>
                          </span>
                        </td>
                        <td style={{ padding: 12, borderTop: '1px solid #EDF0F5' }}>
                          <span style={{ display: 'block', fontWeight: 500 }}>{b.provider.name}</span>
                          <span style={{ display: 'block', fontSize: 12, color: '#4A5468' }}>{b.provider.typeLabel}</span>
                        </td>
                        <td style={{ padding: 12, borderTop: '1px solid #EDF0F5', textAlign: 'right', fontWeight: 700 }}>
                          {formatMoney(b.paid)}
                        </td>
                        <td style={{ padding: '12px 20px 12px 12px', borderTop: '1px solid #EDF0F5' }}>
                          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <span style={statusChipStyle(b.statusLabel)}>{b.statusLabel}</span>
                            {b.hasIssue ? <span style={ISSUE_CHIP}>⚠ Issue</span> : null}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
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
                disabled={pagination.currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  border: '1px solid #D5DCE7',
                  background: pagination.currentPage <= 1 ? '#F4F6FB' : '#FFFFFF',
                  color: pagination.currentPage <= 1 ? '#8A94A6' : '#2F5A8A',
                  font: 'inherit',
                  fontSize: 16,
                  cursor: pagination.currentPage <= 1 ? 'not-allowed' : 'pointer',
                }}
              >
                ‹
              </button>
              <button
                type="button"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next page"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  border: '1px solid #3D6698',
                  background: '#FFFFFF',
                  color: pagination.currentPage >= pagination.totalPages ? '#8A94A6' : '#2F5A8A',
                  font: 'inherit',
                  fontSize: 16,
                  cursor: pagination.currentPage >= pagination.totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                ›
              </button>
            </div>
          </section>

          {selectedId ? (
            <aside aria-label="Booking details" style={{ flex: '1 1 360px', minWidth: 0, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {detailLoading || !sel ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#4A5468' }}>Loading booking…</div>
              ) : (
                <>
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
                        <span style={{ display: 'block', fontSize: 12, color: '#4A5468' }}>Client · {sel.client.email || '—'}</span>
                      </span>
                      {sel.client.id ? (
                        <button
                          type="button"
                          onClick={() => openMessage(sel.client)}
                          style={{ height: 34, padding: '0 12px', borderRadius: 10, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 13, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}
                        >
                          Message
                        </button>
                      ) : null}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid #E3E8F0', borderRadius: 14 }}>
                      <span style={avatarStyle(sel.provider.typeLabel, 36)}>{initialsFromName(sel.provider.name)}</span>
                      <span style={{ flexGrow: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{sel.provider.name}</span>
                        <span style={{ display: 'block', fontSize: 12, color: '#4A5468' }}>{sel.provider.typeLabel}</span>
                      </span>
                      {sel.provider.id ? (
                        <button
                          type="button"
                          onClick={() => openMessage(sel.provider)}
                          style={{ height: 34, padding: '0 12px', borderRadius: 10, border: '1px solid #3D6698', background: '#FFFFFF', font: 'inherit', fontSize: 13, fontWeight: 600, color: '#2F5A8A', cursor: 'pointer' }}
                        >
                          Message
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                    <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                      <div style={{ fontSize: 12, color: '#4A5468' }}>Duration</div>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>{formatDuration(sel.durationMins)}</div>
                    </div>
                    <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                      <div style={{ fontSize: 12, color: '#4A5468' }}>Payment status</div>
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
                            <span style={{ display: 'block', fontSize: 12, color: '#4A5468' }}>{formatTimelineWhen(t.when)}</span>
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
                </>
              )}
            </aside>
          ) : null}
        </div>
      </main>

      {confirm ? (
        <>
          <div onClick={() => !busy && setConfirm(null)} style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(20, 27, 45, 0.5)' }} />
          <section role="alertdialog" aria-modal="true" style={{ position: 'absolute', zIndex: 21, left: '50%', top: 300, transform: 'translateX(-50%)', width: 440, maxWidth: 'calc(100% - 32px)', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: 24, padding: '24px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)' }}>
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
          <section role="dialog" aria-modal="true" aria-labelledby="msg-title" style={{ position: 'absolute', zIndex: 21, left: '50%', top: 260, transform: 'translateX(-50%)', width: 440, maxWidth: 'calc(100% - 32px)', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: 24, padding: '24px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)' }}>
            <h2 id="msg-title" style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Message {messageTo.name}</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#4A5468' }}>
              They’ll get this in their Booqly chat.
            </p>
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
    </div>
  );
}
