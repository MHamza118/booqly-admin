'use client';
/* Generated from the Booqly Admin Panel design (PhonePayments.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: props.tab || 'failed', reminded: {}, retried: {}, toast: '', confirm: null, log: {}, undoSnap: null, period: 'This month' };
  }
  renderVals() {
    const SEG = (on) => 'height: 44px; border: none; border-radius: 10px; font: inherit; font-size: 13px; cursor: pointer; ' + (on ? 'background: #3D6698; color: #FFFFFF; font-weight: 600' : 'background: transparent; color: #3A4356; font-weight: 500');
    const chip = (bg, fg) => 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; white-space: nowrap; background: ' + bg + '; color: ' + fg;

    const ME = 'You (Owner)';
    const flash = (msg, snap) => {
      const id = Date.now() + Math.random();
      this.setState({ toast: msg, toastId: id, undoSnap: snap || null });
      setTimeout(() => { if (this.state.toastId === id) this.setState({ toast: '', undoSnap: null }); }, 6000);
    };
    const ask = (cf) => this.setState({ confirm: cf });
    const addLog = (id, what) => ({ ...(this.state.log || {}), [id]: [{ who: ME, what, when: 'Just now' }, ...((this.state.log || {})[id] || [])] });
    const helperVals = {
      cfOpen: !!this.state.confirm, cf: this.state.confirm || {},
      cfBtnStyle: 'height: 48px; border-radius: 12px; border: none; font: inherit; font-size: 15px; font-weight: 600; color: #FFFFFF; cursor: pointer; background: ' + ((this.state.confirm || {}).danger ? '#A8457A' : '#3D6698'),
      closeConfirm: () => this.setState({ confirm: null }),
      doConfirm: () => { const c = this.state.confirm; this.setState({ confirm: null }); if (c && c.run) c.run(); },
      hasToast: !!this.state.toast, toast: this.state.toast || '', canUndo: !!this.state.undoSnap,
      undo: () => this.setState({ ...(this.state.undoSnap || {}), undoSnap: null, toast: 'Undone. Nothing was changed.', toastId: 0 }),
      closeToast: () => this.setState({ toast: '', undoSnap: null })
    };
    const st = this.state;
    const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const volume = 812400;
    const methods = [
      { label: 'Apple Pay', share: 36, color: '#3D6698' },
      { label: 'Card (Stripe)', share: 30, color: '#5F86B9' },
      { label: 'PayPal', share: 14, color: '#9CB7DC' },
      { label: 'Google Pay', share: 12, color: '#7A8496' },
      { label: 'Cash', share: 8, color: '#E0A3BD', cash: true }
    ].map((m) => {
      const v = volume * m.share / 100;
      return { ...m, value: money(v), fee: m.cash ? 'No fee' : money(v * 0.015) + ' fee', seg: 'height: 100%; width: ' + m.share + '%; background: ' + m.color, dot: 'width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; background: ' + m.color, shareLabel: m.share + '%' };
    });
    const feeTotal = methods.filter((m) => !m.cash).reduce((a, m) => a + volume * m.share / 100 * 0.015, 0);
    const cashVol = volume * 0.08;
    const services = [['Hair', 46], ['Nails', 18], ['Lashes & Brows', 12], ['Makeup', 10], ['Skincare', 8], ['Other', 6]].map(([label, p]) => ({ label, amount: money(feeTotal * p / 100), bar: 'height: 8px; border-radius: 4px; background: #5F86B9; width: ' + (p / 46 * 100).toFixed(0) + '%' }));
    const failedRaw = [
      { id: 'f1', when: 'Nov 29, 6:12 PM', client: 'Renee Jackson', provider: 'Jasmine Cole', amount: 85, method: 'Card •• 3302', status: 'Failed', reason: 'Card declined: not enough funds' },
      { id: 'f2', when: 'Nov 29, 2:40 PM', client: 'Tasha Green', provider: 'Christine (Glow Suites ATL)', amount: 30, method: 'PayPal', status: 'Failed', reason: 'PayPal account needs verifying' },
      { id: 'f3', when: 'Nov 28, 11:05 AM', client: 'Brianna Thomas', provider: 'Jasmine Cole', amount: 45, method: 'Visa •• 4821', status: 'Refunded', reason: 'Duplicate charge (BQ-10482)' },
      { id: 'f4', when: 'Nov 27, 7:30 PM', client: 'Jordan Lee', provider: 'Simone Grant', amount: 60, method: 'Apple Pay', status: 'Failed', reason: 'Payment timed out' },
      { id: 'f5', when: 'Nov 26, 9:15 AM', client: 'Daniela Ruiz', provider: 'Kayla Moore', amount: 20, method: 'Google Pay', status: 'Refunded', reason: 'Provider cancelled: refund allowed by policy' },
      { id: 'f6', when: 'Nov 25, 4:48 PM', client: 'Renee Jackson', provider: 'Simone Grant', amount: 65, method: 'Card •• 3302', status: 'Failed', reason: 'Card declined: not enough funds' }
    ];
    const failed = failedRaw.map((f) => {
      const retried = st.retried[f.id];
      const status = retried ? 'Retry sent' : f.status;
      return { ...f, amountLabel: money(f.amount), status, statusStyle: status === 'Failed' ? chip('#FBE1EC', '#7A2752') : status === 'Refunded' ? chip('#EEF1F6', '#3A4356') : chip('#E4ECF7', '#1F3F66'), canRetry: f.status === 'Failed' && !retried, retry: () => { this.setState({ retried: { ...st.retried, [f.id]: true } }); flash('We asked ' + f.client + ' to update their payment and try again.', { retried: st.retried }); } };
    });
    const payoutsRaw = [
      { id: 'p1', name: 'Glow Suites ATL', type: 'Suite owner', amount: 18420, status: 'Pending', stripe: 'Needs update', when: 'Due Dec 1' },
      { id: 'p2', name: 'Jasmine Cole', type: 'Solo pro', amount: 6240, status: 'Paid', stripe: 'Connected', when: 'Nov 28' },
      { id: 'p3', name: 'Simone Grant', type: 'Solo pro', amount: 3815, status: 'Pending', stripe: 'Connected', when: 'Due Dec 1' },
      { id: 'p4', name: 'Kayla Moore', type: 'Solo pro', amount: 940, status: 'On hold', stripe: 'Not connected', when: 'Waiting for Stripe' },
      { id: 'p5', name: 'Luxe Studio Collective', type: 'Suite owner', amount: 2960, status: 'Pending', stripe: 'Connected', when: 'Due Dec 1' },
      { id: 'p6', name: 'Marcus Hill', type: 'Solo pro', amount: 1275, status: 'On hold', stripe: 'Needs update', when: 'Waiting for Stripe' }
    ];
    const stripeStyle = { Connected: chip('#E4ECF7', '#1F3F66'), 'Needs update': chip('#FBE1EC', '#7A2752'), 'Not connected': chip('#A8457A', '#FFFFFF') };
    const payStyle = { Paid: chip('#3D6698', '#FFFFFF'), Pending: chip('#E4ECF7', '#1F3F66'), 'On hold': chip('#FBE1EC', '#7A2752') };
    const payouts = payoutsRaw.map((p) => ({ ...p, amountLabel: money(p.amount), statusStyle: payStyle[p.status], stripeStyle: stripeStyle[p.stripe], needsStripe: p.stripe !== 'Connected' && !st.reminded[p.id], reminded: !!st.reminded[p.id], remind: () => { this.setState({ reminded: { ...st.reminded, [p.id]: true } }); flash('Reminder sent to ' + p.name + ' to fix their Stripe account.'); } }));
    const spenders = [['Quincy Batson', '$1,250', '4 bookings'], ['Aaliyah Brooks', '$640', '6 bookings'], ['Brianna Thomas', '$410', '5 bookings']].map(([name, spent, n]) => ({ name, spent, n }));
    const risky = [['Renee Jackson', '2 failed payments this week', 'Card keeps declining'], ['Nia Okafor', 'Disputed a deposit', 'No-show on Nov 12'], ['Jordan Lee', '1 failed payment', 'Apple Pay timed out']].map(([name, what, note]) => ({ name, what, note }));
    const tabs = [['failed', 'Failed'], ['payouts', 'Payouts'], ['clients', 'Clients']].map(([id, label]) => ({ label, on: st.tab === id, style: SEG(st.tab === id), pick: () => this.setState({ tab: id }) }));
    return {
      volume: money(volume), feeTotal: money(feeTotal), cashVol: money(cashVol), methods, services,
      failedCount: failedRaw.filter((f) => f.status === 'Failed').length, pendingPayouts: money(payoutsRaw.filter((p) => p.status !== 'Paid').reduce((a, p) => a + p.amount, 0)),
      tabs, showFailed: st.tab === 'failed', showPayouts: st.tab === 'payouts', showClients: st.tab === 'clients',
      failed, payouts, spenders, risky,
      stripeIssues: payoutsRaw.filter((p) => p.stripe !== 'Connected').length,
      ...helperVals, period: st.period, onPeriod: (e) => this.setState({ period: e.target.value }),
      exportCsv: () => flash('Exported ' + (st.tab === 'payouts' ? 'payouts' : st.tab === 'clients' ? 'client payment report' : 'failed and refunded payments') + ' for ' + st.period.toLowerCase() + ' as CSV.')
    };
  }
}

export default function PhonePayments(props) {
  const v = useLogic(Logic, props);
  return (
<div style={{ position: "relative", width: "100%", minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <header style={{ position: "sticky", top: "0", zIndex: "5", minHeight: "64px", padding: "env(safe-area-inset-top, 0px) 16px 0", boxSizing: "border-box", background: "#FFFFFF", borderBottom: "1px solid #E3E8F0", display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "22px" }}>Booqly</span>
    <span style={{ padding: "2px 7px", borderRadius: "6px", background: "#FBE1EC", color: "#7A2752", fontSize: "11px", fontWeight: "700", letterSpacing: "1px" }}>ADMIN</span>
    <span style={{ flexGrow: "1" }}></span>
    <span aria-label="Admin account" style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#3D6698", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600" }}>A</span>
  </header>

  <main style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><div style={{ flexGrow: "1" }}><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Payments</h1><p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>{v.period}</p></div><label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", color: "#3A4356" }}><select aria-label="Period" onChange={v.onPeriod} style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "14px", fontWeight: "500", background: "#FFFFFF", color: "#141B2D" }}><option>This month</option><option>Last 7 days</option><option>Last 30 days</option><option>Last month</option><option>This year</option><option>Custom range…</option></select></label></div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Booking payments</div><div style={{ fontSize: "20px", fontWeight: "700", marginTop: "4px" }}>{v.volume}</div><div style={{ fontSize: "13px", color: "#4A5468" }}>{v.period}</div></section>
      <section style={{ background: "#E4ECF7", borderRadius: "16px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#2F5A8A" }}>Booqly fee (1.5%)</div><div style={{ fontSize: "20px", fontWeight: "700", marginTop: "4px", color: "#1F3F66" }}>{v.feeTotal}</div><div style={{ fontSize: "13px", color: "#2F5A8A" }}>Not charged on {v.cashVol} cash</div></section>
      <section style={{ background: "#FBE1EC", borderRadius: "16px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#5E2141" }}>Failed payments</div><div style={{ fontSize: "20px", fontWeight: "700", marginTop: "4px", color: "#4A1630" }}>{v.failedCount} this week</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Payouts due</div><div style={{ fontSize: "20px", fontWeight: "700", marginTop: "4px" }}>{v.pendingPayouts}</div><div style={{ fontSize: "13px", color: "#7A2752" }}>{v.stripeIssues} pros have Stripe issues</div></section>
    </div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "stretch" }}>
      <section style={{ flex: "3 1 420px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>How clients pay</h2>
        <div style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", gap: "2px" }}>{(v.methods || []).map((m, m__i) => (<React.Fragment key={m__i}><div style={css(m.seg)}></div></React.Fragment>))}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {(v.methods || []).map((m, m__i) => (<React.Fragment key={m__i}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderTop: "1px solid #EDF0F5", fontSize: "14px" }}><span style={css(m.dot)}></span><span style={{ flexGrow: "1", fontWeight: "500", whiteSpace: "nowrap" }}>{m.label} <span style={{ color: "#4A5468", fontWeight: "400" }}>{m.shareLabel}</span></span><span style={{ textAlign: "right" }}><span style={{ display: "block", fontWeight: "600" }}>{m.value}</span><span style={{ display: "block", fontSize: "13px", color: "#2F5A8A" }}>{m.fee}</span></span></div>
          </React.Fragment>))}
        </div>
      </section>
      <section style={{ flex: "2 1 300px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>Booqly fee by service</h2>
        {(v.services || []).map((s, s__i) => (<React.Fragment key={s__i}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>{s.label}</span><span style={{ fontWeight: "600" }}>{s.amount}</span></div><div style={{ background: "#EEF1F6", borderRadius: "4px" }}><div style={css(s.bar)}></div></div></div>
        </React.Fragment>))}
      </section>
    </div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div role="group" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "14px" }}>{(v.tabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
    {v.showFailed ? (<>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {(v.failed || []).map((f, f__i) => (<React.Fragment key={f__i}>
          <div style={{ padding: "14px 0", borderBottom: "1px solid #EDF0F5", display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={css(f.statusStyle)}>{f.status}</span><span style={{ flexGrow: "1", fontSize: "13px", color: "#4A5468" }}>{f.when}</span><span style={{ fontSize: "15px", fontWeight: "700" }}>{f.amountLabel}</span></div>
            <div style={{ fontSize: "15px", fontWeight: "600" }}>{f.client} <span style={{ fontWeight: "400", fontSize: "13px", color: "#4A5468" }}>to {f.provider}</span></div>
            <div style={{ fontSize: "13px", color: "#3A4356" }}>{f.reason} · {f.method}</div>
            {f.canRetry ? (<><button onClick={f.retry} style={{ alignSelf: "flex-start", marginTop: "4px", height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#2F5A8A" }}>Ask to retry</button></>) : null}
          </div>
        </React.Fragment>))}
      </section>
    </>) : null}
    {v.showPayouts ? (<>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {(v.payouts || []).map((p, p__i) => (<React.Fragment key={p__i}>
          <div style={{ padding: "14px 0", borderBottom: "1px solid #EDF0F5", display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ flexGrow: "1" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{p.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{p.type} · {p.when}</span></span><span style={{ fontSize: "15px", fontWeight: "700" }}>{p.amountLabel}</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}><span style={css(p.statusStyle)}>{p.status}</span><span style={css(p.stripeStyle)}>Stripe: {p.stripe}</span><span style={{ flexGrow: "1" }}></span>{p.needsStripe ? (<><button onClick={p.remind} style={{ height: "44px", padding: "0 10px", borderRadius: "8px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#2F5A8A" }}>Remind</button></>) : null}</div>
          </div>
        </React.Fragment>))}
      </section>
    </>) : null}
    {v.showClients ? (<>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px" }}><div style={{ display: "flex", flexWrap: "wrap", gap: "16px", padding: "14px 16px" }}>
          <div style={{ flex: "1 1 280px", minWidth: "0", display: "flex", flexDirection: "column" }}><h3 style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: "700" }}>Top spenders this month</h3>{(v.spenders || []).map((c, c__i) => (<React.Fragment key={c__i}><div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 0", borderTop: "1px solid #EDF0F5", fontSize: "14px" }}><span style={{ flexGrow: "1" }}><span style={{ display: "block", fontWeight: "600" }}>{c.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{c.n}</span></span><span style={{ fontWeight: "700" }}>{c.spent}</span></div></React.Fragment>))}</div>
          <div style={{ flex: "1 1 280px", minWidth: "0", display: "flex", flexDirection: "column" }}><h3 style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: "700" }}>Payment problems to watch</h3>{(v.risky || []).map((c, c__i) => (<React.Fragment key={c__i}><div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 0", borderTop: "1px solid #EDF0F5", fontSize: "14px" }}><span style={{ flexGrow: "1" }}><span style={{ display: "block", fontWeight: "600" }}>{c.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{c.note}</span></span><span style={{ fontSize: "13px", fontWeight: "600", color: "#7A2752", textAlign: "right" }}>{c.what}</span></div></React.Fragment>))}</div>
        </div></section>
    </>) : null}

  </main>
  <nav aria-label="Admin" style={{ position: "sticky", bottom: "0", zIndex: "5", marginTop: "auto", minHeight: "78px", padding: "8px 10px calc(14px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", background: "#FFFFFF", borderTop: "1px solid #E3E8F0", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
    <Link href="/" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path></svg></span></span>Overview</Link>
    <Link href="/users" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"></path></svg></span></span>Users</Link>
    <Link href="/bookings" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>8</span></span></span>Support</Link>
    <Link href="/more" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>16</span></span></span>More</Link>
  </nav>
</div>
  );
}
