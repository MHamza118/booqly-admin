'use client';
/* Support admin — live /admin/support data. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import { getAdminSession } from '../../lib/auth';
import {
  SUPPORT_CATEGORIES,
  SUPPORT_STATUS_FILTERS,
  buildTicketHistory,
  categoryChipStyle,
  fetchSupportAssignees,
  fetchSupportStats,
  fetchSupportTicket,
  fetchSupportTickets,
  formatDurationHours,
  formatNumber,
  formatRelativeAge,
  formatWhen,
  isOverdueOpen,
  replySupportTicket,
  statusChipStyle,
  updateSupportTicket,
  userDisplayName,
} from '../../lib/support';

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

function assigneePillStyle(on) {
  return {
    height: 32,
    padding: '0 12px',
    borderRadius: 999,
    font: 'inherit',
    fontSize: 13,
    cursor: 'pointer',
    border: on ? 'none' : '1px solid #D5DCE7',
    background: on ? '#3D6698' : '#FFFFFF',
    color: on ? '#FFFFFF' : '#3A4356',
    fontWeight: on ? 600 : 500,
  };
}

export default function Support() {
  const router = useRouter();
  const session = getAdminSession();
  const myId = session?.user?.id || '';

  const [statusFilter, setStatusFilter] = useState('open');
  const [category, setCategory] = useState('all');
  const [mineOnly, setMineOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [confirmResolve, setConfirmResolve] = useState(false);

  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 50,
  });

  useEffect(() => {
    setPage(1);
  }, [statusFilter, category, mineOnly]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const [statsRes, listRes, assigneesRes] = await Promise.all([
        fetchSupportStats({ signal: controller.signal }),
        fetchSupportTickets(
          {
            page,
            limit: 50,
            status: statusFilter,
            category,
            assignedToId: mineOnly ? myId : '',
          },
          { signal: controller.signal }
        ),
        fetchSupportAssignees({ signal: controller.signal }),
      ]);

      if (
        cancelled ||
        statsRes.aborted ||
        listRes.aborted ||
        assigneesRes.aborted
      ) {
        return;
      }

      if (
        statsRes.unauthorized ||
        listRes.unauthorized ||
        assigneesRes.unauthorized
      ) {
        router.replace('/login/');
        return;
      }

      if (!listRes.ok) {
        setError(
          listRes.message ||
            'Unable to load support right now. Please try again.'
        );
        setTickets([]);
      } else {
        setTickets(listRes.tickets || []);
        setPagination(
          listRes.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
            itemsPerPage: 50,
          }
        );
      }

      if (statsRes.ok) setStats(statsRes.data);
      if (assigneesRes.ok) setAssignees(assigneesRes.assignees || []);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    page,
    statusFilter,
    category,
    mineOnly,
    myId,
    retryKey,
    router,
  ]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      setReplyText('');
      setConfirmResolve(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    async function loadDetail() {
      setDetailLoading(true);
      const res = await fetchSupportTicket(selectedId, {
        signal: controller.signal,
      });
      if (cancelled || res.aborted) return;
      if (res.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!res.ok) {
        flash(res.message || 'Unable to load this ticket.');
        setSelectedId(null);
        setSelected(null);
      } else {
        setSelected(res.data);
        setReplyText('');
        setConfirmResolve(false);
      }
      setDetailLoading(false);
    }

    loadDetail();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedId, router, retryKey]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  }

  async function sendReply() {
    if (!selected || busy) return;
    const text = replyText.trim();
    if (!text) {
      flash('Write a reply before sending.');
      return;
    }
    setBusy(true);
    const res = await replySupportTicket(selected.id, text);
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to send this reply right now.');
      return;
    }
    setSelected(res.data);
    setReplyText('');
    flash(`Reply sent to ${userDisplayName(res.data?.user)}.`);
    setRetryKey((k) => k + 1);
  }

  async function assignTo(assigneeId) {
    if (!selected || busy) return;
    setBusy(true);
    const res = await updateSupportTicket(selected.id, {
      assignedToId: assigneeId || null,
    });
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to update this ticket right now.');
      return;
    }
    setSelected(res.data);
    flash(
      assigneeId
        ? `Assigned to ${userDisplayName(res.data?.assignedTo)}.`
        : 'Ticket unassigned.'
    );
    setRetryKey((k) => k + 1);
  }

  async function markResolved() {
    if (!selected || busy) return;
    setBusy(true);
    const res = await updateSupportTicket(selected.id, { status: 'resolved' });
    setBusy(false);
    setConfirmResolve(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to update this ticket right now.');
      return;
    }
    setSelected(res.data);
    flash('Ticket marked resolved.');
    setRetryKey((k) => k + 1);
  }

  const openCount = stats?.openTickets?.count ?? 0;
  const avgFirst = formatDurationHours(stats?.avgResponseTime?.hours);
  const avgResolve = formatDurationHours(stats?.avgResolveTime?.hours);
  const resolvedWeek =
    stats?.resolvedThisWeek?.count ?? stats?.resolved?.count ?? 0;
  const history = buildTicketHistory(selected);
  const messages = selected?.messages || [];

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexWrap: 'wrap',
        background: '#F4F6FB',
        fontFamily: "'Outfit', system-ui, sans-serif",
        color: '#141B2D',
      }}
    >
      <div
        className="adm-side"
        style={{
          flex: '0 0 240px',
          background: '#FFFFFF',
          borderRight: '1px solid #E3E8F0',
        }}
      >
        <AdminSidebar active="support" />
      </div>

      <main
        style={{
          flex: '999 1 560px',
          minWidth: 0,
          padding: '32px 36px 48px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          maxWidth: 1280,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 30,
          }}
        >
          Support
        </h1>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 16,
            opacity: loading ? 0.65 : 1,
          }}
        >
          <section
            style={{ background: '#FBE1EC', borderRadius: 16, padding: '16px 18px' }}
          >
            <div style={{ fontSize: 13, color: '#5E2141' }}>Open tickets</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#4A1630',
              }}
            >
              {formatNumber(openCount)}
            </div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 13, color: '#4A5468' }}>Avg. first reply</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#141B2D',
              }}
            >
              {avgFirst}
            </div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 13, color: '#4A5468' }}>
              Avg. time to resolve
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#141B2D',
              }}
            >
              {avgResolve}
            </div>
          </section>
          <section
            style={{ background: '#E4ECF7', borderRadius: 16, padding: '16px 18px' }}
          >
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>
              Resolved this week
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#1F3F66',
              }}
            >
              {formatNumber(resolvedWeek)}
            </div>
          </section>
        </div>

        {error ? (
          <div
            role="alert"
            style={{
              background: '#FBE1EC',
              borderRadius: 14,
              padding: '14px 16px',
              color: '#5E2141',
              fontSize: 14,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <span style={{ flexGrow: 1 }}>{error}</span>
            <button
              type="button"
              onClick={() => setRetryKey((k) => k + 1)}
              style={{
                height: 36,
                padding: '0 14px',
                borderRadius: 10,
                border: '1px solid #A8457A',
                background: '#FFFFFF',
                color: '#7A2752',
                font: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          </div>
        ) : null}

        {toast ? (
          <div
            role="status"
            aria-live="polite"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 10px 10px 14px',
              borderRadius: 14,
              background: '#141B2D',
              color: '#FFFFFF',
              fontSize: 14,
            }}
          >
            <span style={{ flexGrow: 1 }}>{toast}</span>
            <button
              type="button"
              onClick={() => setToast('')}
              aria-label="Dismiss message"
              style={{
                width: 36,
                height: 36,
                border: 'none',
                borderRadius: 10,
                background: 'transparent',
                color: '#FFFFFF',
                font: 'inherit',
                fontSize: 18,
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>
        ) : null}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SUPPORT_STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={statusFilter === f.id}
                onClick={() => setStatusFilter(f.id)}
                style={pillStyle(statusFilter === f.id)}
              >
                {f.label}
              </button>
            ))}
            <span
              style={{ width: 1, background: '#D5DCE7', margin: '0 4px' }}
            />
            <button
              type="button"
              aria-pressed={mineOnly}
              onClick={() => setMineOnly((v) => !v)}
              style={pillStyle(mineOnly)}
            >
              Assigned to me
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SUPPORT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
                style={pillStyle(category === c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'flex-start',
            opacity: loading ? 0.65 : 1,
          }}
        >
          <section
            style={{
              flex: '1 1 380px',
              minWidth: 0,
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            {tickets.length === 0 ? (
              <div
                style={{
                  padding: '32px 20px',
                  textAlign: 'center',
                  fontSize: 15,
                  color: '#4A5468',
                }}
              >
                {loading ? 'Loading…' : 'No tickets here.'}
              </div>
            ) : (
              tickets.map((t) => {
                const on = selectedId === t.id;
                const overdue = isOverdueOpen(t);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      padding: '14px 18px',
                      border: 'none',
                      borderTop: '1px solid #EDF0F5',
                      font: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: on ? '#F3F7FC' : '#FFFFFF',
                      boxShadow: on ? 'inset 3px 0 0 #5F86B9' : 'none',
                    }}
                  >
                    <span
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        alignItems: 'flex-start',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: '#141B2D',
                          textAlign: 'left',
                        }}
                      >
                        {t.subject}
                      </span>
                      <span style={statusChipStyle(t.status)}>
                        {t.statusLabel}
                      </span>
                    </span>
                    <span
                      style={{ fontSize: 13, color: '#4A5468', textAlign: 'left' }}
                    >
                      {userDisplayName(t.user)} · {t.user?.roleLabel || 'User'} ·{' '}
                      {formatRelativeAge(t.createdAt)}
                    </span>
                    <span
                      style={{
                        display: 'flex',
                        gap: 8,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={categoryChipStyle(t.category)}>
                        {t.categoryLabel}
                      </span>
                      {overdue ? (
                        <span
                          style={{
                            display: 'inline-block',
                            flexShrink: 0,
                            padding: '3px 10px',
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            background: '#A8457A',
                            color: '#FFFFFF',
                          }}
                        >
                          No reply yet
                        </span>
                      ) : null}
                      <span style={{ fontSize: 13, color: '#636C7E' }}>
                        {t.assignedTo
                          ? t.assignedTo.id === myId
                            ? 'Assigned to you'
                            : `Assigned to ${t.assignedTo.name}`
                          : 'Not assigned'}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
            {pagination.totalPages > 1 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 16px',
                  borderTop: '1px solid #EDF0F5',
                  fontSize: 13,
                  color: '#3A4356',
                }}
              >
                <span style={{ flexGrow: 1 }}>
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  style={{
                    height: 36,
                    padding: '0 12px',
                    borderRadius: 10,
                    border: '1px solid #D5DCE7',
                    background: '#FFFFFF',
                    cursor: page <= 1 ? 'not-allowed' : 'pointer',
                    opacity: page <= 1 ? 0.5 : 1,
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  style={{
                    height: 36,
                    padding: '0 12px',
                    borderRadius: 10,
                    border: '1px solid #3D6698',
                    background: '#FFFFFF',
                    color: '#2F5A8A',
                    cursor:
                      page >= pagination.totalPages ? 'not-allowed' : 'pointer',
                    opacity: page >= pagination.totalPages ? 0.5 : 1,
                  }}
                >
                  ›
                </button>
              </div>
            ) : null}
          </section>

          {selectedId ? (
            <section
              style={{
                flex: '999 1 460px',
                minWidth: 0,
                background: '#FFFFFF',
                border: '1px solid #E3E8F0',
                borderRadius: 16,
                padding: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                opacity: detailLoading ? 0.7 : 1,
              }}
            >
              {!selected ? (
                <div style={{ fontSize: 14, color: '#4A5468' }}>
                  {detailLoading ? 'Loading ticket…' : 'Select a ticket.'}
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 12,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <h2
                        style={{ margin: 0, fontSize: 19, fontWeight: 700 }}
                      >
                        {selected.subject}
                      </h2>
                      <p
                        style={{
                          margin: '4px 0 0',
                          fontSize: 14,
                          color: '#4A5468',
                        }}
                      >
                        {userDisplayName(selected.user)} ·{' '}
                        {selected.user?.roleLabel || 'User'} ·{' '}
                        {selected.displayId || selected.ticketNumber}
                      </p>
                    </div>
                    <span style={statusChipStyle(selected.status)}>
                      {selected.statusLabel}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <span style={categoryChipStyle(selected.category)}>
                      {selected.categoryLabel}
                    </span>
                    <span style={{ fontSize: 13, color: '#4A5468' }}>
                      {selected.priorityLabel} priority
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{ fontSize: 13, fontWeight: 600, color: '#4A5468' }}
                    >
                      Assigned to
                    </span>
                    <div
                      style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}
                    >
                      <button
                        type="button"
                        aria-pressed={!selected.assignedTo}
                        disabled={busy}
                        onClick={() => assignTo(null)}
                        style={assigneePillStyle(!selected.assignedTo)}
                      >
                        No one
                      </button>
                      {assignees.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          aria-pressed={selected.assignedTo?.id === a.id}
                          disabled={busy}
                          onClick={() => assignTo(a.id)}
                          style={assigneePillStyle(
                            selected.assignedTo?.id === a.id
                          )}
                        >
                          {a.id === myId ? 'Me' : a.name || a.email}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      paddingTop: 4,
                      borderTop: '1px solid #EDF0F5',
                    }}
                  >
                    {messages.length === 0 ? (
                      <div style={{ fontSize: 14, color: '#4A5468' }}>
                        {selected.description || 'No messages yet.'}
                      </div>
                    ) : (
                      messages.map((m) => {
                        const mine = m.sender?.role === 'admin';
                        return (
                          <div
                            key={m.id}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                              alignItems: mine ? 'flex-end' : 'flex-start',
                            }}
                          >
                            <span style={{ fontSize: 12, color: '#4A5468' }}>
                              {userDisplayName(m.sender)}
                              {m.isInternal ? ' · Internal' : ''} ·{' '}
                              {formatWhen(m.createdAt)}
                            </span>
                            <span
                              style={{
                                maxWidth: '85%',
                                padding: '11px 13px',
                                borderRadius: 14,
                                fontSize: 15,
                                lineHeight: 1.45,
                                background: mine ? '#E4ECF7' : '#F4F6FB',
                                color: mine ? '#1F3F66' : '#141B2D',
                              }}
                            >
                              {m.message}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {selected.status === 'resolved' ||
                  selected.status === 'closed' ? (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: '#F4F6FB',
                        fontSize: 14,
                      }}
                    >
                      {selected.statusLabel}
                      {selected.resolvedAt
                        ? ` · ${formatWhen(selected.resolvedAt)}`
                        : ''}
                    </div>
                  ) : (
                    <>
                      <label
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <span style={{ fontSize: 14, fontWeight: 600 }}>
                          Reply
                        </span>
                        <textarea
                          rows={3}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply..."
                          style={{
                            border: '1px solid #8A94A6',
                            borderRadius: 12,
                            padding: '12px 14px',
                            font: 'inherit',
                            fontSize: 15,
                            resize: 'vertical',
                            outline: 'none',
                            color: '#141B2D',
                            background: '#FFFFFF',
                          }}
                        />
                      </label>
                      {!confirmResolve ? (
                        <div style={{ display: 'flex', gap: 10 }}>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmResolve(true)}
                            style={{
                              flex: '1 1 0',
                              height: 48,
                              borderRadius: 12,
                              border: '1px solid #3D6698',
                              background: '#FFFFFF',
                              font: 'inherit',
                              fontSize: 14,
                              fontWeight: 600,
                              color: '#2F5A8A',
                              cursor: 'pointer',
                            }}
                          >
                            Mark resolved
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={sendReply}
                            style={{
                              flex: '1 1 0',
                              height: 48,
                              borderRadius: 12,
                              border: 'none',
                              background: '#3D6698',
                              font: 'inherit',
                              fontSize: 14,
                              fontWeight: 600,
                              color: '#FFFFFF',
                              cursor: 'pointer',
                            }}
                          >
                            Send reply
                          </button>
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                            padding: 14,
                            borderRadius: 14,
                            border: '1px solid #D5DCE7',
                          }}
                        >
                          <span style={{ fontSize: 14, fontWeight: 600 }}>
                            Mark this ticket resolved?
                          </span>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={markResolved}
                              style={{
                                height: 40,
                                padding: '0 14px',
                                borderRadius: 10,
                                border: 'none',
                                background: '#3D6698',
                                color: '#FFFFFF',
                                font: 'inherit',
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResolve(false)}
                              style={{
                                height: 40,
                                padding: '0 14px',
                                border: 'none',
                                background: 'transparent',
                                font: 'inherit',
                                fontSize: 13,
                                fontWeight: 600,
                                color: '#4A5468',
                                cursor: 'pointer',
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                      History
                    </h3>
                    {history.length === 0 ? (
                      <span style={{ fontSize: 14, color: '#636C7E' }}>
                        No timeline events yet.
                      </span>
                    ) : (
                      history.map((h) => (
                        <div
                          key={h.id}
                          style={{
                            display: 'flex',
                            gap: 10,
                            fontSize: 14,
                            lineHeight: 1.4,
                          }}
                        >
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              marginTop: 6,
                              borderRadius: '50%',
                              background: '#8A94A6',
                              flexShrink: 0,
                            }}
                          />
                          <span>
                            <span style={{ display: 'block' }}>
                              <span style={{ fontWeight: 600 }}>{h.who}</span>{' '}
                              {h.what}
                            </span>
                            <span
                              style={{
                                display: 'block',
                                fontSize: 13,
                                color: '#636C7E',
                              }}
                            >
                              {h.when}
                            </span>
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}
