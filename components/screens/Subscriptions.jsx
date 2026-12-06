'use client';
/* Subscriptions admin — live /admin/subscriptions data. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import {
  ACTIVITY_FILTERS,
  SUBSCRIPTION_PERIODS,
  actionChipStyle,
  buildPlanGroupsView,
  channelBarColor,
  emptySummary,
  fetchSubscriptionActivity,
  fetchSubscriptionSummary,
  formatMoney,
  formatNumber,
} from '../../lib/subscriptions';

function pillStyle(on) {
  return {
    height: 36,
    padding: '0 14px',
    borderRadius: 999,
    font: 'inherit',
    fontSize: 13,
    cursor: 'pointer',
    border: on ? 'none' : '1px solid #D5DCE7',
    background: on ? '#141B2D' : '#FFFFFF',
    color: on ? '#FFFFFF' : '#141B2D',
    fontWeight: on ? 600 : 500,
  };
}

function pctOrDash(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return `${Math.round(Number(value))}%`;
}

export default function Subscriptions() {
  const router = useRouter();
  const [period, setPeriod] = useState('this_month');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(emptySummary());
  const [activity, setActivity] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [period, filter, limit]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      const [sumRes, actRes] = await Promise.all([
        fetchSubscriptionSummary(period, { signal: controller.signal }),
        fetchSubscriptionActivity(
          { period, filter, page, limit },
          { signal: controller.signal }
        ),
      ]);
      if (cancelled || sumRes.aborted || actRes.aborted) return;
      if (sumRes.unauthorized || actRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!sumRes.ok) {
        setError(sumRes.message || 'Unable to load subscriptions right now. Please try again.');
        setSummary(emptySummary());
      } else {
        setSummary(sumRes.data);
      }
      if (!actRes.ok) {
        if (sumRes.ok) {
          setError(actRes.message || 'Unable to load subscriptions right now. Please try again.');
        }
        setActivity([]);
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalItems: 0,
          itemsPerPage: limit,
        });
      } else {
        setActivity(actRes.items || []);
        setPagination(
          actRes.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
            itemsPerPage: limit,
          }
        );
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [period, filter, page, limit, retryKey, router]);

  const periodLabel =
    summary?.period?.label ||
    SUBSCRIPTION_PERIODS.find((p) => p.key === period)?.label ||
    'This month';
  const kpis = summary?.kpis || emptySummary().kpis;
  const trial = summary?.trialConversion || emptySummary().trialConversion;
  const channels = summary?.billingChannels || [];
  const referral = summary?.referral || emptySummary().referral;
  const groups = buildPlanGroupsView(summary?.planGroups);
  const filterLabel =
    ACTIVITY_FILTERS.find((f) => f.id === filter)?.label || 'All';

  const start =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.itemsPerPage + 1;
  const end = Math.min(
    pagination.currentPage * pagination.itemsPerPage,
    pagination.totalItems
  );

  return (
    <div
      style={{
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
        <AdminSidebar active="subscriptions" />
      </div>

      <main
        style={{
          flex: '999 1 560px',
          minWidth: 0,
          padding: '32px 36px 48px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          maxWidth: 1200,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 12,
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
              Subscriptions
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 15, color: '#4A5468' }}>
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
              {SUBSCRIPTION_PERIODS.map((p) => (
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

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            opacity: loading ? 0.65 : 1,
          }}
        >
          <section
            style={{ background: '#E4ECF7', borderRadius: 16, padding: 20 }}
          >
            <div style={{ fontSize: 14, color: '#2F5A8A' }}>Revenue (gross)</div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                marginTop: 6,
                color: '#1F3F66',
              }}
            >
              {formatMoney(kpis.revenueGross)}
            </div>
            <div style={{ fontSize: 13, color: '#2F5A8A' }}>
              {formatMoney(kpis.revenueNet)} after store fees
            </div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <div style={{ fontSize: 14, color: '#4A5468' }}>Active paid</div>
            <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>
              {formatNumber(kpis.activePaid)}
            </div>
            <div style={{ fontSize: 13, color: '#4A5468', marginTop: 4 }}>
              MRR {formatMoney(kpis.mrr)}
            </div>
          </section>
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <div style={{ fontSize: 14, color: '#4A5468' }}>On free trial</div>
            <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>
              {formatNumber(kpis.onTrial)}
            </div>
          </section>
          <section
            style={{ background: '#FBE1EC', borderRadius: 16, padding: 20 }}
          >
            <div style={{ fontSize: 14, color: '#5E2141' }}>
              Canceled {periodLabel.toLowerCase()}
            </div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                marginTop: 6,
                color: '#4A1630',
              }}
            >
              {formatNumber(kpis.canceledInPeriod)}
            </div>
          </section>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
            opacity: loading ? 0.65 : 1,
          }}
        >
          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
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
              {
                label: 'Solo pros',
                pct: trial.soloPercent,
                color: '#A8457A',
              },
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
                  style={{
                    height: 8,
                    borderRadius: 4,
                    background: '#EEF1F6',
                  }}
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
            <div style={{ fontSize: 12, color: '#4A5468' }}>
              Trials that ended in the last {trial.windowDays || 90} days ·{' '}
              {formatNumber(trial.onTrialNow)} on trial now
            </div>
          </section>

          <section
            style={{
              background: '#FFFFFF',
              border: '1px solid #E3E8F0',
              borderRadius: 16,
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
              borderRadius: 16,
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
                <div style={{ fontSize: 12, color: '#4A5468' }}>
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
                <div style={{ fontSize: 12, color: '#4A5468' }}>
                  Still active at 90 days
                </div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>
                  {pctOrDash(referral.activeAt90DaysPercent)}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#3A4356' }}>
              {referral.upgradedToFullAccessYtd == null ? (
                'Upgrade funnel history is not tracked yet.'
              ) : (
                <>
                  <span style={{ fontWeight: 700, color: '#2F5A8A' }}>
                    {formatNumber(referral.upgradedToFullAccessYtd)}
                  </span>{' '}
                  upgraded to Full access ($4.99) this year
                </>
              )}
            </div>
          </section>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 16,
            alignItems: 'start',
            opacity: loading ? 0.65 : 1,
          }}
        >
          {groups.map((g) => (
            <section
              key={g.key || g.title}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E3E8F0',
                borderRadius: 16,
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  paddingBottom: 10,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                  {g.title}
                </h2>
                <span style={{ fontSize: 13, color: '#4A5468' }}>
                  {g.subscribers} paid
                </span>
              </div>
              {g.plans.map((p) => (
                <div
                  key={p.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 0',
                    borderTop: '1px solid #EDF0F5',
                  }}
                >
                  <span style={{ flexGrow: 1, minWidth: 0 }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 15,
                        fontWeight: 600,
                      }}
                    >
                      {p.name}
                    </span>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 13,
                        color: '#4A5468',
                      }}
                    >
                      {p.priceLabel} · {p.usersLabel}
                      {p.note ? ` · ${p.note}` : ''}
                    </span>
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>
                    {p.revenue}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 4,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: '#F4F6FB',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 600 }}>
                  Total monthly
                </span>
                <span style={{ fontSize: 17, fontWeight: 700 }}>{g.total}</span>
              </div>
            </section>
          ))}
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
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              padding: '18px 22px 12px',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Subscription activity
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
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
          </div>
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
                <tr style={{ textAlign: 'left', color: '#4A5468', fontSize: 12 }}>
                  <th style={{ padding: '10px 22px', fontWeight: 600 }}>
                    DATE &amp; TIME
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>USER</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>
                    WHAT HAPPENED
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>
                    PAID VIA
                  </th>
                  <th
                    style={{
                      padding: '10px 22px 10px 12px',
                      fontWeight: 600,
                      textAlign: 'right',
                    }}
                  >
                    AMOUNT
                  </th>
                </tr>
              </thead>
              <tbody>
                {activity.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        padding: '28px 22px',
                        borderTop: '1px solid #EDF0F5',
                        color: '#4A5468',
                        textAlign: 'center',
                      }}
                    >
                      {loading
                        ? 'Loading…'
                        : filter === 'all'
                          ? 'No subscription activity in this period.'
                          : `No ${filterLabel.toLowerCase()} activity in this period.`}
                    </td>
                  </tr>
                ) : (
                  activity.map((a) => (
                    <tr key={a.id}>
                      <td
                        style={{
                          padding: '12px 22px',
                          borderTop: '1px solid #EDF0F5',
                          color: '#3A4356',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {a.whenLabel}
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderTop: '1px solid #EDF0F5',
                        }}
                      >
                        <span style={{ display: 'block', fontWeight: 600 }}>
                          {a.name}
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 12,
                            color: '#4A5468',
                          }}
                        >
                          {a.type}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderTop: '1px solid #EDF0F5',
                        }}
                      >
                        <span style={actionChipStyle(a.actionKey)}>
                          {a.action}
                        </span>{' '}
                        <span style={{ fontWeight: 600 }}>{a.plan}</span>
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderTop: '1px solid #EDF0F5',
                          color: '#3A4356',
                        }}
                      >
                        {a.via}
                      </td>
                      <td
                        style={{
                          padding: '12px 22px 12px 12px',
                          borderTop: '1px solid #EDF0F5',
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {a.amountLabel}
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
                {start}–{end} of {formatNumber(pagination.totalItems)}{' '}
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
              disabled={pagination.currentPage <= 1}
              aria-label="Previous page"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                border: '1px solid #D5DCE7',
                background:
                  pagination.currentPage <= 1 ? '#F4F6FB' : '#FFFFFF',
                color: pagination.currentPage <= 1 ? '#8A94A6' : '#2F5A8A',
                font: 'inherit',
                fontSize: 16,
                cursor:
                  pagination.currentPage <= 1 ? 'not-allowed' : 'pointer',
              }}
            >
              ‹
            </button>
            <button
              type="button"
              disabled={pagination.currentPage >= pagination.totalPages}
              aria-label="Next page"
              onClick={() =>
                setPage((p) =>
                  Math.min(pagination.totalPages, p + 1)
                )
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
                  pagination.currentPage >= pagination.totalPages
                    ? 'not-allowed'
                    : 'pointer',
                opacity:
                  pagination.currentPage >= pagination.totalPages ? 0.5 : 1,
              }}
            >
              ›
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
