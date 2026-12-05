'use client';
/* Generated from the Booqly Admin Panel design (PhoneBookings.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { filter: 'all', q: '', sel: props.booking || null, refunded: {}, cancelled: {}, resolved: {}, asked: {}, toast: '', confirm: null, log: {}, undoSnap: null, sortKey: 'date', sortDir: 'desc', period: 'This month' };
  }
  renderVals() {
    const PILL = (on) => 'flex-shrink: 0; height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; ' + (on ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500');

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
    const raw = [
      { id: 'BQ-10482', baseLog: [['Sara (Billing)', 'linked the support ticket and checked Stripe', 'Nov 18, 9:52 AM']], policy: 'Deposit refundable up to 24h before', refundOk: true, client: 'Brianna Thomas', clientType: 'Client', clientEmail: 'brianna.t@example.com', provider: 'Jasmine Cole', providerType: 'Solo pro', service: 'Silk press', date: 'Nov 14, 2026', time: '10:00 AM', dur: '1 hr 30 min', price: 45, deposit: 15, paid: 90, method: 'Visa •• 4821', source: 'App', status: 'Completed',
        issue: { kind: 'Payment issue', text: 'Client says she was charged twice for this booking.', ticket: 'Charged twice for one booking', state: 'Open' },
        timeline: [['Nov 10, 4:12 PM', 'Booked in app · $15 deposit paid'], ['Nov 14, 10:02 AM', 'Checked in'], ['Nov 14, 11:35 AM', 'Marked completed · $30 balance charged'], ['Nov 14, 11:35 AM', 'Duplicate charge $45 detected'], ['Nov 18, 9:20 AM', 'Client opened support ticket']] },
      { id: 'BQ-10497', policy: 'Deposit refundable up to 48h before', refundOk: true, client: 'Quincy Batson', clientType: 'Client', clientEmail: 'client@example.com', provider: 'Jasmine Cole', providerType: 'Solo pro', service: 'Hair styling', date: 'Dec 2, 2026', time: '2:00 PM', dur: '2 hr 35 min', price: 200, deposit: 50, paid: 50, method: 'Apple Pay', source: 'App', status: 'Upcoming',
        issue: { kind: 'Off-platform payment', text: 'Provider asked the client to pay the $150 balance on Cash App instead of through Booqly.', ticket: null, state: 'Open' },
        timeline: [['Nov 25, 6:40 PM', 'Booked in app · $50 deposit paid'], ['Nov 26, 9:00 AM', 'Provider confirmed'], ['Nov 29, 1:20 PM', 'Client reported a chat message']] },
      { id: 'BQ-10455', baseLog: [['Omar (Support)', 'asked the provider for call records', 'Nov 14, 10:05 AM']], policy: 'Deposits are non-refundable', refundOk: false, client: 'Nia Okafor', clientType: 'Client', clientEmail: 'nia.o@example.com', provider: 'Simone Grant', providerType: 'Solo pro', service: 'Knotless braids', date: 'Nov 12, 2026', time: '9:00 AM', dur: '5 hr', price: 220, deposit: 60, paid: 60, method: 'Mastercard •• 1190', source: 'Web', status: 'No-show',
        issue: { kind: 'Dispute', text: 'Client says she cancelled by phone and wants the $60 deposit back. Provider says no cancellation was received.', ticket: null, state: 'Open' },
        timeline: [['Nov 5, 1:15 PM', 'Booked on web · $60 deposit paid'], ['Nov 12, 9:30 AM', 'Provider marked no-show · deposit kept'], ['Nov 13, 8:05 PM', 'Client reported the booking']] },
      { id: 'BQ-10470', policy: 'No deposit taken', refundOk: false, client: 'Daniela Ruiz', clientType: 'Client', clientEmail: 'daniela.r@example.com', provider: 'Christine (Glow Suites ATL)', providerType: 'Team member', service: 'Gel manicure', date: 'Nov 16, 2026', time: '4:30 PM', dur: '1 hr', price: 55, deposit: 0, paid: 0, method: 'Pay at venue', source: 'App', status: 'Cancelled', issue: null,
        timeline: [['Nov 11, 10:20 AM', 'Booked in app · no deposit'], ['Nov 15, 7:10 PM', 'Cancelled by provider · client notified']] },
      { id: 'BQ-10501', policy: 'Deposit refundable up to 24h before', refundOk: true, client: 'Brianna Thomas', clientType: 'Client', clientEmail: 'brianna.t@example.com', provider: 'Kayla Moore', providerType: 'Solo pro', service: 'Acrylic full set', date: 'Dec 5, 2026', time: '11:00 AM', dur: '2 hr', price: 70, deposit: 20, paid: 20, method: 'Visa •• 4821', source: 'App', status: 'Upcoming', issue: null,
        timeline: [['Nov 27, 3:05 PM', 'Booked in app · $20 deposit paid']] },
      { id: 'BQ-10463', policy: 'No refunds after the service', refundOk: false, client: 'Tasha Green', clientType: 'Client', clientEmail: 'tasha.g@example.com', provider: 'Christine (Glow Suites ATL)', providerType: 'Team member', service: 'Lash extensions', date: 'Nov 15, 2026', time: '1:00 PM', dur: '2 hr', price: 120, deposit: 30, paid: 120, method: 'Cash + deposit', source: 'Web', status: 'Completed',
        issue: { kind: 'Reported', text: 'Client left a 1-star review saying the lashes fell out within 3 days.', ticket: null, state: 'Reviewing' },
        timeline: [['Nov 9, 12:00 PM', 'Booked on web · $30 deposit paid'], ['Nov 15, 3:05 PM', 'Completed · $90 paid in cash'], ['Nov 19, 10:40 AM', '1-star review reported']] },
      { id: 'BQ-10439', policy: 'No refunds after the service', refundOk: false, client: 'Quincy Batson', clientType: 'Client', clientEmail: 'client@example.com', provider: 'Jasmine Cole', providerType: 'Solo pro', service: 'Makeup', date: 'Nov 8, 2026', time: '6:00 PM', dur: '2 hr', price: 1000, deposit: 200, paid: 1000, method: 'PayPal', source: 'App', status: 'Completed', issue: null,
        timeline: [['Oct 30, 2:30 PM', 'Booked in app · $200 deposit paid'], ['Nov 8, 8:05 PM', 'Completed · $800 balance charged'], ['Nov 9, 9:00 AM', 'Client left a 5-star review']] },
      { id: 'BQ-10488', policy: 'Deposit refundable up to 24h before', refundOk: false, client: 'Aaliyah Brooks', clientType: 'Client', clientEmail: 'aaliyah.b@example.com', provider: 'Simone Grant', providerType: 'Solo pro', service: 'Silk press', date: 'Nov 20, 2026', time: '3:00 PM', dur: '1 hr 30 min', price: 65, deposit: 20, paid: 20, method: 'Apple Pay', source: 'App', status: 'Cancelled',
        issue: { kind: 'Refund request', text: 'Client cancelled 3 hours before and asks for the $20 deposit back. Policy: deposits are kept within 24 hours.', ticket: null, state: 'Open' },
        timeline: [['Nov 17, 5:50 PM', 'Booked in app · $20 deposit paid'], ['Nov 20, 12:02 PM', 'Cancelled by client · deposit kept'], ['Nov 20, 12:10 PM', 'Client asked for a refund']] }
    ];
    const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
    const chip = (bg, fg) => 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; white-space: nowrap; background: ' + bg + '; color: ' + fg;
    const statusStyles = { Upcoming: chip('#E4ECF7', '#1F3F66'), Completed: chip('#3D6698', '#FFFFFF'), Cancelled: chip('#EEF1F6', '#3A4356'), 'No-show': chip('#FBE1EC', '#7A2752') };
    const avColors = { Client: '#4A70A3', 'Solo pro': '#A8457A', 'Team member': '#3D6698' };
    const ini = (n) => n.replace(/\(.*\)/, '').trim().split(' ').map((w) => w[0]).slice(0, 2).join('');
    const av = (type, size) => 'width: ' + size + 'px; height: ' + size + 'px; border-radius: 50%; background: ' + avColors[type] + '; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: ' + Math.round(size * 0.36) + 'px; font-weight: 600; flex-shrink: 0';
    const st = this.state;
    const all = raw.map((b) => {
      const issueState = b.issue ? (st.resolved[b.id] ? 'Resolved' : b.issue.state) : null;
      const status = st.cancelled[b.id] ? 'Cancelled' : b.status;
      const refunded = st.refunded[b.id] || 0;
      return { ...b, status, issueState, refunded, hasIssue: !!b.issue && issueState !== 'Resolved' };
    });
    const filterDefs = [['all', 'All'], ['Upcoming', 'Upcoming'], ['Completed', 'Completed'], ['Cancelled', 'Cancelled'], ['No-show', 'No-shows'], ['issue', 'Has issue']];
    const q = (st.q || '').toLowerCase();
    const list = all.filter((b) => (st.filter === 'all' || (st.filter === 'issue' ? b.hasIssue : b.status === st.filter)) && (!q || (b.client + ' ' + b.provider + ' ' + b.id + ' ' + b.service).toLowerCase().includes(q)));
    const decorate = (b) => ({
      ...b,
      clientIni: ini(b.client), providerIni: ini(b.provider),
      clientAv: av(b.clientType, 36), providerAv: av(b.providerType, 36),
      clientAvSm: av(b.clientType, 28),
      priceLabel: money(b.price), depositLabel: b.deposit ? money(b.deposit) : 'None', paidLabel: money(b.paid),
      refundLabel: b.refunded ? '−' + money(b.refunded) : '—',
      statusStyle: statusStyles[b.status],
      issueKind: b.issue ? b.issue.kind : '', issueText: b.issue ? b.issue.text : '',
      issueTicket: b.issue && b.issue.ticket ? b.issue.ticket : '', hasTicket: !!(b.issue && b.issue.ticket),
      issueStateStyle: b.issueState === 'Resolved' ? chip('#E4ECF7', '#1F3F66') : chip('#FFFFFF', '#7A2752'),
      showIssue: !!b.issue, issueOpen: b.hasIssue,
      issueChip: chip('#FBE1EC', '#7A2752'),
      timeline: b.timeline.map((t, i) => ({ when: t[0], what: t[1], dot: 'width: 10px; height: 10px; border-radius: 50%; margin-top: 4px; flex-shrink: 0; background: ' + (i === b.timeline.length - 1 ? '#5F86B9' : '#C9D1DE') })),
      history2: [...((this.state.log || {})[b.id] || []), ...(b.baseLog || []).map((h) => ({ who: h[0], what: h[1], when: h[2] }))], noHist: !(((this.state.log || {})[b.id] || []).length) && !((b.baseLog || []).length),
      openLabel: 'Open booking ' + b.id + ', ' + b.service + ' for ' + b.client,
      pick: () => this.setState({ sel: b.id })
    });
    const counts = { issue: all.filter((b) => b.hasIssue).length };

    const selRaw = all.find((b) => b.id === st.sel);
    const sel = selRaw ? decorate(selRaw) : {};
    const refundAmt = selRaw ? (selRaw.issue && selRaw.issue.kind === 'Payment issue' ? selRaw.price : (selRaw.deposit || selRaw.paid)) : 0;
    const platformError = !!selRaw && !!selRaw.issue && selRaw.issue.kind === 'Payment issue';
    const refundAllowed = !!selRaw && (platformError || selRaw.refundOk);
    const filters = filterDefs.map(([id, label]) => {
      const on = st.filter === id;
      return { label: id === 'issue' ? label + ' · ' + counts.issue : label, on, style: PILL(on), pick: () => this.setState({ filter: id }) };
    });
    const sortBy = (k) => this.setState({ sortKey: k, sortDir: st.sortKey === k && st.sortDir === 'desc' ? 'asc' : 'desc' });
    const sorted = list.slice().sort((a, b) => { const v = st.sortKey === 'paid' ? a.paid - b.paid : Date.parse(a.date) - Date.parse(b.date); return st.sortDir === 'asc' ? v : -v; });
    const ariaSort = (k) => st.sortKey === k ? (st.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    const arrow = (k) => st.sortKey === k ? (st.sortDir === 'asc' ? '↑' : '↓') : '↕';
    return {
      ...helperVals,
      filters, rows: sorted.map(decorate), empty: list.length === 0,
      countLabel: list.length + (list.length === 1 ? ' booking' : ' bookings'),
      pageLabel: list.length ? '1–' + list.length + ' of ' + (st.filter === 'all' && !st.q ? '18,940' : list.length) : '0 results',
      showMore: st.filter === 'all' && !st.q,
      sortDate: () => sortBy('date'), sortPaid: () => sortBy('paid'),
      ariaDate: ariaSort('date'), ariaPaid: ariaSort('paid'), arrowDate: arrow('date'), arrowPaid: arrow('paid'),
      period: st.period, onPeriod: (e) => this.setState({ period: e.target.value }),
      exportCsv: () => flash('Exported ' + list.length + ' bookings (' + st.period.toLowerCase() + ') as CSV.'),
      issueCount: counts.issue,
      sel, hasSel: !!selRaw, listView: !selRaw, detailView: !!selRaw,
      back: () => this.setState({ sel: null }),
      onSearch: (e) => this.setState({ q: e.target.value }),
      canRefund: !!selRaw && selRaw.paid > 0 && !selRaw.refunded && refundAllowed,
      refundBlocked: !!selRaw && selRaw.paid > 0 && !selRaw.refunded && !refundAllowed && !(st.asked || {})[selRaw.id],
      refundAsked: !!selRaw && !!(st.asked || {})[selRaw.id],
      askProvider: () => { if (!selRaw) return; this.setState({ asked: { ...(st.asked || {}), [selRaw.id]: true }, log: addLog(selRaw.id, 'asked ' + selRaw.provider + ' to allow a refund') }); flash('We asked ' + selRaw.provider + ' to approve a refund for ' + selRaw.id + '.'); },
      policyNote: platformError ? 'Booqly charged by mistake, so this is always refundable.' : (selRaw ? selRaw.policy : ''),
      refundBtn: 'Refund ' + money(refundAmt),
      canCancel: !!selRaw && selRaw.status === 'Upcoming' && selRaw.hasIssue,
      canResolve: !!selRaw && selRaw.hasIssue,
      refund: () => selRaw && ask({ title: 'Refund ' + money(refundAmt) + ' to ' + selRaw.client + '?', text: 'It goes back to ' + selRaw.method + ' in 5–10 days and ' + selRaw.client + ' gets an email. A refund can’t be undone.', btn: 'Refund ' + money(refundAmt), run: () => { this.setState({ refunded: { ...this.state.refunded, [selRaw.id]: refundAmt }, log: addLog(selRaw.id, 'refunded ' + money(refundAmt) + ' to ' + selRaw.client) }); flash(money(refundAmt) + ' refunded to ' + selRaw.client + '. Saved in history.'); } }),
      cancel: () => selRaw && ask({ title: 'Cancel ' + selRaw.id + '?', text: selRaw.client + ' and ' + selRaw.provider + ' will be told by email and push. The time slot opens again. This can’t be undone.', btn: 'Cancel booking', danger: true, run: () => { this.setState({ cancelled: { ...this.state.cancelled, [selRaw.id]: true }, log: addLog(selRaw.id, 'cancelled the booking') }); flash(selRaw.id + ' cancelled. Client and provider were notified.'); } }),
      resolve: () => { if (!selRaw) return; const snap = { resolved: st.resolved, log: st.log }; this.setState({ resolved: { ...st.resolved, [selRaw.id]: true }, log: addLog(selRaw.id, 'marked the issue resolved') }); flash('Issue on ' + selRaw.id + ' marked resolved.', snap); }
    };
  }
}

export default function PhoneBookings(props) {
  const v = useLogic(Logic, props);
  return (
<div style={{ position: "relative", width: "100%", minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <header style={{ position: "sticky", top: "0", zIndex: "5", minHeight: "64px", padding: "env(safe-area-inset-top, 0px) 16px 0", boxSizing: "border-box", background: "#FFFFFF", borderBottom: "1px solid #E3E8F0", display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "22px" }}>Booqly</span>
    <span style={{ padding: "2px 7px", borderRadius: "6px", background: "#FBE1EC", color: "#7A2752", fontSize: "11px", fontWeight: "700", letterSpacing: "1px" }}>ADMIN</span>
    <span style={{ flexGrow: "1" }}></span>
    <span aria-label="Admin account" style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#3D6698", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600" }}>A</span>
  </header>

  {v.listView ? (<>
  <main style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><h1 style={{ margin: "0", flexGrow: "1", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Bookings</h1><label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", color: "#3A4356" }}><select aria-label="Period" onChange={v.onPeriod} style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "14px", fontWeight: "500", background: "#FFFFFF", color: "#141B2D" }}><option>This month</option><option>Last 7 days</option><option>Last 30 days</option><option>Last month</option><option>This year</option><option>Custom range…</option></select></label></div>
    <label style={{ height: "48px", background: "#FFFFFF", border: "1px solid #8A94A6", borderRadius: "14px", display: "flex", alignItems: "center", gap: "10px", padding: "0 14px", color: "#4A5468" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
      <input type="search" aria-label="Search bookings" placeholder="Client, provider or booking ID" onInput={v.onSearch} style={{ border: "none", outline: "none", flexGrow: "1", minWidth: "0", font: "inherit", fontSize: "15px", background: "transparent", color: "#141B2D" }} />
    </label>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
      <section style={{ background: "#E4ECF7", borderRadius: "16px", padding: "12px 14px" }}><div style={{ fontSize: "13px", color: "#2F5A8A" }}>Upcoming</div><div style={{ fontSize: "20px", fontWeight: "700", color: "#1F3F66" }}>2,410</div></section>
      <section style={{ background: "#FBE1EC", borderRadius: "16px", padding: "12px 14px" }}><div style={{ fontSize: "13px", color: "#5E2141" }}>With issues</div><div style={{ fontSize: "20px", fontWeight: "700", color: "#4A1630" }}>{v.issueCount} open</div></section>
    </div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>
      {(v.filters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}
    </div>
    <div style={{ fontSize: "13px", color: "#4A5468" }}>{v.countLabel}</div>
    {(v.rows || []).map((b, b__i) => (<React.Fragment key={b__i}>
      <button onClick={b.pick} style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px", font: "inherit", color: "inherit", textAlign: "left", cursor: "pointer", width: "100%" }}>
        <span style={{ display: "flex", alignItems: "flex-start", gap: "8px", width: "100%" }}>
          <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{b.service}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{b.id} · {b.date}, {b.time}</span></span>
          <span style={{ fontSize: "15px", fontWeight: "700" }}>{b.paidLabel}</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", fontSize: "13px" }}>
          <span style={css(b.clientAvSm)}>{b.clientIni}</span>
          <span style={{ flexGrow: "1", minWidth: "0", color: "#3A4356" }}><span style={{ fontWeight: "600", color: "#141B2D" }}>{b.client}</span> with {b.provider}</span>
        </span>
        <span style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}><span style={css(b.statusStyle)}>{b.status}</span>{b.issueOpen ? (<><span style={css(b.issueChip)}>⚠ {b.issueKind}</span></>) : null}</span>
      </button>
    </React.Fragment>))}
    {v.empty ? (<><div style={{ padding: "24px", textAlign: "center", fontSize: "15px", color: "#4A5468" }}>No bookings match your search or filter.</div></>) : null}
    {v.showMore ? (<><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "4px 0 8px" }}><span style={{ fontSize: "13px", color: "#4A5468" }}>Showing 8 of 18,940</span><button style={{ height: "44px", padding: "0 20px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A" }}>Load 25 more</button></div></>) : null}
  </main>
  </>) : null}

  {v.detailView ? (<>
  <main style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <button onClick={v.back} style={{ alignSelf: "flex-start", height: "44px", padding: "0 12px 0 6px", border: "none", borderRadius: "10px", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>All bookings</button>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
          <div style={{ minWidth: "0" }}><div style={{ fontSize: "13px", color: "#4A5468", fontWeight: "600" }}>{v.sel.id}</div><h2 style={{ margin: "2px 0 0", fontSize: "19px", fontWeight: "700" }}>{v.sel.service}</h2><div style={{ marginTop: "2px", fontSize: "14px", color: "#4A5468" }}>{v.sel.date} · {v.sel.time}</div></div>
          <span style={css(v.sel.statusStyle)}>{v.sel.status}</span>
        </div>

        {v.sel.showIssue ? (<>
          <div style={{ background: "#FBE1EC", borderRadius: "14px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7A2752" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v4M12 17h.01"></path></svg><span style={{ fontSize: "15px", fontWeight: "700", color: "#4A1630", flexGrow: "1" }}>{v.sel.issueKind}</span><span style={css(v.sel.issueStateStyle)}>{v.sel.issueState}</span></div>
            <div style={{ fontSize: "14px", lineHeight: "1.5", color: "#5E2141" }}>{v.sel.issueText}</div>
            {v.sel.hasTicket ? (<><Link href="/support" style={{ fontSize: "14px", fontWeight: "600", color: "#7A2752" }}>Support ticket: “{v.sel.issueTicket}” →</Link></>) : null}
          </div>
        </>) : null}

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #E3E8F0", borderRadius: "14px" }}>
            <span style={css(v.sel.clientAv)}>{v.sel.clientIni}</span>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{v.sel.client}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>Client · {v.sel.clientEmail}</span></span>
            <button style={{ height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#2F5A8A" }}>Message</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #E3E8F0", borderRadius: "14px" }}>
            <span style={css(v.sel.providerAv)}>{v.sel.providerIni}</span>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{v.sel.provider}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{v.sel.providerType}</span></span>
            <button style={{ height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#2F5A8A" }}>Message</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Duration</div><div style={{ fontSize: "15px", fontWeight: "700" }}>{v.sel.dur}</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Booked via</div><div style={{ fontSize: "15px", fontWeight: "700" }}>{v.sel.source}</div></div>
        </div>

        <div style={{ background: "#F4F6FB", borderRadius: "14px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px" }}>
          <div style={{ fontSize: "15px", fontWeight: "700" }}>Payment</div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Service price</span><span style={{ fontWeight: "600" }}>{v.sel.priceLabel}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Deposit</span><span style={{ fontWeight: "600" }}>{v.sel.depositLabel}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Total charged</span><span style={{ fontWeight: "700" }}>{v.sel.paidLabel}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Refunded</span><span style={{ fontWeight: "600", color: "#7A2752" }}>{v.sel.refundLabel}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Method</span><span style={{ fontWeight: "600" }}>{v.sel.method}</span></div>
          <div style={{ paddingTop: "8px", borderTop: "1px solid #E3E8F0", fontSize: "13px", lineHeight: "1.45", color: "#4A5468" }}>Refund policy: <span style={{ fontWeight: "600", color: "#141B2D" }}>{v.policyNote}</span></div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ fontSize: "15px", fontWeight: "700" }}>Timeline</div>
          {(v.sel.timeline || []).map((t, t__i) => (<React.Fragment key={t__i}>
            <div style={{ display: "flex", gap: "10px" }}><span style={css(t.dot)}></span><span><span style={{ display: "block", fontSize: "14px", fontWeight: "500" }}>{t.what}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{t.when}</span></span></div>
          </React.Fragment>))}
        </div>


        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>History</h3>
          {(v.sel.history2 || []).map((h, h__i) => (<React.Fragment key={h__i}>
            <div style={{ display: "flex", gap: "10px", fontSize: "14px", lineHeight: "1.4" }}><span style={{ width: "8px", height: "8px", marginTop: "6px", borderRadius: "50%", background: "#8A94A6", flexShrink: "0" }}></span><span><span style={{ display: "block" }}><span style={{ fontWeight: "600" }}>{h.who}</span> {h.what}</span><span style={{ display: "block", fontSize: "13px", color: "#636C7E" }}>{h.when}</span></span></div>
          </React.Fragment>))}
          {v.sel.noHist ? (<><span style={{ fontSize: "14px", color: "#636C7E" }}>No admin actions yet.</span></>) : null}
        </div>
        <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "14px", fontWeight: "600" }}>Admin note</span>
          <textarea rows="2" placeholder="Add a private note about this booking..." style={{ border: "1px solid #8A94A6", borderRadius: "12px", padding: "10px 12px", font: "inherit", fontSize: "14px", resize: "vertical", outline: "none", color: "#141B2D", background: "#FFFFFF" }}></textarea>
        </label>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {v.canResolve ? (<><button onClick={v.resolve} style={{ width: "100%", height: "48px", borderRadius: "14px", border: "none", background: "#3D6698", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer" }}>Mark issue resolved</button></>) : null}
          <div style={{ display: "flex", gap: "8px" }}>
            {v.canRefund ? (<><button onClick={v.refund} style={{ flex: "1 1 0", height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>{v.refundBtn}</button></>) : null}
            {v.refundBlocked ? (<><button onClick={v.askProvider} style={{ flex: "1 1 0", height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Ask provider to allow refund</button></>) : null}
            {v.refundAsked ? (<><span style={{ flex: "1 1 0", display: "flex", alignItems: "center", justifyContent: "center", height: "48px", borderRadius: "14px", background: "#F4F6FB", fontSize: "13px", fontWeight: "600", color: "#4A5468" }}>Waiting for provider</span></>) : null}
            {v.canCancel ? (<><button onClick={v.cancel} style={{ flex: "1 1 0", height: "48px", borderRadius: "14px", border: "1.5px solid #A8457A", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#8E2F5F", cursor: "pointer" }}>Cancel booking</button></>) : null}
          </div>
        </div>

    </section>
  </main>
  </>) : null}

  {v.cfOpen ? (<>
    <div onClick={v.closeConfirm} style={{ position: "absolute", inset: "0", zIndex: "20", background: "rgba(20, 27, 45, 0.5)" }}></div>
    <section role="alertdialog" aria-modal="true" aria-labelledby="cf2-title" aria-describedby="cf2-text" style={{ position: "absolute", zIndex: "21", left: "16px", right: "16px", top: "200px", boxSizing: "border-box", background: "#FFFFFF", borderRadius: "24px", padding: "24px 22px 18px", display: "flex", flexDirection: "column", gap: "14px", boxShadow: "0 20px 48px rgba(20, 27, 45, 0.25)" }}>
      <h2 id="cf2-title" style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "22px", lineHeight: "1.25" }}>{v.cf.title}</h2>
      <p id="cf2-text" style={{ margin: "0", fontSize: "15px", lineHeight: "1.5", color: "#4A5468" }}>{v.cf.text}</p>
      <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}><span style={{ fontSize: "13px", fontWeight: "600", color: "#3A4356" }}>Note for the log (optional)</span><input type="text" placeholder="Why you\u2019re doing this" style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#141B2D" }} /></label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px", marginTop: "2px" }}>
        <button onClick={v.closeConfirm} style={{ height: "48px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Cancel</button>
        <button onClick={v.doConfirm} style={css(v.cfBtnStyle)}>{v.cf.btn}</button>
      </div>
    </section>
  </>) : null}
  <nav aria-label="Admin" style={{ position: "sticky", bottom: "0", zIndex: "5", marginTop: "auto", minHeight: "78px", padding: "8px 10px calc(14px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", background: "#FFFFFF", borderTop: "1px solid #E3E8F0", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
    <Link href="/" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path></svg></span></span>Overview</Link>
    <Link href="/users" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"></path></svg></span></span>Users</Link>
    <Link href="/bookings" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>8</span></span></span>Support</Link>
    <Link href="/more" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>16</span></span></span>More</Link>
  </nav>
</div>
  );
}
