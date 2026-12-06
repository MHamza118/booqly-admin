'use client';
/* Phone Payments — live /admin/payments data. */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  PAYMENT_PERIODS,
  PAYMENT_TABS,
  buildMethodsView,
  buildServicesView,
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

export default function PhonePayments() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [tab, setTab] = useState('failed');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  const [summary, setSummary] = useState(null);
  const [methods, setMethods] = useState([]);
  const [services, setServices] = useState([]);
  const [failed, setFailed] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [spenders, setSpenders] = useState([]);
  const [risky, setRisky] = useState([]);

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
        setError(
          sumRes.message ||
            'Unable to load payments right now. Please try again.'
        );
        setSummary(null);
      } else {
        setSummary(sumRes.data);
      }

      setMethods(methodRes.ok ? buildMethodsView(methodRes.data?.breakdown) : []);
      setServices(catRes.ok ? buildServicesView(catRes.data?.breakdown) : []);

      if (tab === 'failed') {
        const failRes = await fetchFailedPayments(
          { period, page: 1, limit: 50 },
          { signal }
        );
        if (cancelled || failRes.aborted) return;
        if (failRes.unauthorized) {
          router.replace('/login/');
          return;
        }
        if (!failRes.ok && sumRes.ok) {
          setError(
            failRes.message ||
              'Unable to load payments right now. Please try again.'
          );
        }
        setFailed(failRes.ok ? failRes.items : []);
      } else if (tab === 'payouts') {
        const payRes = await fetchPayouts({ page: 1, limit: 50 }, { signal });
        if (cancelled || payRes.aborted) return;
        if (payRes.unauthorized) {
          router.replace('/login/');
          return;
        }
        if (!payRes.ok && sumRes.ok) {
          setError(
            payRes.message ||
              'Unable to load payments right now. Please try again.'
          );
        }
        setPayouts(payRes.ok ? payRes.items : []);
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
      }

      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [period, tab, retryKey, router]);

  const periodLabel =
    summary?.period?.label ||
    PAYMENT_PERIODS.find((p) => p.key === period)?.label ||
    'This month';
  const feePct =
    Math.round((Number(summary?.commissionRate) || 0.015) * 1000) / 10;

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
            letterSpacing: 1,
          }}
        >
          ADMIN
        </span>
        <span style={{ flexGrow: 1 }} />
        <span
          aria-label="Admin account"
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: '#3D6698',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          A
        </span>
      </header>

      <main
        style={{
          padding: '20px 16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          opacity: loading ? 0.7 : 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flexGrow: 1 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 800,
                fontSize: 26,
              }}
            >
              Payments
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 14, color: '#4A5468' }}>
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

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 10,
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
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
              {formatMoney(summary?.totalGrossPayments || 0)}
            </div>
            <div style={{ fontSize: 13, color: '#4A5468' }}>{periodLabel}</div>
          </section>
          <section
            style={{ background: '#E4ECF7', borderRadius: 16, padding: '14px 16px' }}
          >
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>
              Booqly fee ({feePct}%)
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                marginTop: 4,
                color: '#1F3F66',
              }}
            >
              {formatMoney(summary?.totalCommission || 0)}
            </div>
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>
              Not charged on {formatMoney(summary?.cashGross || 0)} cash
            </div>
          </section>
          <section
            style={{ background: '#FBE1EC', borderRadius: 16, padding: '14px 16px' }}
          >
            <div style={{ fontSize: 13, color: '#5E2141' }}>Failed payments</div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                marginTop: 4,
                color: '#4A1630',
              }}
            >
              {formatNumber(summary?.failedPayments || 0)}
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
            <div style={{ fontSize: 13, color: '#4A5468' }}>Payouts due</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
              {formatMoney(summary?.pendingPayoutsAmount || 0)}
            </div>
            <div style={{ fontSize: 13, color: '#7A2752' }}>
              {formatNumber(summary?.stripeIssues || 0)} pros have Stripe issues
            </div>
          </section>
        </div>

        <section
          style={{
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
                  <span style={{ flexGrow: 1, fontWeight: 500, whiteSpace: 'nowrap' }}>
                    {m.label}{' '}
                    <span style={{ color: '#4A5468', fontWeight: 400 }}>
                      {m.shareLabel}
                    </span>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontWeight: 600 }}>
                      {m.value}
                    </span>
                    <span style={{ display: 'block', fontSize: 13, color: '#2F5A8A' }}>
                      {m.fee}
                    </span>
                  </span>
                </div>
              ))}
            </>
          )}
        </section>

        <section
          style={{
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

        <div
          role="group"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 4,
            padding: 4,
            background: '#FFFFFF',
            border: '1px solid #E3E8F0',
            borderRadius: 14,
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
              {t.phoneLabel}
            </button>
          ))}
        </div>

        {tab === 'failed' ? (
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '0 16px',
            }}
          >
            {failed.length === 0 ? (
              <div
                style={{
                  padding: '24px 0',
                  textAlign: 'center',
                  fontSize: 14,
                  color: '#4A5468',
                }}
              >
                {loading ? 'Loading…' : 'Nothing here.'}
              </div>
            ) : (
              failed.map((f) => (
                <div
                  key={f.id}
                  style={{
                    padding: '14px 0',
                    borderBottom: '1px solid #EDF0F5',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={statusChipStyle(f.status)}>{f.status}</span>
                    <span style={{ flexGrow: 1, fontSize: 13, color: '#4A5468' }}>
                      {f.whenLabel}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>
                      {formatMoney(f.amount)}
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>
                    {f.client}{' '}
                    <span
                      style={{ fontWeight: 400, fontSize: 13, color: '#4A5468' }}
                    >
                      to {f.provider}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#3A4356' }}>
                    {f.reason} · {f.method}
                  </div>
                </div>
              ))
            )}
          </section>
        ) : null}

        {tab === 'payouts' ? (
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '0 16px',
            }}
          >
            {payouts.length === 0 ? (
              <div
                style={{
                  padding: '24px 0',
                  textAlign: 'center',
                  fontSize: 14,
                  color: '#4A5468',
                }}
              >
                {loading ? 'Loading…' : 'Nothing here.'}
              </div>
            ) : (
              payouts.map((p) => {
                const statusLabel =
                  p.statusLabel ||
                  (p.status === 'paid'
                    ? 'Paid'
                    : p.status === 'on_hold'
                      ? 'On hold'
                      : 'Pending');
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: '14px 0',
                      borderBottom: '1px solid #EDF0F5',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span style={{ flexGrow: 1 }}>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 15,
                            fontWeight: 600,
                          }}
                        >
                          {p.provider?.name || 'Provider'}
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 13,
                            color: '#4A5468',
                          }}
                        >
                          {p.provider?.type || 'Provider'} · {p.whenLabel}
                        </span>
                      </span>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>
                        {formatMoney(p.amount)}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={statusChipStyle(statusLabel)}>
                        {statusLabel}
                      </span>
                      <span style={stripeChipStyle(p.stripe || 'Not connected')}>
                        Stripe: {p.stripe || 'Not connected'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        ) : null}

        {tab === 'clients' ? (
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
                padding: '14px 16px',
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
                  <div style={{ fontSize: 14, color: '#4A5468', padding: '10px 0' }}>
                    No paid client activity.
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
                            fontSize: 13,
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
                  <div style={{ fontSize: 14, color: '#4A5468', padding: '10px 0' }}>
                    No failed-payment patterns.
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
                            fontSize: 13,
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
          </section>
        ) : null}
      </main>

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
          <span
            style={{
              position: 'relative',
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
            </svg>
          </span>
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
          <span
            style={{
              position: 'relative',
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
            </svg>
          </span>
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
          <span
            style={{
              position: 'relative',
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4" />
            </svg>
          </span>
          Bookings
        </Link>
        <Link
          href="/support"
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
          <span
            style={{
              position: 'relative',
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 5h16v11H9l-5 4z" />
            </svg>
          </span>
          Support
        </Link>
        <Link
          href="/more"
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
          <span
            style={{
              position: 'relative',
              width: 48,
              height: 30,
              borderRadius: 15,
              background: '#E4ECF7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </span>
          More
        </Link>
      </nav>
    </div>
  );
}
