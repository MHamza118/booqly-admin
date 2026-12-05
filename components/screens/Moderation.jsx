'use client';
/* Moderation admin — live /admin/reviews + /admin/content-reports. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import {
  fetchContentReports,
  fetchModerationSummary,
  fetchReviewModeration,
  formatNumber,
  keepReviewItem,
  removeReviewItem,
  resolveContentAction,
  statusChipStyle,
} from '../../lib/moderation';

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

function segStyle(on) {
  return {
    height: 36,
    border: 'none',
    borderRadius: 10,
    font: 'inherit',
    fontSize: 13,
    cursor: 'pointer',
    background: on ? '#3D6698' : 'transparent',
    color: on ? '#FFFFFF' : '#3A4356',
    fontWeight: on ? 600 : 500,
  };
}

const REVIEW_ICON =
  'M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9L3.5 9.2l5.9-.8z';
const CONTENT_ICON = 'M4 5h16v11H9l-5 4z';

export default function Moderation() {
  const router = useRouter();
  const [tab, setTab] = useState('reviews');
  const [filter, setFilter] = useState('open');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({
    needsReview: 0,
    reviewsOpen: 0,
    contentOpen: 0,
    reviewsKept: 0,
    reviewsRemoved: 0,
    escalated: null,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [note, setNote] = useState('');

  const selected = rows.find((r) => r.id === selectedId) || null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');

      const statusParam =
        filter === 'open' ? 'pending' : filter === 'all' ? 'all' : null;

      let listRes;
      if (tab === 'reviews') {
        listRes = await fetchReviewModeration(
          {
            page,
            limit: 50,
            status: filter === 'open' ? 'pending' : 'all',
          },
          { signal: controller.signal }
        );
        if (listRes.ok && filter === 'done') {
          listRes = {
            ...listRes,
            items: (listRes.items || []).filter(
              (i) => i.status !== 'Needs review'
            ),
          };
        }
      } else {
        listRes = await fetchContentReports(
          {
            page,
            limit: 50,
            status: filter === 'open' ? 'pending' : 'all',
          },
          { signal: controller.signal }
        );
        if (listRes.ok && filter === 'done') {
          listRes = {
            ...listRes,
            items: (listRes.items || []).filter(
              (i) => i.status !== 'Needs review'
            ),
          };
        }
      }

      const sumRes = await fetchModerationSummary({
        signal: controller.signal,
      });

      if (cancelled || listRes.aborted || sumRes.aborted) return;
      if (listRes.unauthorized || sumRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!listRes.ok) {
        setError(listRes.message || 'Unable to load moderation right now.');
        setRows([]);
      } else {
        setRows(listRes.items || []);
        setPagination(
          listRes.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
          }
        );
      }
      if (sumRes.ok) setSummary(sumRes.data);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [tab, filter, page, retryKey, router]);

  useEffect(() => {
    if (selectedId && !rows.some((r) => r.id === selectedId)) {
      setSelectedId(null);
    }
  }, [rows, selectedId]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  }

  async function onKeep() {
    if (!selected || selected.kind !== 'review' || busy) return;
    setBusy(true);
    const res = await keepReviewItem(selected);
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to keep this review.');
      return;
    }
    flash('Review kept. The report was dismissed.');
    setSelectedId(null);
    setRetryKey((k) => k + 1);
  }

  async function onRemoveReview() {
    if (!selected || selected.kind !== 'review' || busy) return;
    setBusy(true);
    const res = await removeReviewItem(selected);
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to remove this review.');
      return;
    }
    flash('Review removed / hidden.');
    setSelectedId(null);
    setRetryKey((k) => k + 1);
  }

  async function onContentAction(action) {
    if (!selected || selected.kind !== 'content' || busy) return;
    setBusy(true);
    const res = await resolveContentAction(
      selected.sourceId,
      action,
      note || undefined
    );
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to resolve this report.');
      return;
    }
    const msg =
      action === 'dismiss'
        ? 'Report dismissed.'
        : action === 'warn'
          ? 'User warned.'
          : 'User suspended.';
    flash(msg);
    setNote('');
    setSelectedId(null);
    setRetryKey((k) => k + 1);
  }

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
        <AdminSidebar
          active="moderation"
          moderationBadge={summary.needsReview}
        />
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
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "'Playfair Display', serif",
              fontWeight: 800,
              fontSize: 30,
            }}
          >
            Moderation
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 15, color: '#4A5468' }}>
            Reported reviews, messages, photos, listings and profiles
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 16,
          }}
        >
          <section
            style={{
              background: '#FBE1EC',
              borderRadius: 16,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 13, color: '#5E2141' }}>Needs review</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#4A1630',
              }}
            >
              {formatNumber(summary.needsReview)}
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
              Reviews removed (flags approved)
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>
              {formatNumber(summary.reviewsRemoved)}
            </div>
          </section>
          <section
            style={{
              background: '#E4ECF7',
              borderRadius: 16,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>
              Reviews kept (flags dismissed)
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#1F3F66',
              }}
            >
              {formatNumber(summary.reviewsKept)}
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
              Safety cases escalated
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>
              —
            </div>
          </section>
        </div>

        {toast ? (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 14,
              background: '#141B2D',
              color: '#FFFFFF',
              fontSize: 14,
            }}
          >
            <span style={{ flexGrow: 1 }}>{toast}</span>
            <button
              onClick={() => setToast('')}
              style={{
                width: 36,
                height: 36,
                border: 'none',
                background: 'transparent',
                color: '#FFFFFF',
                fontSize: 18,
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>
        ) : null}

        {error ? (
          <div
            style={{
              padding: 14,
              borderRadius: 14,
              background: '#FBE1EC',
              color: '#7A2752',
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <span style={{ flexGrow: 1 }}>{error}</span>
            <button
              onClick={() => setRetryKey((k) => k + 1)}
              style={{
                height: 36,
                padding: '0 14px',
                border: 'none',
                borderRadius: 10,
                background: '#7A2752',
                color: '#FFF',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <div
            role="group"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 4,
              padding: 4,
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 14,
              width: 380,
            }}
          >
            <button
              aria-pressed={tab === 'reviews'}
              onClick={() => {
                setTab('reviews');
                setPage(1);
                setSelectedId(null);
              }}
              style={segStyle(tab === 'reviews')}
            >
              Reviews · {formatNumber(summary.reviewsOpen)}
            </button>
            <button
              aria-pressed={tab === 'content'}
              onClick={() => {
                setTab('content');
                setPage(1);
                setSelectedId(null);
              }}
              style={segStyle(tab === 'content')}
            >
              Messages & content · {formatNumber(summary.contentOpen)}
            </button>
          </div>
          <span style={{ flexGrow: 1 }} />
          {[
            ['open', 'Needs review'],
            ['done', 'Done'],
            ['all', 'All'],
          ].map(([id, label]) => (
            <button
              key={id}
              aria-pressed={filter === id}
              onClick={() => {
                setFilter(id);
                setPage(1);
                setSelectedId(null);
              }}
              style={pillStyle(filter === id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'flex-start',
          }}
        >
          <section
            style={{
              flex: '999 1 460px',
              minWidth: 0,
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            {loading ? (
              <div
                style={{
                  padding: 32,
                  textAlign: 'center',
                  color: '#4A5468',
                }}
              >
                Loading moderation queue…
              </div>
            ) : null}
            {!loading &&
              rows.map((m) => {
                const active = selectedId === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      padding: '14px 18px',
                      border: 'none',
                      font: 'inherit',
                      color: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      borderTop: '1px solid #EDF0F5',
                      background: active ? '#F3F7FC' : '#FFFFFF',
                      boxShadow: active ? 'inset 3px 0 0 #5F86B9' : 'none',
                    }}
                  >
                    <span
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        background: '#F4F6FB',
                        color: '#5F86B9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path
                          d={m.kind === 'review' ? REVIEW_ICON : CONTENT_ICON}
                        />
                      </svg>
                    </span>
                    <span style={{ flexGrow: 1, minWidth: 0 }}>
                      <span
                        style={{
                          display: 'block',
                          fontSize: 15,
                          fontWeight: 600,
                        }}
                      >
                        {m.title}
                      </span>
                      <span
                        style={{
                          display: 'block',
                          fontSize: 13,
                          color: '#4A5468',
                        }}
                      >
                        {m.kind === 'review'
                          ? `${m.stars}★ · ${m.who} → ${m.about}`
                          : `${m.type} · ${m.who}`}
                      </span>
                    </span>
                    <span
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: 6,
                        flexShrink: 0,
                      }}
                    >
                      <span style={statusChipStyle(m.status)}>{m.status}</span>
                      <span style={{ fontSize: 12, color: '#636C7E' }}>
                        {m.age} ago
                      </span>
                    </span>
                  </button>
                );
              })}
            {!loading && rows.length === 0 ? (
              <div
                style={{
                  padding: 32,
                  textAlign: 'center',
                  color: '#4A5468',
                }}
              >
                All clear.
              </div>
            ) : null}
          </section>

          {selected ? (
            <aside
              aria-label="Report details"
              style={{
                flex: '1 1 380px',
                minWidth: 0,
                background: '#FFFFFF',
                border: '1px solid #E3E8F0',
                borderRadius: 16,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      color: '#4A5468',
                      fontWeight: 600,
                    }}
                  >
                    {selected.kind === 'review'
                      ? `${selected.stars}★ · ${selected.who} → ${selected.about}`
                      : `${selected.type} · ${selected.who}`}
                  </div>
                  <h2
                    style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 700 }}
                  >
                    {selected.title}
                  </h2>
                </div>
                <span style={statusChipStyle(selected.status)}>
                  {selected.status}
                </span>
              </div>

              <div
                style={{
                  border: '1px solid #E3E8F0',
                  borderRadius: 14,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                {selected.kind === 'review' ? (
                  <>
                    <div
                      style={{
                        fontSize: 16,
                        letterSpacing: 1,
                        color: '#5F86B9',
                      }}
                    >
                      {'★'.repeat(selected.stars)}
                      <span style={{ color: '#D5DCE7' }}>
                        {'★'.repeat(Math.max(0, 5 - selected.stars))}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                      {selected.text}
                    </p>
                    <div style={{ fontSize: 13, color: '#4A5468' }}>
                      {selected.who} → {selected.about}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 13, color: '#4A5468' }}>
                      {selected.type} · {selected.who} {selected.about}
                    </div>
                    {selected.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selected.thumbnailUrl}
                        alt=""
                        style={{
                          maxWidth: '100%',
                          maxHeight: 160,
                          objectFit: 'contain',
                          borderRadius: 10,
                        }}
                      />
                    ) : null}
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                      {selected.text}
                    </p>
                  </>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  fontSize: 14,
                  lineHeight: 1.45,
                }}
              >
                <div>
                  <span style={{ fontWeight: 600 }}>Why it’s here: </span>
                  <span style={{ color: '#3A4356' }}>{selected.reason}</span>
                </div>
                <div>
                  <span style={{ fontWeight: 600 }}>What we know: </span>
                  <span style={{ color: '#3A4356' }}>{selected.check}</span>
                </div>
              </div>

              {selected.open ? (
                selected.kind === 'review' ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      disabled={busy}
                      onClick={onKeep}
                      style={{
                        height: 48,
                        borderRadius: 14,
                        border: '1px solid #3D6698',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#2F5A8A',
                        cursor: busy ? 'wait' : 'pointer',
                        flex: 1,
                      }}
                    >
                      Keep review
                    </button>
                    <button
                      disabled={busy}
                      onClick={() =>
                        setConfirm({
                          title: 'Remove this review?',
                          text: 'It will be hidden / rejected and the reporter is notified when applicable.',
                          btn: 'Remove',
                          danger: true,
                          run: onRemoveReview,
                        })
                      }
                      style={{
                        height: 48,
                        borderRadius: 14,
                        border: '1.5px solid #A8457A',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#8E2F5F',
                        cursor: busy ? 'wait' : 'pointer',
                        flex: 1,
                      }}
                    >
                      Remove review
                    </button>
                  </div>
                ) : (
                  <div
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional admin note"
                      style={{
                        height: 44,
                        border: '1px solid #8A94A6',
                        borderRadius: 12,
                        padding: '0 12px',
                        font: 'inherit',
                        fontSize: 14,
                      }}
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        disabled={busy}
                        onClick={() => onContentAction('warn')}
                        style={{
                          height: 48,
                          borderRadius: 14,
                          border: 'none',
                          background: '#3D6698',
                          font: 'inherit',
                          fontSize: 14,
                          fontWeight: 600,
                          color: '#FFFFFF',
                          cursor: busy ? 'wait' : 'pointer',
                          flex: 1,
                        }}
                      >
                        Warn user
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => onContentAction('dismiss')}
                        style={{
                          height: 48,
                          borderRadius: 14,
                          border: '1px solid #3D6698',
                          background: '#FFFFFF',
                          font: 'inherit',
                          fontSize: 14,
                          fontWeight: 600,
                          color: '#2F5A8A',
                          cursor: busy ? 'wait' : 'pointer',
                          flex: 1,
                        }}
                      >
                        Dismiss report
                      </button>
                    </div>
                    <button
                      disabled={busy}
                      onClick={() =>
                        setConfirm({
                          title: `Suspend ${selected.who}?`,
                          text: 'They won’t be able to use the app until unsuspended.',
                          btn: 'Suspend',
                          danger: true,
                          run: () => onContentAction('suspend'),
                        })
                      }
                      style={{
                        height: 48,
                        borderRadius: 14,
                        border: '1.5px solid #A8457A',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#8E2F5F',
                        cursor: busy ? 'wait' : 'pointer',
                      }}
                    >
                      Suspend user
                    </button>
                  </div>
                )
              ) : null}

              <p style={{ margin: 0, fontSize: 13, color: '#636C7E' }}>
                Submitted {selected.age} ago
                {selected.adminNote ? ` · Note: ${selected.adminNote}` : ''}
              </p>
            </aside>
          ) : null}
        </div>
      </main>

      {confirm ? (
        <>
          <div
            onClick={() => setConfirm(null)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              background: 'rgba(20, 27, 45, 0.5)',
            }}
          />
          <section
            role="alertdialog"
            style={{
              position: 'absolute',
              zIndex: 21,
              left: '50%',
              top: 300,
              transform: 'translateX(-50%)',
              width: 440,
              maxWidth: 'calc(100% - 32px)',
              background: '#FFFFFF',
              borderRadius: 24,
              padding: '24px 22px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              boxShadow: '0 20px 48px rgba(20, 27, 45, 0.25)',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 800,
                fontSize: 22,
              }}
            >
              {confirm.title}
            </h2>
            <p style={{ margin: 0, fontSize: 15, color: '#4A5468' }}>
              {confirm.text}
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
              }}
            >
              <button
                onClick={() => setConfirm(null)}
                style={{
                  height: 48,
                  borderRadius: 12,
                  border: '1px solid #3D6698',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  color: '#2F5A8A',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const run = confirm.run;
                  setConfirm(null);
                  if (run) run();
                }}
                style={{
                  height: 48,
                  borderRadius: 12,
                  border: 'none',
                  background: confirm.danger ? '#A8457A' : '#3D6698',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                {confirm.btn}
              </button>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
