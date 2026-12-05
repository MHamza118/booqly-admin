'use client';
/* Generated from the Booqly Admin Panel design (Main.dc.html). Edit freely. */
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import {
  OVERVIEW_PERIODS,
  buildBookingSplitView,
  buildPurchasesView,
  buildSectionsView,
  buildTicketsView,
  fetchOverview,
  formatMoney,
  formatNumber,
  formatPercentChange,
  formatSignedNumber,
} from '../../lib/overview';

export default function Overview() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [retryKey, setRetryKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchOverview(period, { signal: controller.signal });
        if (cancelled || result.aborted) return;
        if (result.unauthorized) {
          router.replace('/login/');
          return;
        }
        if (!result.ok) {
          setError(result.message || 'Unable to load overview right now. Please try again.');
          setData(null);
          return;
        }
        setData(result.data);
      } catch {
        if (!cancelled) {
          setError('Unable to load overview right now. Please try again.');
          setData(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [period, retryKey, router]);

  const kpis = data?.kpis;
  const needs = data?.needsAttention;
  const sections = buildSectionsView(data?.sections);
  const bookingSplit = buildBookingSplitView(data?.bookingSplit);
  const purchases = buildPurchasesView(data?.latestPurchases);
  const tickets = buildTicketsView(data?.support?.recentTickets);
  const periodLabel = data?.period?.label || OVERVIEW_PERIODS.find((p) => p.key === period)?.label || 'This month';
  const attentionTotal =
    (needs?.documentsToVerify || 0) +
    (needs?.reportsToModerate || 0) +
    (needs?.bookingsWithIssues || 0) +
    (needs?.failedPayments || 0) +
    (needs?.stripeIssues || 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexWrap: 'wrap', background: '#F4F6FB', fontFamily: "'Outfit', system-ui, sans-serif", color: '#141B2D' }}>
      <div className="adm-side" style={{ flex: '0 0 240px', background: '#FFFFFF', borderRight: '1px solid #E3E8F0' }}>
        <AdminSidebar active="overview" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '32px 36px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1200 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <div style={{ flexGrow: 1 }}>
            <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 30 }}>Overview</h1>
            <p style={{ margin: '4px 0 0', fontSize: 15, color: '#4A5468' }}>
              {periodLabel} · compared with the period before
            </p>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#3A4356' }}>
            <span>Period</span>
            <select
              aria-label="Period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              style={{ height: 44, border: '1px solid #8A94A6', borderRadius: 12, padding: '0 12px', font: 'inherit', fontSize: 14, fontWeight: 500, background: '#FFFFFF', color: '#141B2D' }}
            >
              {OVERVIEW_PERIODS.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </label>
        </div>

        {error ? (
          <div style={{ borderRadius: 12, background: '#FBE1EC', color: '#7A2752', padding: '12px 14px', fontWeight: 600, fontSize: 14 }}>
            {error}
            <button
              type="button"
              onClick={() => setRetryKey((k) => k + 1)}
              style={{ marginLeft: 12, border: 'none', background: 'transparent', color: '#1F3F66', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Retry
            </button>
          </div>
        ) : null}

        {loading && !data ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#4A5468', fontWeight: 500 }}>Loading overview…</div>
        ) : null}

        {data ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, opacity: loading ? 0.65 : 1 }}>
              <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, color: '#4A5468' }}>Total users</div>
                <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>{formatNumber(kpis.totalUsers)}</div>
                <div style={{ fontSize: 13, color: '#2F5A8A', fontWeight: 600 }}>
                  {formatSignedNumber(kpis.usersCreatedInPeriod)} this period
                </div>
              </section>
              <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, color: '#4A5468' }}>Bookings</div>
                <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>{formatNumber(kpis.bookings)}</div>
                <div style={{ fontSize: 13, color: '#2F5A8A', fontWeight: 600 }}>
                  {formatPercentChange(kpis.bookingsChangePercent)} vs prior period
                </div>
              </section>
              <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, color: '#4A5468' }}>Paid subscribers</div>
                <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>{formatNumber(kpis.paidSubscribers)}</div>
                <div style={{ fontSize: 13, color: '#4A5468' }}>
                  + {formatNumber(kpis.freeTrialSubscribers)} on free trial
                </div>
              </section>
              <section style={{ background: '#E4ECF7', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, color: '#2F5A8A' }}>Subscription revenue (gross)</div>
                <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6, color: '#1F3F66' }}>{formatMoney(kpis.subscriptionRevenueGross)}</div>
                <div style={{ fontSize: 13, color: '#2F5A8A' }}>{formatMoney(kpis.subscriptionRevenueNet)} after store fees</div>
              </section>
              <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, color: '#4A5468' }}>Booqly fee ({((kpis.commissionRate || 0.015) * 100).toFixed(1)}%)</div>
                <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>{formatMoney(kpis.booqlyFee)}</div>
                <div style={{ fontSize: 13, color: '#2F5A8A', fontWeight: 600 }}>
                  From {formatMoney(kpis.bookingGrossPayments)} in bookings
                </div>
              </section>
            </div>

            <div>
              <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Needs attention</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
                <AttentionChip href="/verification" count={needs.documentsToVerify} label="documents to verify" />
                <AttentionChip href="/moderation" count={needs.reportsToModerate} label="reports to moderate" />
                <AttentionChip href="/bookings" count={needs.bookingsWithIssues} label="bookings with issues" />
                <AttentionChip href="/payments" count={needs.failedPayments} label="failed payments" />
                <AttentionChip href="/payments" count={needs.stripeIssues} label="pros with Stripe issues" />
              </div>
              {attentionTotal === 0 ? (
                <p style={{ margin: '10px 0 0', fontSize: 13, color: '#4A5468' }}>Nothing needs attention right now.</p>
              ) : null}
            </div>

            <div>
              <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>By section</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {sections.map((s) => (
                  <section key={s.key} style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={s.dotStyle} />
                      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, flexGrow: 1 }}>{s.title}</h3>
                      <span style={{ fontSize: 13, color: '#4A5468' }}>{s.usersLabel}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                      <Metric label={s.bookingsLabel} value={s.bookings} />
                      <Metric label="Paid subscribers" value={s.paid} />
                      <Metric label="Period revenue" value={s.revenue} />
                      <Metric label={s.extraLabel} value={s.extra} />
                    </div>
                  </section>
                ))}
              </div>
            </div>

            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{data.bookingSplit?.title || 'Bookings'}</h2>
                <span style={{ fontSize: 13, color: '#4A5468' }}>{formatNumber(data.bookingSplit?.total)} total</span>
              </div>
              <div style={{ display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', gap: 2, background: '#EDF0F5' }}>
                {bookingSplit.map((b, i) => (
                  <div key={i} style={b.segStyle} />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                {bookingSplit.map((b, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={b.dotStyle} />
                    <span>
                      <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{b.label}</span>
                      <span style={{ display: 'block', fontSize: 18, fontWeight: 700 }}>{b.value}</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
              <section style={{ flex: '3 1 460px', minWidth: 0, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: '18px 22px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Latest subscription purchases</h2>
                  <Link href="/subscriptions" style={{ fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>See all</Link>
                </div>
                {purchases.length === 0 ? (
                  <p style={{ margin: '12px 0', fontSize: 14, color: '#4A5468' }}>No subscription purchases yet.</p>
                ) : (
                  purchases.map((p) => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderTop: '1px solid #EDF0F5' }}>
                      <span style={p.avStyle}>{p.ini}</span>
                      <span style={{ flexGrow: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{p.name}</span>
                        <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{p.action} {p.plan} · {p.when}</span>
                      </span>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>{p.amount}</span>
                    </div>
                  ))
                )}
              </section>

              <section style={{ flex: '2 1 320px', minWidth: 0, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 16, padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Support</h2>
                  <Link href="/support" style={{ fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>Open support</Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                  <div style={{ background: '#FBE1EC', borderRadius: 12, padding: 12 }}>
                    <div style={{ fontSize: 12, color: '#5E2141' }}>Open tickets</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#4A1630' }}>{formatNumber(data.support?.openTickets)}</div>
                  </div>
                  <div style={{ background: '#F4F6FB', borderRadius: 12, padding: 12 }}>
                    <div style={{ fontSize: 12, color: '#4A5468' }}>Avg. first reply</div>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{data.support?.avgFirstReplyLabel || '—'}</div>
                  </div>
                </div>
                {tickets.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 14, color: '#4A5468' }}>No recent tickets.</p>
                ) : (
                  tickets.map((t) => (
                    <Link key={t.id} href="/support" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderTop: '1px solid #EDF0F5', textDecoration: 'none', color: '#141B2D' }}>
                      <span style={{ flexGrow: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{t.subject}</span>
                        <span style={{ display: 'block', fontSize: 12, color: '#4A5468' }}>{t.user} · {t.age}</span>
                      </span>
                      <span style={t.style}>{t.status}</span>
                    </Link>
                  ))
                )}
              </section>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={{ background: '#F4F6FB', borderRadius: 12, padding: 12 }}>
      <div style={{ fontSize: 12, color: '#4A5468' }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function AttentionChip({ href, count, label }) {
  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 16px',
        borderRadius: 14,
        background: '#FFFFFF',
        border: '1px solid #E3E8F0',
        textDecoration: 'none',
        color: '#141B2D',
      }}
    >
      <span
        style={{
          minWidth: 40,
          height: 40,
          padding: '0 8px',
          boxSizing: 'border-box',
          borderRadius: 12,
          background: count > 0 ? '#FBE1EC' : '#F4F6FB',
          color: count > 0 ? '#7A2752' : '#4A5468',
          fontSize: 18,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {formatNumber(count)}
      </span>
      <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>{label}</span>
    </Link>
  );
}
