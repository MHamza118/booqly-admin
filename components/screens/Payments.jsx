'use client';
/* Payments admin — live /admin/payments data. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import {
  PAYMENT_PERIODS,
  PAYMENT_TABS,
  buildMethodsView,
  buildServicesView,
  downloadCsv,
  fetchCommissionByCategory,
  fetchCommissionByMethod,
  fetchFailedPayments,
  fetchPaymentProblems,
  fetchPaymentSummary,
  fetchPayouts,
  fetchTopClients,
  formatMoney,
  formatNumber,
  statusChipStyle,
  stripeChipStyle,
} from '../../lib/payments';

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

export default function Payments() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [tab, setTab] = useState('failed');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [toast, setToast] = useState('');

  const [summary, setSummary] = useState(null);
  const [methods, setMethods] = useState([]);
  const [services, setServices] = useState([]);
  const [failed, setFailed] = useState([]);
  const [failedPag, setFailedPag] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [payouts, setPayouts] = useState([]);
  const [payoutPag, setPayoutPag] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [spenders, setSpenders] = useState([]);
  const [risky, setRisky] = useState([]);

  useEffect(() => {
    setPage(1);
  }, [period, tab, limit]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const signal = controller.signal;

      const [sumRes, methodRes, catRes] = await Promise.all([
        fetchPaymentSummary(period, { signal }),
        fetchCommissionByMethod(period, { signal }),
        fetchCommissionByCategory(period, { signal }),
      ]);

      if (cancelled) return;
      if (sumRes.aborted || methodRes.aborted || catRes.aborted) return;

      if (sumRes.unauthorized || methodRes.unauthorized || catRes.unauthorized) {
        router.replace('/login/');
        return;
      }

      if (!sumRes.ok) {
        setError(sumRes.message || 'Unable to load payments right now. Please try again.');
        setSummary(null);
      } else {
        setSummary(sumRes.data);
      }

      if (methodRes.ok) {
        setMethods(buildMethodsView(methodRes.data?.breakdown));
      } else {
        setMethods([]);
      }

      if (catRes.ok) {
        setServices(buildServicesView(catRes.data?.breakdown));
      } else {
        setServices([]);
      }

      if (tab === 'failed') {
        const failRes = await fetchFailedPayments(
          { period, page, limit },
          { signal }
        );
        if (cancelled || failRes.aborted) return;
        if (failRes.unauthorized) {
          router.replace('/login/');
          return;
        }
        if (!failRes.ok) {
          if (sumRes.ok) setError(failRes.message || 'Unable to load payments right now. Please try again.');
          setFailed([]);
        } else {
          setFailed(failRes.items || []);
          setFailedPag(failRes.pagination);
        }
      } else if (tab === 'payouts') {
        const payRes = await fetchPayouts({ page, limit }, { signal });
        if (cancelled || payRes.aborted) return;
        if (payRes.unauthorized) {
          router.replace('/login/');
          return;
        }
        if (!payRes.ok) {
          if (sumRes.ok) setError(payRes.message || 'Unable to load payments right now. Please try again.');
          setPayouts([]);
        } else {
          setPayouts(payRes.items || []);
          setPayoutPag(payRes.pagination);
        }
      } else {
        const [topRes, probRes] = await Promise.all([
          fetchTopClients({ period, limit: 10 }, { signal }),
          fetchPaymentProblems({ period, limit: 10 }, { signal }),
        ]);
        if (cancelled || topRes.aborted || probRes.aborted) return;
        if (topRes.unauthorized || probRes.unauthorized) {
          router.replace('/login/');
          return;
        }
        setSpenders(topRes.ok ? topRes.clients : []);
        setRisky(probRes.ok ? probRes.clients : []);
        if ((!topRes.ok || !probRes.ok) && sumRes.ok) {
          setError(
            topRes.message ||
              probRes.message ||
              'Unable to load payments right now. Please try again.'
          );
        }
      }

      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [period, tab, page, limit, retryKey, router]);

  const periodLabel =
    summary?.period?.label ||
    PAYMENT_PERIODS.find((p) => p.key === period)?.label ||
    'This month';

  const volume = summary?.totalGrossPayments || 0;
  const feeTotal = summary?.totalCommission || 0;
  const cashVol = summary?.cashGross || 0;
  const failedCount = summary?.failedPayments || 0;
  const pendingPayouts = summary?.pendingPayoutsAmount || 0;
  const stripeIssues = summary?.stripeIssues || 0;
  const feePct = Math.round((Number(summary?.commissionRate) || 0.015) * 1000) / 10;

  const activePag = tab === 'payouts' ? payoutPag : failedPag;
  const start =
    activePag.totalItems === 0
      ? 0
      : (activePag.currentPage - 1) * activePag.itemsPerPage + 1;
  const end = Math.min(
    activePag.currentPage * activePag.itemsPerPage,
    activePag.totalItems
  );

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  }

  function exportCsv() {
    if (tab === 'failed') {
      downloadCsv(
        `booqly-failed-payments-${period}.csv`,
        ['Date', 'Client', 'Provider', 'Method', 'Reason', 'Amount', 'Status'],
        failed.map((f) => [
          f.whenLabel,
          f.client,
          f.provider,
          f.method,
          f.reason,
          f.amount,
          f.status,
        ])
      );
      flash(`Exported ${failed.length} failed/refunded rows.`);
      return;
    }
    if (tab === 'payouts') {
      downloadCsv(
        `booqly-payouts.csv`,
        ['Provider', 'Type', 'Stripe', 'When', 'Amount', 'Status'],
        payouts.map((p) => [
          p.provider?.name || '',
          p.provider?.type || '',
          p.stripe || '',
          p.whenLabel || '',
          p.amount,
          p.statusLabel || p.status,
        ])
      );
      flash(`Exported ${payouts.length} payout rows.`);
      return;
    }
    downloadCsv(
      `booqly-top-clients-${period}.csv`,
      ['Client', 'Bookings', 'Total spent'],
      spenders.map((c) => [c.name, c.appointments, c.totalSpent])
    );
    flash(`Exported ${spenders.length} top client rows.`);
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
        <AdminSidebar active="payments" />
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
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <div style={{ flexGrow: 1 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 800,
                fontSize: 30,
              }}
            >
              Payments
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 15, color: '#4A5468' }}>
              Booking payments, Booqly’s {feePct}% fee and provider payouts ·{' '}
              {periodLabel}
            </p>
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 14,
              fontWeight: 600,
              color: '#3A4356',
            }}
          >
            <span>Period</span>
            <select
              aria-label="Period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              style={{
                height: 44,
                border: '1px solid #8A94A6',
                borderRadius: 12,
                padding: '0 12px',
                font: 'inherit',
                fontSize: 14,
                fontWeight: 500,
                background: '#FFFFFF',
                color: '#141B2D',
              }}
            >
              {PAYMENT_PERIODS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={exportCsv}
            style={{
              height: 44,
              padding: '0 16px',
              borderRadius: 12,
              border: '1px solid #3D6698',
              background: '#FFFFFF',
              font: 'inherit',
              fontSize: 14,
              fontWeight: 600,
              color: '#2F5A8A',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            Export CSV
          </button>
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

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 16,
            opacity: loading ? 0.65 : 1,
          }}
        >
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: 13, color: '#4A5468' }}>Booking payments</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>
              {formatMoney(volume)}
            </div>
            <div style={{ fontSize: 12, color: '#4A5468' }}>{periodLabel}</div>
          </section>
          <section
            style={{ background: '#E4ECF7', borderRadius: 16, padding: '14px 16px' }}
          >
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>
              Booqly fee ({feePct}%)
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#1F3F66',
              }}
            >
              {formatMoney(feeTotal)}
            </div>
            <div style={{ fontSize: 12, color: '#2F5A8A' }}>
              Not charged on {formatMoney(cashVol)} cash
            </div>
          </section>
          <section
            style={{ background: '#FBE1EC', borderRadius: 16, padding: '14px 16px' }}
          >
            <div style={{ fontSize: 13, color: '#5E2141' }}>Failed payments</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 4,
                color: '#4A1630',
              }}
            >
              {formatNumber(failedCount)}
            </div>
            <div style={{ fontSize: 12, color: '#5E2141' }}>{periodLabel}</div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: 13, color: '#4A5468' }}>Payouts due</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>
              {formatMoney(pendingPayouts)}
            </div>
            <div style={{ fontSize: 12, color: '#7A2752' }}>
              {formatNumber(stripeIssues)} pros have Stripe issues
            </div>
          </section>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'stretch',
            opacity: loading ? 0.65 : 1,
          }}
        >
          <section
            style={{
              flex: '3 1 420px',
              minWidth: 0,
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
              How clients pay
            </h2>
            {methods.length === 0 ? (
              <div style={{ fontSize: 14, color: '#4A5468' }}>
                No paid bookings in this period.
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    height: 12,
                    borderRadius: 6,
                    overflow: 'hidden',
                    gap: 2,
                  }}
                >
                  {methods.map((m) => (
                    <div
                      key={m.method}
                      style={{
                        height: '100%',
                        width: `${Math.max(m.share, 0)}%`,
                        background: m.color,
                        minWidth: m.share > 0 ? 4 : 0,
                      }}
                    />
                  ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {methods.map((m) => (
                    <div
                      key={m.method}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 0',
                        borderTop: '1px solid #EDF0F5',
                        fontSize: 14,
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 3,
                          flexShrink: 0,
                          background: m.color,
                        }}
                      />
                      <span style={{ flexGrow: 1, fontWeight: 500 }}>{m.label}</span>
                      <span
                        style={{ width: 40, textAlign: 'right', color: '#4A5468' }}
                      >
                        {m.shareLabel}
                      </span>
                      <span
                        style={{ width: 82, textAlign: 'right', fontWeight: 600 }}
                      >
                        {m.value}
                      </span>
                      <span
                        style={{
                          width: 86,
                          textAlign: 'right',
                          fontSize: 13,
                          color: '#2F5A8A',
                        }}
                      >
                        {m.fee}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section
            style={{
              flex: '2 1 300px',
              minWidth: 0,
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
              Booqly fee by service
            </h2>
            {services.length === 0 ? (
              <div style={{ fontSize: 14, color: '#4A5468' }}>
                No fee breakdown for this period.
              </div>
            ) : (
              services.map((s) => (
                <div
                  key={s.label}
                  style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 14,
                    }}
                  >
                    <span>{s.label}</span>
                    <span style={{ fontWeight: 600 }}>{s.amount}</span>
                  </div>
                  <div style={{ background: '#EEF1F6', borderRadius: 4 }}>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 4,
                        background: '#5F86B9',
                        width: s.barWidth,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </section>
        </div>

        <section
          style={{
            background: '#FFFFFF',
            border: '1px solid #E3E8F0',
            borderRadius: 16,
            overflow: 'hidden',
            opacity: loading ? 0.65 : 1,
          }}
        >
          <div
            style={{
              padding: '14px 18px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              borderBottom: '1px solid #EDF0F5',
            }}
          >
            <div
              role="group"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 4,
                padding: 4,
                background: '#F4F6FB',
                borderRadius: 14,
                width: 480,
                maxWidth: '100%',
              }}
            >
              {PAYMENT_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={tab === t.id}
                  onClick={() => setTab(t.id)}
                  style={segStyle(tab === t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {tab === 'failed' ? (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    minWidth: 820,
                    borderCollapse: 'collapse',
                    fontSize: 14,
                  }}
                >
                  <thead>
                    <tr
                      style={{ textAlign: 'left', color: '#4A5468', fontSize: 12 }}
                    >
                      <th style={{ padding: '12px 18px', fontWeight: 600 }}>DATE</th>
                      <th style={{ padding: 12, fontWeight: 600 }}>
                        CLIENT → PROVIDER
                      </th>
                      <th style={{ padding: 12, fontWeight: 600 }}>METHOD</th>
                      <th style={{ padding: 12, fontWeight: 600 }}>REASON</th>
                      <th
                        style={{
                          padding: 12,
                          fontWeight: 600,
                          textAlign: 'right',
                        }}
                      >
                        AMOUNT
                      </th>
                      <th style={{ padding: '12px 18px 12px 12px', fontWeight: 600 }}>
                        STATUS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {failed.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          style={{
                            padding: '28px 18px',
                            borderTop: '1px solid #EDF0F5',
                            color: '#4A5468',
                            textAlign: 'center',
                          }}
                        >
                          {loading
                            ? 'Loading…'
                            : 'No failed or refunded payments in this period.'}
                        </td>
                      </tr>
                    ) : (
                      failed.map((f) => (
                        <tr key={f.id}>
                          <td
                            style={{
                              padding: '12px 18px',
                              borderTop: '1px solid #EDF0F5',
                              whiteSpace: 'nowrap',
                              color: '#3A4356',
                            }}
                          >
                            {f.whenLabel}
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                            }}
                          >
                            <span style={{ display: 'block', fontWeight: 600 }}>
                              {f.client}
                            </span>
                            <span
                              style={{
                                display: 'block',
                                fontSize: 12,
                                color: '#4A5468',
                              }}
                            >
                              to {f.provider}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                              color: '#3A4356',
                            }}
                          >
                            {f.method}
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                              color: '#3A4356',
                            }}
                          >
                            {f.reason}
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                              textAlign: 'right',
                              fontWeight: 700,
                            }}
                          >
                            {formatMoney(f.amount)}
                          </td>
                          <td
                            style={{
                              padding: '12px 18px 12px 12px',
                              borderTop: '1px solid #EDF0F5',
                            }}
                          >
                            <span style={statusChipStyle(f.status)}>{f.status}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 20px',
                  borderTop: '1px solid #EDF0F5',
                  fontSize: 14,
                  color: '#3A4356',
                }}
              >
                <span style={{ flexGrow: 1 }}>
                  Showing{' '}
                  <strong>
                    {start}–{end} of {formatNumber(failedPag.totalItems)}{' '}
                    {periodLabel.toLowerCase()}
                  </strong>
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  Rows per page{' '}
                  <select
                    aria-label="Rows per page"
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value) || 25)}
                    style={{
                      height: 36,
                      border: '1px solid #8A94A6',
                      borderRadius: 10,
                      padding: '0 8px',
                      font: 'inherit',
                      fontSize: 14,
                      background: '#FFFFFF',
                    }}
                  >
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </label>
                <button
                  type="button"
                  disabled={failedPag.currentPage <= 1}
                  aria-label="Previous page"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    border: '1px solid #D5DCE7',
                    background: failedPag.currentPage <= 1 ? '#F4F6FB' : '#FFFFFF',
                    color: failedPag.currentPage <= 1 ? '#8A94A6' : '#2F5A8A',
                    font: 'inherit',
                    fontSize: 16,
                    cursor:
                      failedPag.currentPage <= 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  disabled={failedPag.currentPage >= failedPag.totalPages}
                  aria-label="Next page"
                  onClick={() =>
                    setPage((p) => Math.min(failedPag.totalPages, p + 1))
                  }
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    border: '1px solid #3D6698',
                    background: '#FFFFFF',
                    color: '#2F5A8A',
                    font: 'inherit',
                    fontSize: 16,
                    cursor:
                      failedPag.currentPage >= failedPag.totalPages
                        ? 'not-allowed'
                        : 'pointer',
                    opacity:
                      failedPag.currentPage >= failedPag.totalPages ? 0.5 : 1,
                  }}
                >
                  ›
                </button>
              </div>
            </>
          ) : null}

          {tab === 'payouts' ? (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    minWidth: 760,
                    borderCollapse: 'collapse',
                    fontSize: 14,
                  }}
                >
                  <thead>
                    <tr
                      style={{ textAlign: 'left', color: '#4A5468', fontSize: 12 }}
                    >
                      <th style={{ padding: '12px 18px', fontWeight: 600 }}>
                        PROVIDER
                      </th>
                      <th style={{ padding: 12, fontWeight: 600 }}>
                        STRIPE ACCOUNT
                      </th>
                      <th style={{ padding: 12, fontWeight: 600 }}>WHEN</th>
                      <th
                        style={{
                          padding: 12,
                          fontWeight: 600,
                          textAlign: 'right',
                        }}
                      >
                        AMOUNT
                      </th>
                      <th style={{ padding: '12px 18px 12px 12px', fontWeight: 600 }}>
                        PAYOUT
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {payouts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          style={{
                            padding: '28px 18px',
                            borderTop: '1px solid #EDF0F5',
                            color: '#4A5468',
                            textAlign: 'center',
                          }}
                        >
                          {loading ? 'Loading…' : 'No payouts to show yet.'}
                        </td>
                      </tr>
                    ) : (
                      payouts.map((p) => (
                        <tr key={p.id}>
                          <td
                            style={{
                              padding: '12px 18px',
                              borderTop: '1px solid #EDF0F5',
                            }}
                          >
                            <span style={{ display: 'block', fontWeight: 600 }}>
                              {p.provider?.name || 'Provider'}
                            </span>
                            <span
                              style={{
                                display: 'block',
                                fontSize: 12,
                                color: '#4A5468',
                              }}
                            >
                              {p.provider?.type || 'Provider'}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                            }}
                          >
                            <span style={stripeChipStyle(p.stripe || 'Not connected')}>
                              {p.stripe || 'Not connected'}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                              color: '#3A4356',
                            }}
                          >
                            {p.whenLabel}
                          </td>
                          <td
                            style={{
                              padding: 12,
                              borderTop: '1px solid #EDF0F5',
                              textAlign: 'right',
                              fontWeight: 700,
                            }}
                          >
                            {formatMoney(p.amount)}
                          </td>
                          <td
                            style={{
                              padding: '12px 18px 12px 12px',
                              borderTop: '1px solid #EDF0F5',
                            }}
                          >
                            <span
                              style={statusChipStyle(
                                p.statusLabel ||
                                  (p.status === 'paid'
                                    ? 'Paid'
                                    : p.status === 'on_hold'
                                      ? 'On hold'
                                      : 'Pending')
                              )}
                            >
                              {p.statusLabel ||
                                (p.status === 'paid'
                                  ? 'Paid'
                                  : p.status === 'on_hold'
                                    ? 'On hold'
                                    : 'Pending')}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 20px',
                  borderTop: '1px solid #EDF0F5',
                  fontSize: 14,
                  color: '#3A4356',
                }}
              >
                <span style={{ flexGrow: 1 }}>
                  Showing{' '}
                  <strong>
                    {start}–{end} of {formatNumber(payoutPag.totalItems)}
                  </strong>
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  Rows per page{' '}
                  <select
                    aria-label="Rows per page"
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value) || 25)}
                    style={{
                      height: 36,
                      border: '1px solid #8A94A6',
                      borderRadius: 10,
                      padding: '0 8px',
                      font: 'inherit',
                      fontSize: 14,
                      background: '#FFFFFF',
                    }}
                  >
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </label>
                <button
                  type="button"
                  disabled={payoutPag.currentPage <= 1}
                  aria-label="Previous page"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    border: '1px solid #D5DCE7',
                    background: payoutPag.currentPage <= 1 ? '#F4F6FB' : '#FFFFFF',
                    color: payoutPag.currentPage <= 1 ? '#8A94A6' : '#2F5A8A',
                    font: 'inherit',
                    fontSize: 16,
                    cursor:
                      payoutPag.currentPage <= 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  disabled={payoutPag.currentPage >= payoutPag.totalPages}
                  aria-label="Next page"
                  onClick={() =>
                    setPage((p) => Math.min(payoutPag.totalPages, p + 1))
                  }
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    border: '1px solid #3D6698',
                    background: '#FFFFFF',
                    color: '#2F5A8A',
                    font: 'inherit',
                    fontSize: 16,
                    cursor:
                      payoutPag.currentPage >= payoutPag.totalPages
                        ? 'not-allowed'
                        : 'pointer',
                    opacity:
                      payoutPag.currentPage >= payoutPag.totalPages ? 0.5 : 1,
                  }}
                >
                  ›
                </button>
              </div>
            </>
          ) : null}

          {tab === 'clients' ? (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
                padding: '16px 18px',
              }}
            >
              <div
                style={{
                  flex: '1 1 280px',
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>
                  Top spenders {periodLabel.toLowerCase()}
                </h3>
                {spenders.length === 0 ? (
                  <div style={{ fontSize: 14, color: '#4A5468', padding: '12px 0' }}>
                    No paid client activity in this period.
                  </div>
                ) : (
                  spenders.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 0',
                        borderTop: '1px solid #EDF0F5',
                        fontSize: 14,
                      }}
                    >
                      <span style={{ flexGrow: 1 }}>
                        <span style={{ display: 'block', fontWeight: 600 }}>
                          {c.name}
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 12,
                            color: '#4A5468',
                          }}
                        >
                          {formatNumber(c.appointments)} booking
                          {c.appointments === 1 ? '' : 's'}
                        </span>
                      </span>
                      <span style={{ fontWeight: 700 }}>
                        {formatMoney(c.totalSpent)}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div
                style={{
                  flex: '1 1 280px',
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>
                  Payment problems to watch
                </h3>
                {risky.length === 0 ? (
                  <div style={{ fontSize: 14, color: '#4A5468', padding: '12px 0' }}>
                    No failed-payment patterns in this period.
                  </div>
                ) : (
                  risky.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 0',
                        borderTop: '1px solid #EDF0F5',
                        fontSize: 14,
                      }}
                    >
                      <span style={{ flexGrow: 1 }}>
                        <span style={{ display: 'block', fontWeight: 600 }}>
                          {c.name}
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 12,
                            color: '#4A5468',
                          }}
                        >
                          {c.note}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#7A2752',
                          textAlign: 'right',
                        }}
                      >
                        {c.what}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
