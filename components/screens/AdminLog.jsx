'use client';
/* Generated from the Booqly Admin Panel design (AdminLog.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';
import AdminSidebar from './AdminSidebar';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: props.tab || 'log', who: 'all', kind: 'all', toast: '', confirm: null, log: {}, undoSnap: null };
  }
  renderVals() {
    const PILL = (on) => 'height: 40px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 14px; cursor: pointer; white-space: nowrap; ' + (on ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500');
    const SEG = (on) => 'height: 36px; border: none; border-radius: 10px; font: inherit; font-size: 13px; cursor: pointer; ' + (on ? 'background: #3D6698; color: #FFFFFF; font-weight: 600' : 'background: transparent; color: #3A4356; font-weight: 500');
    const chip = (bg, fg) => 'display: inline-block; flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: ' + bg + '; color: ' + fg;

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

export default function AdminLog(props) {
  const v = useLogic(Logic, props);
  return (
<div style={{ position: "relative", minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <div className="adm-side" style={{ flex: "0 0 240px", background: "#FFFFFF", borderRight: "1px solid #E3E8F0" }}>
    <AdminSidebar active="log" />
  </div>
  <main style={{ flex: "999 1 560px", minWidth: "0", padding: "32px 36px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1280px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
      <div style={{ flexGrow: "1" }}><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "30px" }}>Admin log</h1><p style={{ margin: "4px 0 0", fontSize: "15px", color: "#4A5468" }}>Every action an admin takes, and who can do what</p></div>
      <button onClick={v.exportCsv} style={{ height: "44px", padding: "0 16px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>Export CSV</button>
    </div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "36px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "36px", height: "36px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: "12px", borderBottom: "1px solid #EDF0F5" }}>
        <div role="group" aria-label="View" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#F4F6FB", borderRadius: "14px", width: "380px", maxWidth: "100%" }}>{(v.tabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
        {v.showLog ? (<>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{(v.whoFilters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{(v.kindFilters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
        </>) : null}
      </div>
      {v.showLog ? (<>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: "860px", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead><tr style={{ textAlign: "left", color: "#3A4356", fontSize: "12px" }}><th style={{ padding: "12px 18px", fontWeight: "700" }}>WHEN</th><th style={{ padding: "12px", fontWeight: "700" }}>ADMIN</th><th style={{ padding: "12px", fontWeight: "700" }}>TYPE</th><th style={{ padding: "12px", fontWeight: "700" }}>WHAT THEY DID</th><th style={{ padding: "12px", fontWeight: "700" }}>ON</th><th style={{ padding: "12px 18px 12px 12px", fontWeight: "700" }}>NOTE</th></tr></thead>
          <tbody>{(v.rows || []).map((r, r__i) => (<React.Fragment key={r__i}><tr>
            <td style={{ padding: "12px 18px", borderTop: "1px solid #EDF0F5", whiteSpace: "nowrap", color: "#3A4356" }}>{r.when}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5", fontWeight: "600" }}>{r.who}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}><span style={css(r.kindStyle)}>{r.kind}</span></td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}>{r.what}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5", color: "#3A4356" }}>{r.on}</td>
            <td style={{ padding: "12px 18px 12px 12px", borderTop: "1px solid #EDF0F5", color: "#3A4356" }}>{r.note}</td>
          </tr></React.Fragment>))}</tbody>
        </table></div>
        {v.empty ? (<><div style={{ padding: "28px", textAlign: "center", color: "#4A5468" }}>No actions match these filters.</div></>) : null}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", padding: "12px 20px", borderTop: "1px solid #EDF0F5", fontSize: "14px", color: "#3A4356" }}>
          <span style={{ flexGrow: "1" }}>Showing <strong>1–8 of 2,316</strong></span>
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>Rows per page <select aria-label="Rows per page" style={{ height: "36px", border: "1px solid #8A94A6", borderRadius: "10px", padding: "0 8px", font: "inherit", fontSize: "14px", background: "#FFFFFF" }}><option>25</option><option>50</option><option>100</option></select></label>
          <button disabled aria-label="Previous page" style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #D5DCE7", background: "#F4F6FB", color: "#8A94A6", font: "inherit", fontSize: "16px", cursor: "not-allowed" }}>‹</button>
          <button aria-label="Next page" style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", color: "#2F5A8A", font: "inherit", fontSize: "16px", cursor: "pointer" }}>›</button>
        </div>
      </>) : null}

      {v.showRoles ? (<>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: "820px", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead><tr style={{ textAlign: "left", color: "#3A4356", fontSize: "12px" }}><th style={{ padding: "12px 18px", fontWeight: "700" }}>ROLE</th><th style={{ padding: "12px", fontWeight: "700" }}>VIEW USERS</th><th style={{ padding: "12px", fontWeight: "700" }}>BOOKINGS</th><th style={{ padding: "12px", fontWeight: "700" }}>MONEY</th><th style={{ padding: "12px", fontWeight: "700" }}>VERIFICATION</th><th style={{ padding: "12px", fontWeight: "700" }}>MODERATION</th><th style={{ padding: "12px", fontWeight: "700" }}>SUSPEND</th></tr></thead>
          <tbody>{(v.roles || []).map((r, r__i) => (<React.Fragment key={r__i}><tr>
            <td style={{ padding: "12px 18px", borderTop: "1px solid #EDF0F5" }}><span style={{ display: "block", fontWeight: "600" }}>{r.name}</span><span style={{ display: "block", fontSize: "13px", color: "#636C7E" }}>{r.sub} · {r.n}</span></td>
            {(r.cells || []).map((c, c__i) => (<React.Fragment key={c__i}><td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}><span style={css(c.style)}>{c.label}</span></td></React.Fragment>))}
          </tr></React.Fragment>))}</tbody>
        </table></div>
        <div style={{ padding: "14px 18px", borderTop: "1px solid #EDF0F5", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}><span style={{ fontSize: "14px", color: "#3A4356" }}>Opening IDs and chat logs always asks for a reason and lands in the activity log.</span><button onClick={v.inviteAdmin} style={{ height: "44px", padding: "0 16px", borderRadius: "12px", border: "none", background: "#3D6698", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer" }}>Invite admin</button></div>
      </>) : null}

    </section>
  </main>
</div>
  );
}
