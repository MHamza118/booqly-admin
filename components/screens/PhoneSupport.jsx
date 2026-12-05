'use client';
/* Generated from the Booqly Admin Panel design (PhoneSupport.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { filter: 'Open', cat: 'all', mine: false, sel: props.ticket || null, status: {}, assign: {}, outcome: {}, resolving: false, toast: '', confirm: null, log: {}, undoSnap: null };
  }
  renderVals() {
    const PILL = (on) => 'flex-shrink: 0; height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; ' + (on ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500');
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
    const s = this.state;
    const base = [
      { id: 't1', subject: 'Charged twice for one booking', user: 'Brianna Thomas', type: 'Client', plan: 'Full access', age: '2h', status: 'Open', cat: 'Billing', who: 'Sara', booking: 'BQ-10482', thread: [
        { who: 'Brianna Thomas', when: '2h ago', text: 'I was charged $45 twice for my silk press on Nov 14. Can you refund one?', mine: false }] },
      { id: 't2', subject: 'Can’t upgrade my plan', user: 'Kayla Moore', type: 'Solo pro', plan: 'Basic · trial', age: '5h', status: 'Open', cat: 'App error', who: 'Me', booking: '', thread: [
        { who: 'Kayla Moore', when: '5h ago', text: 'I tap Upgrade to Pro but nothing happens.', mine: false }] },
      { id: 't3', subject: 'License upload keeps failing', user: 'Simone Grant', type: 'Solo pro', plan: 'Premium', age: '7h', status: 'Open', cat: 'Verification', who: 'Lina', booking: '', thread: [
        { who: 'Simone Grant', when: '7h ago', text: 'My license PDF won’t upload. It says the file is invalid.', mine: false }] },
      { id: 't6', subject: 'Provider keeps messaging me', user: 'Nia Okafor', type: 'Client', plan: 'Full access', age: '9h', status: 'Open', cat: 'Safety', who: 'Senior support', booking: 'BQ-10455', thread: [
        { who: 'Nia Okafor', when: '9h ago', text: 'After I cancelled he sent me 14 messages and some were threatening. Please help.', mine: false }] },
      { id: 't4', subject: 'Payout still pending', user: 'Glow Suites ATL', type: 'Suite owner', plan: 'Pro Suite', age: '1d', status: 'Replied', cat: 'Billing', who: 'Sara', booking: '', thread: [
        { who: 'Glow Suites ATL', when: '1d ago', text: 'Our weekly payout has been pending for 3 days.', mine: false },
        { who: 'Sara · Support', when: '20h ago', text: 'Your Stripe account needs a quick update. We’ve emailed you the link.', mine: true }] },
      { id: 't5', subject: 'How do referral bookings work?', user: 'Quincy Batson', type: 'Client', plan: 'Referral plan', age: '2d', status: 'Resolved', cat: 'Account', who: 'Omar', outcome: 'Explained', booking: '', thread: [
        { who: 'Quincy Batson', when: '2d ago', text: 'Can I book other stylists for free?', mine: false },
        { who: 'Omar · Support', when: '2d ago', text: 'Free bookings are with the provider who referred you. Full access is $4.99/month.', mine: true }] }
    ];
    const all = base.map((t) => ({ ...t, status: s.status[t.id] || t.status, who: s.assign[t.id] !== undefined ? s.assign[t.id] : t.who, outcome: s.outcome[t.id] || t.outcome || '' }));
    const stChip = (st) => st === 'Open' ? chip('#FBE1EC', '#7A2752') : st === 'Replied' ? chip('#E4ECF7', '#1F3F66') : chip('#EEF1F6', '#3A4356');
    const catColors = { Billing: ['#E4ECF7', '#1F3F66'], 'App error': ['#EEF1F6', '#3A4356'], Verification: ['#E4ECF7', '#1F3F66'], Safety: ['#A8457A', '#FFFFFF'], Account: ['#EEF1F6', '#3A4356'] };
    const cats = ['all', 'Billing', 'App error', 'Verification', 'Safety', 'Account'];
    const filters = ['all', 'Open', 'Replied', 'Resolved'].map((id) => ({ label: id === 'all' ? 'All' : id, on: s.filter === id, style: PILL(s.filter === id), pick: () => this.setState({ filter: id }) }));
    const mineFilter = { label: 'Assigned to me', on: !!s.mine, style: PILL(!!s.mine), pick: () => this.setState({ mine: !s.mine }) };
    const catFilters = cats.map((c) => ({ label: c === 'all' ? 'All topics' : c, on: s.cat === c, style: PILL(s.cat === c), pick: () => this.setState({ cat: c }) }));
    const list = all.filter((t) => (s.filter === 'all' || t.status === s.filter) && (s.cat === 'all' || t.cat === s.cat) && (!s.mine || t.who === 'Me'));
    const decorate = (t) => ({
      ...t, statusStyle: stChip(t.status), catStyle: chip(catColors[t.cat][0], catColors[t.cat][1]),
      whoLabel: t.who ? (t.who === 'Me' ? 'Assigned to you' : 'Assigned to ' + t.who) : 'Not assigned', unassigned: !t.who,
      overdue: t.status === 'Open' && !t.thread.some((m) => m.mine) && (t.age.indexOf('d') > -1 || parseInt(t.age, 10) >= 2), overdueLabel: 'No reply for ' + t.age, overdueStyle: chip('#A8457A', '#FFFFFF'),
      history2: [...((s.log || {})[t.id] || [])], noHist: !((s.log || {})[t.id] || []).length,
      hasBooking: !!t.booking, isResolved: t.status === 'Resolved', notResolved: t.status !== 'Resolved',
      rowStyle: 'width: 100%; display: flex; flex-direction: column; gap: 6px; padding: 14px 18px; border: none; border-top: 1px solid #EDF0F5; font: inherit; cursor: pointer; text-align: left; background: ' + (s.sel === t.id ? '#F3F7FC' : '#FFFFFF') + '; box-shadow: ' + (s.sel === t.id ? 'inset 3px 0 0 #5F86B9' : 'none'),
      pick: () => this.setState({ sel: t.id, resolving: false }),
      thread: t.thread.map((m) => ({ ...m,
        wrapStyle: 'display: flex; flex-direction: column; gap: 4px; align-items: ' + (m.mine ? 'flex-end' : 'flex-start'),
        bubbleStyle: 'max-width: 85%; padding: 11px 13px; border-radius: 14px; font-size: 15px; line-height: 1.45; ' + (m.mine ? 'background: #E4ECF7; color: #1F3F66' : 'background: #F4F6FB; color: #141B2D') }))
    });
    const raw = all.find((t) => t.id === s.sel);
    const people = ['', 'Me', 'Sara', 'Omar', 'Lina', 'Senior support'];
    const assignees = raw ? people.map((p) => ({ label: p === 'Me' ? 'Me' : (p || 'No one'), on: raw.who === p, style: 'height: 44px; padding: 0 12px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; ' + (raw.who === p ? 'border: none; background: #3D6698; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #3A4356; font-weight: 500'), pick: () => this.setState({ assign: { ...s.assign, [raw.id]: p }, log: addLog(raw.id, p ? 'assigned it to ' + (p === 'Me' ? 'themselves' : p) : 'unassigned it') }) })) : [];
    const outcomes = ['Refunded', 'Fixed', 'Explained', 'Sent to safety team', 'No action needed'].map((o) => ({ label: o, pick: () => { const snap = { status: s.status, outcome: s.outcome, log: s.log }; this.setState({ status: { ...s.status, [raw.id]: 'Resolved' }, outcome: { ...s.outcome, [raw.id]: o }, resolving: false, log: addLog(raw.id, 'resolved it · ' + o.toLowerCase()) }); flash('Ticket resolved: ' + o.toLowerCase() + '.', snap); } }));
    const counts = cats.slice(1).map((c) => ({ label: c, n: all.filter((t) => t.cat === c && t.status !== 'Resolved').length, style: chip(catColors[c][0], catColors[c][1]) }));
    return {
      filters, catFilters, counts, tickets: list.map(decorate), empty: list.length === 0,
      sel: raw ? decorate(raw) : {}, hasSel: !!raw, listView: !raw, detailView: !!raw,
      back: () => this.setState({ sel: null, resolving: false }),
      openCount: all.filter((t) => t.status === 'Open').length + 4,
      assignees, outcomes,
      resolving: !!s.resolving, notResolving: !s.resolving,
      startResolve: () => this.setState({ resolving: true }),
      cancelResolve: () => this.setState({ resolving: false }),
      markReplied: () => { if (!raw) return; this.setState({ status: { ...s.status, [raw.id]: 'Replied' }, log: addLog(raw.id, 'replied') }); flash('Reply sent to ' + raw.user + '.'); },
      ...helperVals, mineFilter
    };
  }
}

export default function PhoneSupport(props) {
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
    <h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Support</h1>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
      <section style={{ background: "#FBE1EC", borderRadius: "16px", padding: "12px" }}><div style={{ fontSize: "13px", color: "#5E2141" }}>Open</div><div style={{ fontSize: "20px", fontWeight: "700", color: "#4A1630" }}>{v.openCount}</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>First reply</div><div style={{ fontSize: "20px", fontWeight: "700" }}>1h 12m</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>To resolve</div><div style={{ fontSize: "20px", fontWeight: "700" }}>9h 40m</div></section>
    </div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>{(v.filters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}<button aria-pressed={v.mineFilter.on} onClick={v.mineFilter.pick} style={css(v.mineFilter.style)}>{v.mineFilter.label}</button></div>
    <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>{(v.catFilters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", overflow: "hidden" }}>
      {(v.tickets || []).map((t, t__i) => (<React.Fragment key={t__i}>
          <button onClick={t.pick} style={css(t.rowStyle)}>
            <span style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "flex-start" }}><span style={{ fontSize: "15px", fontWeight: "600", color: "#141B2D", textAlign: "left" }}>{t.subject}</span><span style={css(t.statusStyle)}>{t.status}</span></span>
            <span style={{ fontSize: "13px", color: "#4A5468", textAlign: "left" }}>{t.user} · {t.type} · {t.age} ago</span>
            <span style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}><span style={css(t.catStyle)}>{t.cat}</span>{t.overdue ? (<><span style={css(t.overdueStyle)}>{t.overdueLabel}</span></>) : null}<span style={{ fontSize: "13px", color: "#636C7E" }}>{t.whoLabel}</span></span>
          </button>
</React.Fragment>))}
      {v.empty ? (<><div style={{ padding: "28px 16px", textAlign: "center", fontSize: "15px", color: "#4A5468" }}>No tickets here.</div></>) : null}
    </section>
  </main>
  </>) : null}
  {v.detailView ? (<>
  <main style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <button onClick={v.back} style={{ alignSelf: "flex-start", height: "44px", padding: "0 12px 0 6px", border: "none", borderRadius: "10px", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>All tickets</button>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div style={{ minWidth: "0" }}><h2 style={{ margin: "0", fontSize: "19px", fontWeight: "700" }}>{v.sel.subject}</h2><p style={{ margin: "4px 0 0", fontSize: "14px", color: "#4A5468" }}>{v.sel.user} · {v.sel.type} · {v.sel.plan}</p></div>
          <span style={css(v.sel.statusStyle)}>{v.sel.status}</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}><span style={css(v.sel.catStyle)}>{v.sel.cat}</span>{v.sel.hasBooking ? (<><Link href="/bookings" style={{ fontSize: "13px", fontWeight: "600" }}>Booking {v.sel.booking} →</Link></>) : null}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <span style={{ fontSize: "13px", fontWeight: "600", color: "#4A5468" }}>Assigned to</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>{(v.assignees || []).map((a, a__i) => (<React.Fragment key={a__i}><button onClick={a.pick} aria-pressed={a.on} style={css(a.style)}>{a.label}</button></React.Fragment>))}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "4px", borderTop: "1px solid #EDF0F5" }}>
          {(v.sel.thread || []).map((m, m__i) => (<React.Fragment key={m__i}>
            <div style={css(m.wrapStyle)}><span style={{ fontSize: "13px", color: "#4A5468" }}>{m.who} · {m.when}</span><span style={css(m.bubbleStyle)}>{m.text}</span></div>
          </React.Fragment>))}
        </div>
        {v.sel.isResolved ? (<><div style={{ padding: "12px 14px", borderRadius: "12px", background: "#F4F6FB", fontSize: "14px" }}>Resolved · outcome: <span style={{ fontWeight: "700" }}>{v.sel.outcome}</span></div></>) : null}
        {v.sel.notResolved ? (<>
          <label style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: "600" }}>Reply</span>
            <textarea rows="3" placeholder="Write a reply..." style={{ border: "1px solid #8A94A6", borderRadius: "12px", padding: "12px 14px", font: "inherit", fontSize: "15px", resize: "vertical", outline: "none", color: "#141B2D", background: "#FFFFFF" }}></textarea>
          </label>
          {v.notResolving ? (<>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={v.startResolve} style={{ flex: "1 1 0", height: "48px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Mark resolved</button>
              <button onClick={v.markReplied} style={{ flex: "1 1 0", height: "48px", borderRadius: "12px", border: "none", background: "#3D6698", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer" }}>Send reply</button>
            </div>
          </>) : null}
          {v.resolving ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "14px", borderRadius: "14px", border: "1px solid #D5DCE7" }}>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>How was it resolved?</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{(v.outcomes || []).map((o, o__i) => (<React.Fragment key={o__i}><button onClick={o.pick} style={{ height: "44px", padding: "0 12px", borderRadius: "999px", border: "1px solid #B6CAE4", background: "#E4ECF7", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#1F3F66", cursor: "pointer" }}>{o.label}</button></React.Fragment>))}</div>
              <button onClick={v.cancelResolve} style={{ alignSelf: "flex-start", height: "44px", padding: "0", border: "none", background: "transparent", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#4A5468", cursor: "pointer" }}>Cancel</button>
            </div>
          </>) : null}
        </>) : null}

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>History</h3>
          {(v.sel.history2 || []).map((h, h__i) => (<React.Fragment key={h__i}>
            <div style={{ display: "flex", gap: "10px", fontSize: "14px", lineHeight: "1.4" }}><span style={{ width: "8px", height: "8px", marginTop: "6px", borderRadius: "50%", background: "#8A94A6", flexShrink: "0" }}></span><span><span style={{ display: "block" }}><span style={{ fontWeight: "600" }}>{h.who}</span> {h.what}</span><span style={{ display: "block", fontSize: "13px", color: "#636C7E" }}>{h.when}</span></span></div>
          </React.Fragment>))}
          {v.sel.noHist ? (<><span style={{ fontSize: "14px", color: "#636C7E" }}>No admin actions yet.</span></>) : null}
        </div>

    </section>
  </main>
  </>) : null}
  <nav aria-label="Admin" style={{ position: "sticky", bottom: "0", zIndex: "5", marginTop: "auto", minHeight: "78px", padding: "8px 10px calc(14px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", background: "#FFFFFF", borderTop: "1px solid #E3E8F0", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
    <Link href="/" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path></svg></span></span>Overview</Link>
    <Link href="/users" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"></path></svg></span></span>Users</Link>
    <Link href="/bookings" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>8</span></span></span>Support</Link>
    <Link href="/more" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>16</span></span></span>More</Link>
  </nav>
</div>
  );
}
