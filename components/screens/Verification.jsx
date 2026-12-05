'use client';
/* Verification admin — live /admin/verification data. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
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
  };
}

export default function Verification() {
  const router = useRouter();
  const [filter, setFilter] = useState('pending');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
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
        fetchVerificationQueue(
          { page, limit: 50, status: filter, search },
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
        setError(listRes.message || 'Unable to load verification right now. Please try again.');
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
      if (sumRes.ok) {
        setSummary(sumRes.data);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, filter, search, retryKey, router]);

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
    flash(`${selected.name} approved. ${selected.badge} is now on their profile.`);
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
        <AdminSidebar active="verification" verificationBadge={summary.pending} />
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
            Verification
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 15, color: '#4A5468' }}>
            Documents uploaded and not yet verified — review, approve, or reject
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
            <div style={{ fontSize: 13, color: '#5E2141' }}>Waiting for review</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#4A1630',
              }}
            >
              {formatNumber(summary.pending)}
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
            <div style={{ fontSize: 13, color: '#4A5468' }}>Verified this month</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#141B2D',
              }}
            >
              {formatNumber(summary.verifiedThisMonth)}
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
            <div style={{ fontSize: 13, color: '#4A5468' }}>Rejected this month</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#141B2D',
              }}
            >
              {formatNumber(summary.rejectedThisMonth)}
            </div>
          </section>
          <section
            style={{
              background: '#E4ECF7',
              borderRadius: 16,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>Avg. review time</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#1F3F66',
              }}
            >
              {summary.avgReviewTime || '—'}
            </div>
          </section>
        </div>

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

        {error ? (
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: '#FBE1EC',
              color: '#7A2752',
              fontSize: 14,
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
                borderRadius: 10,
                border: 'none',
                background: '#7A2752',
                color: '#FFFFFF',
                font: 'inherit',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          </div>
        ) : null}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {VERIFICATION_FILTERS.map((f) => {
            const label =
              f.id === 'pending'
                ? `${f.label} · ${formatNumber(summary.pending)}`
                : f.label;
            return (
              <button
                key={f.id}
                aria-pressed={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                  setPage(1);
                  setSelectedId(null);
                  setRejecting(false);
                }}
                style={pillStyle(filter === f.id)}
              >
                {label}
              </button>
            );
          })}
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email"
            style={{
              marginLeft: 'auto',
              height: 40,
              minWidth: 220,
              borderRadius: 12,
              border: '1px solid #D5DCE7',
              padding: '0 12px',
              font: 'inherit',
              fontSize: 14,
            }}
          />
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
              marginTop: -1,
            }}
          >
            {loading ? (
              <div
                style={{
                  padding: '32px 20px',
                  textAlign: 'center',
                  fontSize: 15,
                  color: '#4A5468',
                }}
              >
                Loading verification queue…
              </div>
            ) : null}
            {!loading &&
              rows.map((row) => {
                const active = selectedId === row.id;
                return (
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
                      background: active ? '#F3F7FC' : '#FFFFFF',
                      boxShadow: active ? 'inset 3px 0 0 #5F86B9' : 'none',
                      borderTop: '1px solid #EDF0F5',
                    }}
                  >
                    <span style={avatarStyle(row.role)}>
                      {initialsFromName(row.name)}
                    </span>
                    <span style={{ flexGrow: 1, minWidth: 0 }}>
                      <span
                        style={{
                          display: 'block',
                          fontSize: 15,
                          fontWeight: 600,
                        }}
                      >
                        {row.name}
                      </span>
                      <span
                        style={{
                          display: 'block',
                          fontSize: 13,
                          color: '#4A5468',
                        }}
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
                      <span style={{ fontSize: 12, color: '#636C7E' }}>
                        {row.age} ago
                      </span>
                    </span>
                  </button>
                );
              })}
            {!loading && rows.length === 0 ? (
              <div
                style={{
                  padding: '32px 20px',
                  textAlign: 'center',
                  fontSize: 15,
                  color: '#4A5468',
                }}
              >
                {emptyText}
              </div>
            ) : null}
            {!loading && pagination.totalPages > 1 ? (
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  justifyContent: 'center',
                  padding: 14,
                  borderTop: '1px solid #EDF0F5',
                }}
              >
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  style={pillStyle(false)}
                >
                  Previous
                </button>
                <span style={{ alignSelf: 'center', fontSize: 13, color: '#4A5468' }}>
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  style={pillStyle(false)}
                >
                  Next
                </button>
              </div>
            ) : null}
          </section>

          {selected ? (
            <aside
              aria-label="Document review"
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
                    {selected.role} · updated {selected.age} ago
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
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <span>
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
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div
                  aria-label="Document preview"
                  style={{
                    position: 'relative',
                    height: 220,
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
                        alt={`${selected.name} document`}
                        style={{
                          maxWidth: '92%',
                          maxHeight: '92%',
                          objectFit: 'contain',
                          transform: `scale(${zoom}) rotate(${rot}deg)`,
                          transition: 'transform 0.2s',
                        }}
                      />
                    ) : isPdfUrl(selected.documentUrl) ? (
                      <a
                        href={selected.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: '#2F5A8A',
                        }}
                      >
                        Open PDF document
                      </a>
                    ) : (
                      <a
                        href={selected.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: '#2F5A8A',
                        }}
                      >
                        Open document
                      </a>
                    )
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                        textAlign: 'center',
                        padding: '0 16px',
                      }}
                    >
                      <span style={{ fontSize: 14, color: '#3A4356' }}>
                        Hidden to protect {selected.name}&apos;s privacy
                      </span>
                      <button
                        onClick={() =>
                          setConfirm({
                            title: `Show ${selected.name}'s document?`,
                            text: 'IDs and licences are private. Opening this one is for review only.',
                            btn: 'Show document',
                            run: () =>
                              setShown((s) => ({ ...s, [selected.id]: true })),
                          })
                        }
                        style={{
                          height: 40,
                          padding: '0 16px',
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
                        Show document
                      </button>
                    </div>
                  )}
                </div>
                {shown[selected.id] && isImageUrl(selected.documentUrl) ? (
                  <div
                    role="toolbar"
                    aria-label="Document tools"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <button
                      onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
                      aria-label="Zoom out"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        border: '1px solid #8A94A6',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontSize: 18,
                        color: '#141B2D',
                        cursor: 'pointer',
                      }}
                    >
                      −
                    </button>
                    <span
                      style={{
                        minWidth: 48,
                        textAlign: 'center',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#3A4356',
                      }}
                    >
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
                      aria-label="Zoom in"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        border: '1px solid #8A94A6',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontSize: 18,
                        color: '#141B2D',
                        cursor: 'pointer',
                      }}
                    >
                      +
                    </button>
                    <button
                      onClick={() => setRot((r) => (r + 90) % 360)}
                      style={{
                        height: 40,
                        padding: '0 12px',
                        borderRadius: 10,
                        border: '1px solid #8A94A6',
                        background: '#FFFFFF',
                        font: 'inherit',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#141B2D',
                        cursor: 'pointer',
                      }}
                    >
                      Rotate
                    </button>
                  </div>
                ) : null}
                <span style={{ fontSize: 13, fontWeight: 600, color: '#2F5A8A' }}>
                  {selected.doc} · {selected.docSub}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  fontSize: 14,
                }}
              >
                {(selected.fields || []).map((f) => (
                  <div
                    key={f.k}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <span style={{ color: '#4A5468' }}>{f.k}</span>
                    <span style={{ fontWeight: 600, textAlign: 'right' }}>
                      {f.v}
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                  fontSize: 14,
                }}
              >
                <span style={{ color: '#4A5468' }}>Badge if approved</span>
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
                        opacity: busy ? 0.7 : 1,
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
                            text: 'This clears the current document and notifies them to upload again.',
                            btn: 'Ask for new upload',
                            run: runAskUpload,
                          })
                        }
                        style={{
                          flex: '1 1 0',
                          height: 48,
                          borderRadius: 14,
                          border: '1px solid #3D6698',
                          background: '#FFFFFF',
                          font: 'inherit',
                          fontSize: 14,
                          fontWeight: 600,
                          color: '#2F5A8A',
                          cursor: busy ? 'wait' : 'pointer',
                        }}
                      >
                        Ask for new upload
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => setRejecting(true)}
                        style={{
                          flex: '1 1 0',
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
                            height: 36,
                            padding: '0 12px',
                            borderRadius: 999,
                            border: '1px solid #E8C3D5',
                            background: '#FBF0F4',
                            font: 'inherit',
                            fontSize: 13,
                            fontWeight: 600,
                            color: '#7A2752',
                            cursor: busy ? 'wait' : 'pointer',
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
                        height: 32,
                        padding: 0,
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
                )
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  History
                </h3>
                <span style={{ fontSize: 14, color: '#636C7E' }}>
                  No stored admin review history yet.
                </span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: '#636C7E',
                }}
              >
                Most documents are checked automatically on upload. Items here
                still need a person to approve, reject, or ask for a new file.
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
            aria-modal="true"
            style={{
              position: 'absolute',
              zIndex: 21,
              left: '50%',
              top: 300,
              transform: 'translateX(-50%)',
              width: 440,
              maxWidth: 'calc(100% - 32px)',
              boxSizing: 'border-box',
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
                lineHeight: 1.25,
              }}
            >
              {confirm.title}
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 15,
                lineHeight: 1.5,
                color: '#4A5468',
              }}
            >
              {confirm.text}
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 10,
                marginTop: 2,
              }}
            >
              <button
                onClick={() => setConfirm(null)}
                style={{
                  height: 48,
                  borderRadius: 12,
                  border: '1px solid #3D6698',
                  background: '#FFFFFF',
                  font: 'inherit',
                  fontSize: 15,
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
                  font: 'inherit',
                  fontSize: 15,
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  background: '#3D6698',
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
