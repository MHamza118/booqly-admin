'use client';
/* Generated from the Booqly Admin Panel design (PhoneAdminLog.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: props.tab || 'log', who: 'all', kind: 'all', toast: '', confirm: null, log: {}, undoSnap: null };
  }
  renderVals() {
    const PILL = (on) => 'flex-shrink: 0; height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; ' + (on ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500');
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
    const kinds = { Money: chip('#E4ECF7', '#1F3F66'), Account: chip('#FBE1EC', '#7A2752'), Privacy: chip('#141B2D', '#FFFFFF'), Content: chip('#EEF1F6', '#3A4356'), Verification: chip('#E4ECF7', '#1F3F66') };
    const rowsRaw = [
      ['Nov 30, 4:58 PM', 'You (Owner)', 'Money', 'Refunded $45 to Brianna Thomas', 'Booking BQ-10482', 'Duplicate charge confirmed in Stripe'],
      ['Nov 30, 3:12 PM', 'Lina (Trust & Safety)', 'Verification', 'Approved Aaliyah Brooks’ State ID', 'Verified Member', 'Address out of state is allowed'],
      ['Nov 30, 2:41 PM', 'Omar (Support)', 'Privacy', 'Opened Jasmine Cole’s chat logs', 'Report c1', 'Payment report from Quincy Batson'],
      ['Nov 30, 1:05 PM', 'Lina (Trust & Safety)', 'Account', 'Suspended Devon Price', 'Report c5', 'Harassment after a cancellation'],
      ['Nov 30, 11:20 AM', 'Sara (Finance)', 'Money', 'Sent Stripe reminder to Glow Suites ATL', 'Payout p1', ''],
      ['Nov 30, 10:02 AM', 'Lina (Trust & Safety)', 'Privacy', 'Viewed Kayla Moore’s passport', 'Verification v5', 'Face match below 85%'],
      ['Nov 29, 6:30 PM', 'Omar (Support)', 'Content', 'Removed a review on Jasmine Cole', 'Review r3', 'Offensive language'],
      ['Nov 29, 4:12 PM', 'You (Owner)', 'Account', 'Changed Sara’s role to Finance', 'Admin roles', '']
    ];
    const admins = ['all', 'You (Owner)', 'Sara (Finance)', 'Omar (Support)', 'Lina (Trust & Safety)'];
    const kindList = ['all', 'Money', 'Account', 'Privacy', 'Content', 'Verification'];
    const rows = rowsRaw.filter((r) => (st.who === 'all' || r[1] === st.who) && (st.kind === 'all' || r[2] === st.kind)).map((r) => ({ when: r[0], who: r[1], kind: r[2], what: r[3], on: r[4], note: r[5] || '—', kindStyle: kinds[r[2]] }));
    const roles = [
      ['Owner', 'Everything, including roles and payouts', [1, 1, 1, 1, 1, 1], 1],
      ['Support', 'Users, bookings and tickets. No money moves', [1, 1, 0, 0, 1, 0], 2],
      ['Finance', 'Refunds, payments, payouts, subscriptions', [1, 1, 1, 0, 0, 0], 1],
      ['Trust & Safety', 'Verification, moderation, suspensions', [1, 0, 0, 1, 1, 1], 1]
    ].map(([name, sub, perms, n]) => ({ name, sub, n: n + (n === 1 ? ' person' : ' people'), cells: perms.map((p) => ({ label: p ? 'Yes' : 'No', style: p ? chip('#E4ECF7', '#1F3F66') : chip('#F4F6FB', '#636C7E') })) }));
    return {
      ...helperVals,
      tabs: [['log', 'Admin activity'], ['roles', 'Roles & access']].map(([id, label]) => ({ label, on: st.tab === id, style: SEG(st.tab === id), pick: () => this.setState({ tab: id }) })),
      showLog: st.tab === 'log', showRoles: st.tab === 'roles',
      whoFilters: admins.map((a) => ({ label: a === 'all' ? 'Everyone' : a, on: st.who === a, style: PILL(st.who === a), pick: () => this.setState({ who: a }) })),
      kindFilters: kindList.map((k) => ({ label: k === 'all' ? 'All actions' : k, on: st.kind === k, style: PILL(st.kind === k), pick: () => this.setState({ kind: k }) })),
      rows, empty: rows.length === 0, roles,
      exportCsv: () => flash('Exported ' + rows.length + ' log entries as CSV.'),
      inviteAdmin: () => flash('Invite sent. They’ll get the Support role until you change it.')
    };
  }
}

export default function PhoneAdminLog(props) {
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
    <div><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Admin log</h1><p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>Every action an admin takes</p></div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div role="group" aria-label="View" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "14px" }}>{(v.tabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
    {v.showLog ? (<>
      <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>{(v.kindFilters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {(v.rows || []).map((r, r__i) => (<React.Fragment key={r__i}>
          <div style={{ padding: "14px 0", borderBottom: "1px solid #EDF0F5", display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={css(r.kindStyle)}>{r.kind}</span><span style={{ fontSize: "13px", color: "#636C7E" }}>{r.when}</span></div>
            <div style={{ fontSize: "15px", fontWeight: "600" }}>{r.what}</div>
            <div style={{ fontSize: "13px", color: "#3A4356" }}>{r.who} · {r.on}</div>
          </div>
        </React.Fragment>))}
      </section>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "4px 0 8px" }}><span style={{ fontSize: "13px", color: "#4A5468" }}>Showing 8 of 2,316</span><button style={{ height: "44px", padding: "0 20px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A" }}>Load 25 more</button></div>
    </>) : null}
    {v.showRoles ? (<>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {(v.roles || []).map((r, r__i) => (<React.Fragment key={r__i}><div style={{ padding: "14px 0", borderBottom: "1px solid #EDF0F5" }}><div style={{ fontSize: "15px", fontWeight: "600" }}>{r.name} <span style={{ fontWeight: "400", fontSize: "13px", color: "#636C7E" }}>· {r.n}</span></div><div style={{ fontSize: "14px", color: "#3A4356" }}>{r.sub}</div></div></React.Fragment>))}
      </section>
      <button onClick={v.inviteAdmin} style={{ height: "48px", borderRadius: "12px", border: "none", background: "#3D6698", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#FFFFFF" }}>Invite admin</button>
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
