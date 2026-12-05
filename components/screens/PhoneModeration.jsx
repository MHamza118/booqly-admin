'use client';
/* Phone Moderation — live /admin/reviews + /admin/content-reports. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

function segStyle(on) {
  return {
    height: 44,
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

export default function PhoneModeration() {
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
  });
  const [selectedId, setSelectedId] = useState(null);
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [note, setNote] = useState('');

  const selected = rows.find((r) => r.id === selectedId) || null;
  const listView = !selected;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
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
        setError(listRes.message || 'Unable to load moderation.');
        setRows([]);
      } else {
        setRows(listRes.items || []);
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
    if (!selected || busy) return;
    setBusy(true);
    const res = await keepReviewItem(selected);
    setBusy(false);
    if (res.unauthorized) return router.replace('/login/');
    if (!res.ok) return flash(res.message || 'Unable to keep review.');
    flash('Review kept.');
    setSelectedId(null);
    setRetryKey((k) => k + 1);
  }

  async function onRemoveReview() {
    if (!selected || busy) return;
    setBusy(true);
    const res = await removeReviewItem(selected);
    setBusy(false);
    if (res.unauthorized) return router.replace('/login/');
    if (!res.ok) return flash(res.message || 'Unable to remove review.');
    flash('Review removed.');
    setSelectedId(null);
    setRetryKey((k) => k + 1);
  }

  async function onContentAction(action) {
    if (!selected || busy) return;
    setBusy(true);
    const res = await resolveContentAction(
      selected.sourceId,
      action,
      note || undefined
    );
    setBusy(false);
    if (res.unauthorized) return router.replace('/login/');
    if (!res.ok) return flash(res.message || 'Unable to resolve report.');
    flash(
      action === 'dismiss'
        ? 'Report dismissed.'
        : action === 'warn'
          ? 'User warned.'
          : 'User suspended.'
    );
    setNote('');
    setSelectedId(null);
    setRetryKey((k) => k + 1);
  }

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
        <span
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 22,
          }}
        >
          Booqly
        </span>
        <span
          style={{
            padding: '2px 7px',
            borderRadius: 6,
            background: '#FBE1EC',
            color: '#7A2752',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          ADMIN
        </span>
      </header>

      {listView ? (
        <main
          style={{
            padding: '20px 16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 800,
                fontSize: 26,
              }}
            >
              Moderation
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 14, color: '#4A5468' }}>
              Reports that need a decision
            </p>
          </div>

          <section
            style={{
              background: '#FBE1EC',
              borderRadius: 16,
              padding: '12px 14px',
            }}
          >
            <div style={{ fontSize: 13, color: '#5E2141' }}>Needs review</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#4A1630' }}>
              {formatNumber(summary.needsReview)}
            </div>
          </section>

          {toast ? (
            <div
              role="status"
              style={{
                padding: 12,
                borderRadius: 14,
                background: '#141B2D',
                color: '#FFF',
                fontSize: 14,
              }}
            >
              {toast}
            </div>
          ) : null}
          {error ? (
            <div
              style={{
                padding: 12,
                borderRadius: 14,
                background: '#FBE1EC',
                color: '#7A2752',
              }}
            >
              {error}{' '}
              <button
                onClick={() => setRetryKey((k) => k + 1)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontWeight: 700,
                  color: '#7A2752',
                }}
              >
                Retry
              </button>
            </div>
          ) : null}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 4,
              padding: 4,
              background: '#FFF',
              border: '1px solid #E3E8F0',
              borderRadius: 14,
            }}
          >
            <button
              onClick={() => {
                setTab('reviews');
                setPage(1);
              }}
              style={segStyle(tab === 'reviews')}
            >
              Reviews · {formatNumber(summary.reviewsOpen)}
            </button>
            <button
              onClick={() => {
                setTab('content');
                setPage(1);
              }}
              style={segStyle(tab === 'content')}
            >
              Content · {formatNumber(summary.contentOpen)}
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
            {[
              ['open', 'Needs review'],
              ['done', 'Done'],
              ['all', 'All'],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => {
                  setFilter(id);
                  setPage(1);
                }}
                style={pillStyle(filter === id)}
              >
                {label}
              </button>
            ))}
          </div>

          <section
            style={{
              background: '#FFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              overflow: 'hidden',
            }}
          >
            {loading ? (
              <div style={{ padding: 28, textAlign: 'center', color: '#4A5468' }}>
                Loading…
              </div>
            ) : null}
            {!loading &&
              rows.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    gap: 12,
                    padding: '14px 16px',
                    border: 'none',
                    borderTop: '1px solid #EDF0F5',
                    background: '#FFF',
                    textAlign: 'left',
                    font: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ flexGrow: 1, minWidth: 0 }}>
                    <span
                      style={{ display: 'block', fontSize: 15, fontWeight: 600 }}
                    >
                      {m.title}
                    </span>
                    <span
                      style={{ display: 'block', fontSize: 13, color: '#4A5468' }}
                    >
                      {m.kind === 'review'
                        ? `${m.who} → ${m.about}`
                        : `${m.type} · ${m.who}`}
                    </span>
                  </span>
                  <span
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 6,
                    }}
                  >
                    <span style={statusChipStyle(m.status)}>{m.status}</span>
                    <span style={{ fontSize: 12, color: '#636C7E' }}>
                      {m.age}
                    </span>
                  </span>
                </button>
              ))}
            {!loading && rows.length === 0 ? (
              <div style={{ padding: 28, textAlign: 'center', color: '#4A5468' }}>
                All clear.
              </div>
            ) : null}
          </section>
        </main>
      ) : null}

      {!listView && selected ? (
        <main
          style={{
            padding: '16px 16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <button
            onClick={() => setSelectedId(null)}
            style={{
              alignSelf: 'flex-start',
              border: 'none',
              background: 'transparent',
              fontWeight: 600,
              color: '#2F5A8A',
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            ← All reports
          </button>
          {toast ? (
            <div
              style={{
                padding: 12,
                borderRadius: 14,
                background: '#141B2D',
                color: '#FFF',
              }}
            >
              {toast}
            </div>
          ) : null}
          <section
            style={{
              background: '#FFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                {selected.title}
              </h2>
              <span style={statusChipStyle(selected.status)}>
                {selected.status}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
              {selected.text}
            </p>
            <div style={{ fontSize: 14 }}>
              <strong>Why: </strong>
              {selected.reason}
            </div>
            {selected.open && selected.kind === 'review' ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  disabled={busy}
                  onClick={onKeep}
                  style={{
                    flex: 1,
                    height: 48,
                    borderRadius: 14,
                    border: '1px solid #3D6698',
                    background: '#FFF',
                    fontWeight: 600,
                    color: '#2F5A8A',
                  }}
                >
                  Keep
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    setConfirm({
                      title: 'Remove review?',
                      text: 'Hide / reject this review.',
                      btn: 'Remove',
                      run: onRemoveReview,
                    })
                  }
                  style={{
                    flex: 1,
                    height: 48,
                    borderRadius: 14,
                    border: '1.5px solid #A8457A',
                    background: '#FFF',
                    fontWeight: 600,
                    color: '#8E2F5F',
                  }}
                >
                  Remove
                </button>
              </div>
            ) : null}
            {selected.open && selected.kind === 'content' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note"
                  style={{
                    height: 44,
                    borderRadius: 12,
                    border: '1px solid #8A94A6',
                    padding: '0 12px',
                    font: 'inherit',
                  }}
                />
                <button
                  disabled={busy}
                  onClick={() => onContentAction('warn')}
                  style={{
                    height: 48,
                    borderRadius: 14,
                    border: 'none',
                    background: '#3D6698',
                    color: '#FFF',
                    fontWeight: 600,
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
                    background: '#FFF',
                    color: '#2F5A8A',
                    fontWeight: 600,
                  }}
                >
                  Dismiss
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    setConfirm({
                      title: 'Suspend user?',
                      text: 'They lose access until unsuspended.',
                      btn: 'Suspend',
                      run: () => onContentAction('suspend'),
                    })
                  }
                  style={{
                    height: 48,
                    borderRadius: 14,
                    border: '1.5px solid #A8457A',
                    background: '#FFF',
                    color: '#8E2F5F',
                    fontWeight: 600,
                  }}
                >
                  Suspend
                </button>
              </div>
            ) : null}
          </section>
        </main>
      ) : null}

      {confirm ? (
        <>
          <div
            onClick={() => setConfirm(null)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              background: 'rgba(20,27,45,0.5)',
            }}
          />
          <section
            style={{
              position: 'absolute',
              zIndex: 21,
              left: 16,
              right: 16,
              top: 200,
              background: '#FFF',
              borderRadius: 24,
              padding: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
              {confirm.title}
            </h2>
            <p style={{ margin: 0, color: '#4A5468' }}>{confirm.text}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                onClick={() => setConfirm(null)}
                style={{
                  height: 48,
                  borderRadius: 12,
                  border: '1px solid #3D6698',
                  background: '#FFF',
                  fontWeight: 600,
                  color: '#2F5A8A',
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
                  background: '#A8457A',
                  color: '#FFF',
                  fontWeight: 600,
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
