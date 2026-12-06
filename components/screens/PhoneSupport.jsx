'use client';
/* Phone Support — live /admin/support data. */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

function assigneePillStyle(on) {
  return {
    height: 36,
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

export default function PhoneSupport() {
  const router = useRouter();
  const session = getAdminSession();
  const myId = session?.user?.id || '';

  const [statusFilter, setStatusFilter] = useState('open');
  const [category, setCategory] = useState('all');
  const [mineOnly, setMineOnly] = useState(false);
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
            page: 1,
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
  }, [statusFilter, category, mineOnly, myId, retryKey, router]);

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

  const listView = !selectedId;
  const history = buildTicketHistory(selected);
  const messages = selected?.messages || [];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: '#F4F6FB',
        fontFamily: "'Outfit', system-ui, sans-serif",
        color: '#141B2D',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 5,
          minHeight: 64,
          padding: 'env(safe-area-inset-top, 0px) 16px 0',
          boxSizing: 'border-box',
          background: '#FFFFFF',
          borderBottom: '1px solid #E3E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        {selectedId ? (
          <button
            type="button"
            aria-label="Back to tickets"
            onClick={() => setSelectedId(null)}
            style={{
              width: 40,
              height: 40,
              border: 'none',
              borderRadius: 10,
              background: 'transparent',
              font: 'inherit',
              fontSize: 22,
              cursor: 'pointer',
              color: '#141B2D',
            }}
          >
            ‹
          </button>
        ) : null}
        <span
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 22,
          }}
        >
          {selectedId ? 'Ticket' : 'Booqly'}
        </span>
        {!selectedId ? (
          <span
            style={{
              padding: '2px 7px',
              borderRadius: 6,
              background: '#FBE1EC',
              color: '#7A2752',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            ADMIN
          </span>
        ) : null}
        <span style={{ flexGrow: 1 }} />
      </header>

      <main
        style={{
          padding: '20px 16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          opacity: loading && listView ? 0.7 : 1,
        }}
      >
        {toast ? (
          <div
            role="status"
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: '#141B2D',
              color: '#FFFFFF',
              fontSize: 14,
            }}
          >
            {toast}
          </div>
        ) : null}

        {error && listView ? (
          <div
            role="alert"
            style={{
              background: '#FBE1EC',
              borderRadius: 14,
              padding: '14px 16px',
              color: '#5E2141',
              fontSize: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRetryKey((k) => k + 1)}
              style={{
                height: 40,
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

        {listView ? (
          <>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 800,
                  fontSize: 26,
                }}
              >
                Support
              </h1>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              <section
                style={{
                  background: '#FBE1EC',
                  borderRadius: 16,
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontSize: 13, color: '#5E2141' }}>Open</div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    marginTop: 4,
                    color: '#4A1630',
                  }}
                >
                  {formatNumber(stats?.openTickets?.count || 0)}
                </div>
              </section>
              <section
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E3E8F0',
                  borderRadius: 16,
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontSize: 13, color: '#4A5468' }}>
                  Avg. first reply
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                  {formatDurationHours(stats?.avgResponseTime?.hours)}
                </div>
              </section>
              <section
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E3E8F0',
                  borderRadius: 16,
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontSize: 13, color: '#4A5468' }}>
                  Avg. resolve
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                  {formatDurationHours(stats?.avgResolveTime?.hours)}
                </div>
              </section>
              <section
                style={{
                  background: '#E4ECF7',
                  borderRadius: 16,
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontSize: 13, color: '#2F5A8A' }}>
                  Resolved week
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    marginTop: 4,
                    color: '#1F3F66',
                  }}
                >
                  {formatNumber(
                    stats?.resolvedThisWeek?.count ??
                      stats?.resolved?.count ??
                      0
                  )}
                </div>
              </section>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
                overflowX: 'auto',
                margin: '0 -16px',
                padding: '0 16px',
              }}
            >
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
              <button
                type="button"
                aria-pressed={mineOnly}
                onClick={() => setMineOnly((v) => !v)}
                style={pillStyle(mineOnly)}
              >
                Mine
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
                overflowX: 'auto',
                margin: '0 -16px',
                padding: '0 16px',
              }}
            >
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

            <section
              style={{
                background: '#FFFFFF',
                border: '1px solid #E3E8F0',
                borderRadius: 18,
                overflow: 'hidden',
              }}
            >
              {tickets.length === 0 ? (
                <div
                  style={{
                    padding: '28px 16px',
                    textAlign: 'center',
                    fontSize: 14,
                    color: '#4A5468',
                  }}
                >
                  {loading ? 'Loading…' : 'No tickets here.'}
                </div>
              ) : (
                tickets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      padding: '14px 16px',
                      border: 'none',
                      borderTop: '1px solid #EDF0F5',
                      background: '#FFFFFF',
                      font: 'inherit',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <span style={{ fontSize: 15, fontWeight: 600 }}>
                        {t.subject}
                      </span>
                      <span style={statusChipStyle(t.status)}>
                        {t.statusLabel}
                      </span>
                    </span>
                    <span style={{ fontSize: 13, color: '#4A5468' }}>
                      {userDisplayName(t.user)} ·{' '}
                      {formatRelativeAge(t.createdAt)}
                    </span>
                    <span
                      style={{
                        display: 'flex',
                        gap: 8,
                        flexWrap: 'wrap',
                        alignItems: 'center',
                      }}
                    >
                      <span style={categoryChipStyle(t.category)}>
                        {t.categoryLabel}
                      </span>
                      {isOverdueOpen(t) ? (
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 10px',
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            background: '#A8457A',
                            color: '#FFFFFF',
                          }}
                        >
                          No reply yet
                        </span>
                      ) : null}
                    </span>
                  </button>
                ))
              )}
            </section>
          </>
        ) : (
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              opacity: detailLoading ? 0.7 : 1,
            }}
          >
            {!selected ? (
              <div style={{ fontSize: 14, color: '#4A5468' }}>
                {detailLoading ? 'Loading…' : 'Ticket unavailable.'}
              </div>
            ) : (
              <>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      alignItems: 'flex-start',
                    }}
                  >
                    <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                      {selected.subject}
                    </h2>
                    <span style={statusChipStyle(selected.status)}>
                      {selected.statusLabel}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: 14,
                      color: '#4A5468',
                    }}
                  >
                    {userDisplayName(selected.user)} ·{' '}
                    {selected.displayId || selected.ticketNumber}
                  </p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <span style={categoryChipStyle(selected.category)}>
                    {selected.categoryLabel}
                  </span>
                </div>

                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: '#4A5468' }}
                  >
                    Assigned to
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <button
                      type="button"
                      disabled={busy}
                      aria-pressed={!selected.assignedTo}
                      onClick={() => assignTo(null)}
                      style={assigneePillStyle(!selected.assignedTo)}
                    >
                      No one
                    </button>
                    {assignees.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        disabled={busy}
                        aria-pressed={selected.assignedTo?.id === a.id}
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
                    borderTop: '1px solid #EDF0F5',
                    paddingTop: 12,
                  }}
                >
                  {messages.map((m) => {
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
                          {userDisplayName(m.sender)} ·{' '}
                          {formatWhen(m.createdAt)}
                        </span>
                        <span
                          style={{
                            maxWidth: '90%',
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
                  })}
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
                  </div>
                ) : (
                  <>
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
                      }}
                    />
                    {!confirmResolve ? (
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmResolve(true)}
                          style={{
                            flex: 1,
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
                          Resolve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={sendReply}
                          style={{
                            flex: 1,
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
                          Send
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
                          Mark resolved?
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={markResolved}
                            style={{
                              height: 44,
                              padding: '0 14px',
                              borderRadius: 10,
                              border: 'none',
                              background: '#3D6698',
                              color: '#FFFFFF',
                              font: 'inherit',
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
                              height: 44,
                              padding: '0 14px',
                              border: 'none',
                              background: 'transparent',
                              font: 'inherit',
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
                      <div key={h.id} style={{ fontSize: 14 }}>
                        <span style={{ fontWeight: 600 }}>{h.who}</span> {h.what}
                        <div style={{ fontSize: 13, color: '#636C7E' }}>
                          {h.when}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </main>

      {listView ? (
        <nav
          aria-label="Admin"
          style={{
            position: 'sticky',
            bottom: 0,
            zIndex: 5,
            marginTop: 'auto',
            minHeight: 78,
            padding: '8px 10px calc(14px + env(safe-area-inset-bottom, 0px))',
            boxSizing: 'border-box',
            background: '#FFFFFF',
            borderTop: '1px solid #E3E8F0',
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          }}
        >
          <Link
            href="/"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none',
              color: '#636C7E',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Overview
          </Link>
          <Link
            href="/users"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none',
              color: '#636C7E',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Users
          </Link>
          <Link
            href="/bookings"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none',
              color: '#636C7E',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Bookings
          </Link>
          <Link
            href="/support"
            aria-current="page"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none',
              color: '#2F5A8A',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            Support
          </Link>
          <Link
            href="/more"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none',
              color: '#636C7E',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            More
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
