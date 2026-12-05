'use client';
/* Phone Verification admin — live /admin/verification data. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  REJECT_REASONS,
  VERIFICATION_FILTERS,
  approveVerification,
  avatarStyle,
  badgeChipStyle,
  fetchVerificationQueue,
  fetchVerificationSummary,
  formatNumber,
  initialsFromName,
  isImageUrl,
  isPdfUrl,
  rejectVerification,
  requestVerificationUpload,
  statusChipStyle,
} from '../../lib/verification';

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
    flexShrink: 0,
  };
}

export default function PhoneVerification() {
  const router = useRouter();
  const [filter, setFilter] = useState('pending');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({
    pending: 0,
    verifiedThisMonth: 0,
    rejectedThisMonth: 0,
    avgReviewTime: null,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 50,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [shown, setShown] = useState({});
  const [zoom, setZoom] = useState(1);
  const [rot, setRot] = useState(0);
  const [rejecting, setRejecting] = useState(false);
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const selected = rows.find((r) => r.id === selectedId) || null;
  const listView = !selected;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const [listRes, sumRes] = await Promise.all([
        fetchVerificationQueue(
          { page, limit: 50, status: filter },
          { signal: controller.signal }
        ),
        fetchVerificationSummary({ signal: controller.signal }),
      ]);
      if (cancelled || listRes.aborted || sumRes.aborted) return;
      if (listRes.unauthorized || sumRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!listRes.ok) {
        setError(
          listRes.message ||
            'Unable to load verification right now. Please try again.'
        );
        setRows([]);
      } else {
        setRows(listRes.items || []);
        setPagination(
          listRes.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
            itemsPerPage: 50,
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
  }, [page, filter, retryKey, router]);

  useEffect(() => {
    if (selectedId && !rows.some((r) => r.id === selectedId)) {
      setSelectedId(null);
      setRejecting(false);
    }
  }, [rows, selectedId]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  }

  async function runApprove() {
    if (!selected || busy) return;
    setBusy(true);
    const res = await approveVerification(selected.userId, selected.docType);
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to approve this document right now.');
      return;
    }
    flash(`${selected.name} approved.`);
    setRejecting(false);
    setRetryKey((k) => k + 1);
  }

  async function runReject(reason) {
    if (!selected || busy) return;
    setBusy(true);
    const res = await rejectVerification(
      selected.userId,
      selected.docType,
      reason
    );
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to reject this document right now.');
      return;
    }
    flash(`${selected.name} was rejected: ${reason.toLowerCase()}.`);
    setRejecting(false);
    setRetryKey((k) => k + 1);
  }

  async function runAskUpload() {
    if (!selected || busy) return;
    setBusy(true);
    const res = await requestVerificationUpload(
      selected.userId,
      selected.docType
    );
    setBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to request a new upload right now.');
      return;
    }
    flash(`We asked ${selected.name} to upload a new document.`);
    setSelectedId(null);
    setRejecting(false);
    setRetryKey((k) => k + 1);
  }

  const emptyText =
    filter === 'pending'
      ? 'No documents to review. New uploads that need review appear here.'
      : 'Nothing in this filter.';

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
              Verification
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 14, color: '#4A5468' }}>
              Documents to review
            </p>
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
                padding: '12px 14px',
              }}
            >
              <div style={{ fontSize: 13, color: '#5E2141' }}>
                Waiting for review
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#4A1630' }}>
                {formatNumber(summary.pending)}
              </div>
            </section>
            <section
              style={{
                background: '#FFFFFF',
                border: '1px solid #E3E8F0',
                borderRadius: 16,
                padding: '12px 14px',
              }}
            >
              <div style={{ fontSize: 13, color: '#4A5468' }}>
                Verified this month
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {formatNumber(summary.verifiedThisMonth)}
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
                  width: 44,
                  height: 44,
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
                fontSize: 14,
              }}
            >
              {error}{' '}
              <button
                onClick={() => setRetryKey((k) => k + 1)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#7A2752',
                  fontWeight: 700,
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
              gap: 8,
              overflowX: 'auto',
              margin: '0 -16px',
              padding: '0 16px',
            }}
          >
            {VERIFICATION_FILTERS.map((f) => (
              <button
                key={f.id}
                aria-pressed={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                  setPage(1);
                }}
                style={pillStyle(filter === f.id)}
              >
                {f.id === 'pending'
                  ? `${f.label} · ${formatNumber(summary.pending)}`
                  : f.label}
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
            {loading ? (
              <div
                style={{
                  padding: 28,
                  textAlign: 'center',
                  fontSize: 15,
                  color: '#4A5468',
                }}
              >
                Loading…
              </div>
            ) : null}
            {!loading &&
              rows.map((row) => (
                <button
                  key={row.id}
                  onClick={() => {
                    setSelectedId(row.id);
                    setRejecting(false);
                    setZoom(1);
                    setRot(0);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '14px 18px',
                    border: 'none',
                    font: 'inherit',
                    color: 'inherit',
                    cursor: 'pointer',
                    textAlign: 'left',
                    background: '#FFFFFF',
                    borderTop: '1px solid #EDF0F5',
                  }}
                >
                  <span style={avatarStyle(row.role)}>
                    {initialsFromName(row.name)}
                  </span>
                  <span style={{ flexGrow: 1, minWidth: 0 }}>
                    <span
                      style={{ display: 'block', fontSize: 15, fontWeight: 600 }}
                    >
                      {row.name}
                    </span>
                    <span
                      style={{ display: 'block', fontSize: 13, color: '#4A5468' }}
                    >
                      {row.doc} · {row.role}
                    </span>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 13,
                        color: '#7A2752',
                        marginTop: 2,
                      }}
                    >
                      {row.flag}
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
                    <span style={statusChipStyle(row.status)}>{row.status}</span>
                    <span style={{ fontSize: 13, color: '#636C7E' }}>
                      {row.age} ago
                    </span>
                  </span>
                </button>
              ))}
            {!loading && rows.length === 0 ? (
              <div
                style={{
                  padding: '28px 16px',
                  textAlign: 'center',
                  fontSize: 15,
                  color: '#4A5468',
                }}
              >
                {emptyText}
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
            onClick={() => {
              setSelectedId(null);
              setRejecting(false);
            }}
            style={{
              alignSelf: 'flex-start',
              height: 44,
              padding: '0 12px 0 6px',
              border: 'none',
              borderRadius: 10,
              background: 'transparent',
              font: 'inherit',
              fontSize: 15,
              fontWeight: 600,
              color: '#2F5A8A',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
            }}
          >
            ← All documents
          </button>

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
            </div>
          ) : null}

          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={avatarStyle(selected.role)}>
                {initialsFromName(selected.name)}
              </span>
              <span style={{ flexGrow: 1, minWidth: 0 }}>
                <span
                  style={{ display: 'block', fontSize: 18, fontWeight: 700 }}
                >
                  {selected.name}
                </span>
                <span
                  style={{ display: 'block', fontSize: 13, color: '#4A5468' }}
                >
                  {selected.role} · {selected.age} ago
                </span>
              </span>
              <span style={statusChipStyle(selected.status)}>
                {selected.status}
              </span>
            </div>

            <div
              style={{
                background: '#FBE1EC',
                borderRadius: 14,
                padding: '12px 14px',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#4A1630',
                }}
              >
                Needs review
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: 14,
                  lineHeight: 1.45,
                  color: '#5E2141',
                }}
              >
                {selected.flag}
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                height: 190,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #E4ECF7, #F4F6FB)',
                border: '1px solid #B6CAE4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {shown[selected.id] ? (
                isImageUrl(selected.documentUrl) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.documentUrl}
                    alt=""
                    style={{
                      maxWidth: '92%',
                      maxHeight: '92%',
                      objectFit: 'contain',
                      transform: `scale(${zoom}) rotate(${rot}deg)`,
                    }}
                  />
                ) : (
                  <a
                    href={selected.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 600, color: '#2F5A8A' }}
                  >
                    {isPdfUrl(selected.documentUrl)
                      ? 'Open PDF document'
                      : 'Open document'}
                  </a>
                )
              ) : (
                <button
                  onClick={() =>
                    setConfirm({
                      title: `Show ${selected.name}'s document?`,
                      text: 'IDs and licences are private.',
                      btn: 'Show document',
                      run: () =>
                        setShown((s) => ({ ...s, [selected.id]: true })),
                    })
                  }
                  style={{
                    height: 44,
                    padding: '0 16px',
                    borderRadius: 12,
                    border: '1px solid #3D6698',
                    background: '#FFFFFF',
                    font: 'inherit',
                    fontWeight: 600,
                    color: '#2F5A8A',
                    cursor: 'pointer',
                  }}
                >
                  Show document
                </button>
              )}
            </div>

            {shown[selected.id] && isImageUrl(selected.documentUrl) ? (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
                  style={pillStyle(false)}
                >
                  −
                </button>
                <span style={{ alignSelf: 'center', fontSize: 13 }}>
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
                  style={pillStyle(false)}
                >
                  +
                </button>
                <button
                  onClick={() => setRot((r) => (r + 90) % 360)}
                  style={pillStyle(false)}
                >
                  Rotate
                </button>
              </div>
            ) : null}

            <span style={{ fontSize: 13, fontWeight: 600, color: '#2F5A8A' }}>
              {selected.doc} · {selected.docSub}
            </span>

            {(selected.fields || []).map((f) => (
              <div
                key={f.k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontSize: 14,
                }}
              >
                <span style={{ color: '#4A5468' }}>{f.k}</span>
                <span style={{ fontWeight: 600, textAlign: 'right' }}>
                  {f.v}
                </span>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ color: '#4A5468', fontSize: 14 }}>
                Badge if approved
              </span>
              <span style={badgeChipStyle(selected.badgePublic)}>
                {selected.badge}
              </span>
            </div>

            {selected.status === 'Pending' || selected.status === 'Rejected' ? (
              !rejecting ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    disabled={busy}
                    onClick={runApprove}
                    style={{
                      height: 48,
                      borderRadius: 14,
                      border: 'none',
                      background: '#3D6698',
                      font: 'inherit',
                      fontSize: 15,
                      fontWeight: 600,
                      color: '#FFFFFF',
                      cursor: busy ? 'wait' : 'pointer',
                    }}
                  >
                    {busy ? 'Working…' : 'Approve'}
                  </button>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      disabled={busy}
                      onClick={() =>
                        setConfirm({
                          title: `Ask ${selected.name} for a new upload?`,
                          text: 'Clears the current document and notifies them.',
                          btn: 'Ask for new upload',
                          run: runAskUpload,
                        })
                      }
                      style={{
                        flex: 1,
                        height: 48,
                        borderRadius: 14,
                        border: '1px solid #3D6698',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontWeight: 600,
                        color: '#2F5A8A',
                        cursor: 'pointer',
                      }}
                    >
                      Ask for new upload
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => setRejecting(true)}
                      style={{
                        flex: 1,
                        height: 48,
                        borderRadius: 14,
                        border: '1.5px solid #A8457A',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontWeight: 600,
                        color: '#8E2F5F',
                        cursor: 'pointer',
                      }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    padding: 14,
                    borderRadius: 14,
                    border: '1px solid #E8C3D5',
                  }}
                >
                  <span style={{ fontSize: 14, fontWeight: 600 }}>
                    Why are you rejecting it?
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {REJECT_REASONS.map((r) => (
                      <button
                        key={r}
                        disabled={busy}
                        onClick={() => runReject(r)}
                        style={{
                          height: 44,
                          padding: '0 12px',
                          borderRadius: 999,
                          border: '1px solid #E8C3D5',
                          background: '#FBF0F4',
                          font: 'inherit',
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#7A2752',
                          cursor: 'pointer',
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setRejecting(false)}
                    style={{
                      alignSelf: 'flex-start',
                      border: 'none',
                      background: 'transparent',
                      fontWeight: 600,
                      color: '#4A5468',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )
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
              background: 'rgba(20, 27, 45, 0.5)',
            }}
          />
          <section
            role="alertdialog"
            style={{
              position: 'absolute',
              zIndex: 21,
              left: 16,
              right: 16,
              top: 200,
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
                  background: '#3D6698',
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
