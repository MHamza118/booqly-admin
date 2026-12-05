'use client';
/* Generated from the Booqly Admin Panel design (PhoneOverview.dc.html). Edit freely. */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { getAdminSession } from '../../lib/auth';

export default function PhoneOverview() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [retryKey, setRetryKey] = useState(0);
  const [sec, setSec] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [initial, setInitial] = useState('A');

  useEffect(() => {
    const session = getAdminSession();
    const name = session?.user?.name || 'Admin';
    setInitial(name.trim().charAt(0).toUpperCase() || 'A');
  }, []);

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
  const activeSection = sections[sec] || sections[0];
  const bookingSplit = buildBookingSplitView(data?.bookingSplit);
  const purchases = buildPurchasesView(data?.latestPurchases);
  const tickets = buildTicketsView(data?.support?.recentTickets);
  const periodLabel = data?.period?.label || OVERVIEW_PERIODS.find((p) => p.key === period)?.label || 'This month';
  const supportBadge = data?.support?.openTickets || 0;
  const moreBadge =
    (needs?.documentsToVerify || 0) +
    (needs?.reportsToModerate || 0) +
    (needs?.failedPayments || 0) +
    (needs?.stripeIssues || 0);

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: '#F4F6FB', fontFamily: "'Outfit', system-ui, sans-serif", color: '#141B2D' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 5, minHeight: 64, padding: 'env(safe-area-inset-top, 0px) 16px 0', boxSizing: 'border-box', background: '#FFFFFF', borderBottom: '1px solid #E3E8F0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Booqly</span>
        <span style={{ padding: '2px 7px', borderRadius: 6, background: '#FBE1EC', color: '#7A2752', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>ADMIN</span>
        <span style={{ flexGrow: 1 }} />
        <span aria-label="Admin account" style={{ width: 36, height: 36, borderRadius: '50%', background: '#3D6698', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>{initial}</span>
      </header>

      <main style={{ padding: '20px 16px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ flexGrow: 1, margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 26 }}>Overview</h1>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#3A4356' }}>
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
          <p style={{ margin: '2px 0 0', fontSize: 14, color: '#4A5468' }}>{periodLabel}</p>
        </div>

        {error ? (
          <div style={{ borderRadius: 12, background: '#FBE1EC', color: '#7A2752', padding: '12px 14px', fontWeight: 600, fontSize: 14 }}>
            {error}
            <button type="button" onClick={() => setRetryKey((k) => k + 1)} style={{ marginLeft: 10, border: 'none', background: 'transparent', color: '#1F3F66', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Retry
            </button>
          </div>
        ) : null}

        {loading && !data ? (
          <div style={{ padding: 28, textAlign: 'center', color: '#4A5468' }}>Loading overview…</div>
        ) : null}

        {data ? (
          <>
            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: '14px 16px 2px', display: 'flex', flexDirection: 'column', opacity: loading ? 0.65 : 1 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700 }}>Needs attention</h2>
              <AttentionRow href="/verification" count={needs.documentsToVerify} label="documents to verify" />
              <AttentionRow href="/moderation" count={needs.reportsToModerate} label="reports to moderate" />
              <AttentionRow href="/bookings" count={needs.bookingsWithIssues} label="bookings with issues" />
              <AttentionRow href="/payments" count={needs.failedPayments} label="failed payments" />
              <AttentionRow href="/payments" count={needs.stripeIssues} label="pros with Stripe issues" />
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, opacity: loading ? 0.65 : 1 }}>
              <Kpi title="Total users" value={formatNumber(kpis.totalUsers)} sub={`${formatSignedNumber(kpis.usersCreatedInPeriod)} this period`} />
              <Kpi title="Bookings" value={formatNumber(kpis.bookings)} sub={`${formatPercentChange(kpis.bookingsChangePercent)} vs prior`} />
              <Kpi title="Paid subscribers" value={formatNumber(kpis.paidSubscribers)} sub={`+${formatNumber(kpis.freeTrialSubscribers)} on trial`} />
              <section style={{ background: '#E4ECF7', borderRadius: 18, padding: '14px 16px' }}>
                <div style={{ fontSize: 13, color: '#2F5A8A' }}>Subscription revenue</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: '#1F3F66' }}>{formatMoney(kpis.subscriptionRevenueGross)}</div>
                <div style={{ fontSize: 13, color: '#2F5A8A', fontWeight: 600, marginTop: 2 }}>Gross · {formatMoney(kpis.subscriptionRevenueNet)} after fees</div>
              </section>
              <section style={{ gridColumn: 'span 2', background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: '14px 16px' }}>
                <div style={{ fontSize: 13, color: '#4A5468' }}>Booqly fee ({((kpis.commissionRate || 0.015) * 100).toFixed(1)}%)</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{formatMoney(kpis.booqlyFee)}</div>
                <div style={{ fontSize: 13, color: '#2F5A8A', fontWeight: 600, marginTop: 2 }}>From {formatMoney(kpis.bookingGrossPayments)} in bookings</div>
              </section>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>By section</h2>
              <div role="group" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4, padding: 4, background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 14 }}>
                {sections.map((s, i) => {
                  const on = sec === i;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSec(i)}
                      style={{
                        height: 44,
                        border: 'none',
                        borderRadius: 10,
                        font: 'inherit',
                        fontSize: 13,
                        cursor: 'pointer',
                        background: on ? '#3D6698' : 'transparent',
                        color: on ? '#FFFFFF' : '#3A4356',
                        fontWeight: on ? 600 : 500,
                      }}
                    >
                      {s.title}
                    </button>
                  );
                })}
              </div>
              {activeSection ? (
                <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ ...activeSection.dotStyle, width: 10, height: 10 }} />
                    <span style={{ fontSize: 16, fontWeight: 700, flexGrow: 1 }}>{activeSection.title}</span>
                    <span style={{ fontSize: 13, color: '#4A5468' }}>{activeSection.usersLabel}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                    <MiniMetric label={activeSection.bookingsLabel} value={activeSection.bookings} />
                    <MiniMetric label="Paid subscribers" value={activeSection.paid} />
                    <MiniMetric label="Period revenue" value={activeSection.revenue} />
                    <MiniMetric label={activeSection.extraLabel} value={activeSection.extra} />
                  </div>
                </section>
              ) : null}
            </div>

            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{data.bookingSplit?.title || 'Bookings'}</h2>
                <span style={{ fontSize: 13, color: '#4A5468' }}>{formatNumber(data.bookingSplit?.total)}</span>
              </div>
              <div style={{ display: 'flex', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2, background: '#EDF0F5' }}>
                {bookingSplit.map((b, i) => (
                  <div key={i} style={b.segStyle} />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                {bookingSplit.map((b, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={b.dotStyle} />
                    <span>
                      <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{b.label}</span>
                      <span style={{ display: 'block', fontSize: 16, fontWeight: 700 }}>{b.value}</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: '14px 16px 4px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 6 }}>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Latest purchases</h2>
                <Link href="/subscriptions" style={{ fontSize: 14, fontWeight: 600, textDecoration: 'none', color: '#2F5A8A' }}>See all</Link>
              </div>
              {purchases.length === 0 ? (
                <p style={{ margin: '8px 0 12px', fontSize: 14, color: '#4A5468' }}>No subscription purchases yet.</p>
              ) : (
                purchases.map((p) => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderTop: '1px solid #EDF0F5' }}>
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

            <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: '14px 16px 4px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Support</h2>
                <Link href="/support" style={{ fontSize: 14, fontWeight: 600, textDecoration: 'none', color: '#2F5A8A' }}>Open</Link>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                <div style={{ background: '#FBE1EC', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, color: '#5E2141' }}>Open tickets</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#4A1630' }}>{formatNumber(data.support?.openTickets)}</div>
                </div>
                <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, color: '#4A5468' }}>Avg. first reply</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{data.support?.avgFirstReplyLabel || '—'}</div>
                </div>
              </div>
              <div>
                {tickets.length === 0 ? (
                  <p style={{ margin: '4px 0 12px', fontSize: 14, color: '#4A5468' }}>No recent tickets.</p>
                ) : (
                  tickets.map((t) => (
                    <Link key={t.id} href="/support" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderTop: '1px solid #EDF0F5', textDecoration: 'none', color: '#141B2D' }}>
                      <span style={{ flexGrow: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{t.subject}</span>
                        <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>{t.user} · {t.age}</span>
                      </span>
                      <span style={{ ...t.style, fontSize: 13 }}>{t.status}</span>
                    </Link>
                  ))
                )}
              </div>
            </section>
          </>
        ) : null}
      </main>

      <nav aria-label="Admin" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', minHeight: 78, padding: '8px 10px calc(14px + env(safe-area-inset-bottom, 0px))', boxSizing: 'border-box', background: '#FFFFFF', borderTop: '1px solid #E3E8F0', display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
        <TabLink href="/" current label="Overview" icon="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        <TabLink href="/users" label="Users" icon="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
        <TabLink href="/bookings" label="Bookings" icon="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4" />
        <TabLink href="/support" label="Support" icon="M4 5h16v11H9l-5 4z" badge={supportBadge} />
        <TabLink href="/more" label="More" icon="M4 6h16M4 12h16M4 18h16" badge={moreBadge} />
      </nav>
    </div>
  );
}

function Kpi({ title, value, sub }) {
  return (
    <section style={{ background: '#FFFFFF', border: '1px solid #E3E8F0', borderRadius: 18, padding: '14px 16px' }}>
      <div style={{ fontSize: 13, color: '#4A5468' }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: '#141B2D' }}>{value}</div>
      <div style={{ fontSize: 13, color: '#2F5A8A', fontWeight: 600, marginTop: 2 }}>{sub}</div>
    </section>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 12px' }}>
      <div style={{ fontSize: 13, color: '#4A5468' }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function AttentionRow({ href, count, label }) {
  return (
    <Link href={href} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: '1px solid #EDF0F5', textDecoration: 'none', color: '#141B2D' }}>
      <span style={{ minWidth: 34, height: 34, padding: '0 8px', boxSizing: 'border-box', borderRadius: 10, background: count > 0 ? '#FBE1EC' : '#F4F6FB', color: count > 0 ? '#7A2752' : '#4A5468', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {formatNumber(count)}
      </span>
      <span style={{ flexGrow: 1, fontSize: 15, fontWeight: 500 }}>{label}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
    </Link>
  );
}

function TabLink({ href, label, icon, current, badge }) {
  const color = current ? '#2F5A8A' : '#636C7E';
  const weight = current ? 700 : 500;
  return (
    <Link href={href} aria-current={current ? 'page' : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textDecoration: 'none', color, fontSize: 13, fontWeight: weight }}>
      <span style={{ position: 'relative', width: 48, height: 30, borderRadius: 15, background: current ? '#E4ECF7' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ position: 'relative', display: 'flex' }}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
          {badge > 0 ? (
            <span style={{ position: 'absolute', top: -6, right: -12, minWidth: 18, height: 18, padding: '0 5px', boxSizing: 'border-box', borderRadius: 9, background: '#A8457A', border: '2px solid #FFFFFF', color: '#FFFFFF', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {badge > 99 ? '99+' : badge}
            </span>
          ) : null}
        </span>
      </span>
      {label}
    </Link>
  );
}
