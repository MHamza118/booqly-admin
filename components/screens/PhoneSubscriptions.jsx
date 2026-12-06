'use client';
/* Phone Subscriptions — live /admin/subscriptions data. */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ACTIVITY_FILTERS,
  SUBSCRIPTION_PERIODS,
  buildPlanGroupsView,
  channelBarColor,
  emptySummary,
  fetchSubscriptionActivity,
  fetchSubscriptionSummary,
  formatMoney,
  formatNumber,
  phoneActionChipStyle,
} from '../../lib/subscriptions';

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

function pctOrDash(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return `${Math.round(Number(value))}%`;
}

export default function PhoneSubscriptions() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [filter, setFilter] = useState('all');
  const [groupIdx, setGroupIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(emptySummary());
  const [activity, setActivity] = useState([]);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const [sumRes, actRes] = await Promise.all([
        fetchSubscriptionSummary(period, { signal: controller.signal }),
        fetchSubscriptionActivity(
          { period, filter, page: 1, limit: 50 },
          { signal: controller.signal }
        ),
      ]);
      if (cancelled || sumRes.aborted || actRes.aborted) return;
      if (sumRes.unauthorized || actRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!sumRes.ok) {
        setError(
          sumRes.message ||
            'Unable to load subscriptions right now. Please try again.'
        );
        setSummary(emptySummary());
      } else {
        setSummary(sumRes.data);
      }
      if (!actRes.ok) {
        if (sumRes.ok) {
          setError(
            actRes.message ||
              'Unable to load subscriptions right now. Please try again.'
          );
        }
        setActivity([]);
      } else {
        setActivity(actRes.items || []);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [period, filter, retryKey, router]);

  const periodLabel =
    summary?.period?.label ||
    SUBSCRIPTION_PERIODS.find((p) => p.key === period)?.label ||
    'This month';
  const kpis = summary?.kpis || emptySummary().kpis;
  const trial = summary?.trialConversion || emptySummary().trialConversion;
  const channels = summary?.billingChannels || [];
  const referral = summary?.referral || emptySummary().referral;
  const groups = buildPlanGroupsView(summary?.planGroups);
  const safeGroupIdx = Math.min(groupIdx, Math.max(0, groups.length - 1));
  const group = groups[safeGroupIdx] || {
    title: 'Plans',
    plans: [],
    total: '$0',
    subscribers: '0',
  };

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
          gap: 18,
          opacity: loading ? 0.7 : 1,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1
              style={{
                flexGrow: 1,
                margin: 0,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 800,
                fontSize: 26,
              }}
            >
              Subscriptions
            </h1>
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
                {SUBSCRIPTION_PERIODS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p style={{ margin: '2px 0 0', fontSize: 14, color: '#4A5468' }}>
            {periodLabel}
          </p>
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
            style={{ background: '#E4ECF7', borderRadius: 18, padding: '14px 16px' }}
          >
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>Revenue (gross)</div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                marginTop: 4,
                color: '#1F3F66',
              }}
            >
              {formatMoney(kpis.revenueGross)}
            </div>
            <div style={{ fontSize: 13, color: '#2F5A8A', marginTop: 2 }}>
              {formatMoney(kpis.revenueNet)} after store fees
            </div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: 13, color: '#4A5468' }}>Active paid</div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
              {formatNumber(kpis.activePaid)}
            </div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: 13, color: '#4A5468' }}>On free trial</div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                marginTop: 4,
                color: '#141B2D',
              }}
            >
              {formatNumber(kpis.onTrial)}
            </div>
          </section>
          <section
            style={{ background: '#FBE1EC', borderRadius: 18, padding: '14px 16px' }}
          >
            <div style={{ fontSize: 13, color: '#5E2141' }}>Canceled</div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                marginTop: 4,
                color: '#4A1630',
              }}
            >
              {formatNumber(kpis.canceledInPeriod)}
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              Free trial → paid
            </h2>
            {[
              { label: 'Solo pros', pct: trial.soloPercent, color: '#A8457A' },
              {
                label: 'Suite owners',
                pct: trial.suitePercent,
                color: '#3D6698',
              },
            ].map((row) => (
              <div
                key={row.label}
                style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 14,
                  }}
                >
                  <span>{row.label}</span>
                  <span style={{ fontWeight: 700 }}>{pctOrDash(row.pct)}</span>
                </div>
                <div
                  style={{ height: 8, borderRadius: 4, background: '#EEF1F6' }}
                >
                  <div
                    style={{
                      height: 8,
                      width: `${Math.max(0, Math.min(100, Number(row.pct) || 0))}%`,
                      borderRadius: 4,
                      background: row.color,
                    }}
                  />
                </div>
              </div>
            ))}
            <div style={{ fontSize: 13, color: '#4A5468' }}>
              Trials that ended in the last {trial.windowDays || 90} days ·{' '}
              {formatNumber(trial.onTrialNow)} on trial now
            </div>
          </section>

          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              Where plans are billed
            </h2>
            {channels.length === 0 ? (
              <div style={{ fontSize: 14, color: '#4A5468' }}>
                No active paid store billing yet.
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
                  {channels.map((c, i) => (
                    <div
                      key={c.channel}
                      style={{
                        width: `${Math.max(c.percent || 0, 0)}%`,
                        background: channelBarColor(c.channel, i),
                        minWidth: c.percent > 0 ? 4 : 0,
                      }}
                    />
                  ))}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 14,
                  }}
                >
                  {channels.map((c, i) => (
                    <div
                      key={c.channel}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 3,
                          background: channelBarColor(c.channel, i),
                        }}
                      />
                      <span style={{ flexGrow: 1 }}>
                        {c.label} · {c.percent}%
                      </span>
                      <span style={{ fontWeight: 600 }}>
                        {formatMoney(c.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              Referral plan (free)
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 8,
              }}
            >
              <div
                style={{
                  background: '#F4F6FB',
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div style={{ fontSize: 13, color: '#4A5468' }}>
                  Clients on it
                </div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>
                  {formatNumber(referral.clientsOnPlan)}
                </div>
              </div>
              <div
                style={{
                  background: '#F4F6FB',
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div style={{ fontSize: 13, color: '#4A5468' }}>
                  Still active at 90 days
                </div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>
                  {pctOrDash(referral.activeAt90DaysPercent)}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#3A4356' }}>
              {referral.upgradedToFullAccessYtd == null
                ? 'Upgrade funnel history is not tracked yet.'
                : `${formatNumber(referral.upgradedToFullAccessYtd)} upgraded to Full access ($4.99) this year`}
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Plans</h2>
          <div
            role="group"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.max(groups.length, 1)}, minmax(0, 1fr))`,
              gap: 4,
              padding: 4,
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 14,
            }}
          >
            {groups.map((g, i) => (
              <button
                key={g.key || g.title}
                type="button"
                aria-pressed={safeGroupIdx === i}
                onClick={() => setGroupIdx(i)}
                style={segStyle(safeGroupIdx === i)}
              >
                {g.title}
              </button>
            ))}
          </div>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '4px 16px 14px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {(group.plans || []).map((p) => (
              <div
                key={p.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 0',
                  borderBottom: '1px solid #EDF0F5',
                }}
              >
                <span style={{ flexGrow: 1, minWidth: 0 }}>
                  <span
                    style={{ display: 'block', fontSize: 15, fontWeight: 600 }}
                  >
                    {p.name}
                  </span>
                  <span
                    style={{ display: 'block', fontSize: 13, color: '#4A5468' }}
                  >
                    {p.priceLabel} · {p.usersLabel}
                  </span>
                </span>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{p.revenue}</span>
              </div>
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 12,
                padding: '12px 14px',
                borderRadius: 12,
                background: '#F4F6FB',
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600 }}>
                Total monthly · {group.subscribers} paid
              </span>
              <span style={{ fontSize: 16, fontWeight: 700 }}>{group.total}</span>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Activity</h2>
          <div
            style={{
              display: 'flex',
              gap: 8,
              overflowX: 'auto',
              margin: '0 -16px',
              padding: '0 16px',
            }}
          >
            {ACTIVITY_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                style={pillStyle(filter === f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 18,
              padding: '0 16px',
            }}
          >
            {activity.length === 0 ? (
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
              activity.map((a, i) => (
                <div
                  key={a.id}
                  style={{
                    padding: '14px 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    borderTop: i ? '1px solid #EDF0F5' : 'none',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={phoneActionChipStyle(a.actionKey)}>
                      {a.action}
                    </span>
                    <span style={{ flexGrow: 1 }} />
                    <span style={{ fontSize: 15, fontWeight: 700 }}>
                      {a.amountLabel}
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>
                    {a.name}{' '}
                    <span
                      style={{
                        fontWeight: 400,
                        fontSize: 13,
                        color: '#4A5468',
                      }}
                    >
                      · {a.type}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#4A5468' }}>
                    {[a.plan, a.via === '—' ? '' : a.via, a.whenLabel]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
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
