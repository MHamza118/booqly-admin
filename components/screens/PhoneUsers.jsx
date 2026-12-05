'use client';
/* Generated from the Booqly Admin Panel design (PhoneUsers.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: 'all', q: '', selected: props.selected || null, deleted: {}, suspended: { u8: true }, pending: null, mode: null, toast: '', confirm: null, log: {}, undoSnap: null, sortKey: 'name', sortDir: 'asc' };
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
    const users = [
      { id: 'u1', name: 'Brianna Thomas', email: 'brianna.t@example.com', type: 'client', plan: 'Full access', price: '$4.99/mo', status: 'Active', dateLabel: 'Renews', date: 'Dec 3, 2026', started: 'Mar 3, 2025', via: 'Google Play', joined: 'Mar 2025', bookings: 14, totalPaid: '$99.80',
        badges: [['Verified Member', 'pub']], lastActive: 'Today, 9:41 AM', referral: 'Joined without a referral code', chats: '6 conversations · 0 reported', reports: 'Reported 1 photo (Nov 29)',
        history: [['Nov 3', 'Renewed · Full access', '$4.99'], ['Oct 3', 'Renewed · Full access', '$4.99'], ['Sep 3', 'Renewed · Full access', '$4.99']] },
      { id: 'u2', name: 'Jasmine Cole', email: 'jasmine@example.com', type: 'pro', plan: 'Pro', price: '$29.99/mo', status: 'Active', dateLabel: 'Renews', date: 'Dec 18, 2026', started: 'Jan 18, 2025', via: 'App Store', joined: 'Jan 2025', bookings: 412, totalPaid: '$449.85',
        badges: [['Verified Professional · Hair', 'pub'], ['Identity Verified', 'priv']], lastActive: 'Today, 11:20 AM', referral: 'Booqly Pass code JASCOLE · 38 clients joined with it', chats: '214 conversations · 1 reported', reports: 'Reported for asking to pay outside Booqly (Nov 29)', baseLog: [['Omar (Support)', 'opened chat logs · reason: payment report', 'Nov 29, 2:05 PM']],
        history: [['Nov 18', 'Renewed · Pro', '$29.99'], ['Oct 18', 'Renewed · Pro', '$29.99'], ['Sep 18', 'Upgraded · Basic → Pro', '$29.99']] },
      { id: 'u3', name: 'Glow Suites ATL', email: 'hello@glowsuites.example', type: 'suite', plan: 'Pro Suite', price: '$99.99/mo', status: 'Active', dateLabel: 'Renews', date: 'Dec 18, 2026', started: 'Nov 2, 2024', via: 'Web · card', joined: 'Nov 2024', bookings: 2140, totalPaid: '$1,349.81',
        badges: [['Verified Business', 'pub']], lastActive: 'Yesterday, 6:05 PM', referral: 'Suite code GLOWATL · 112 clients joined with it', chats: '980 conversations · 0 reported', reports: 'Reported an impersonation profile (Nov 29)',
        history: [['Nov 18', 'Upgraded · Pro Suite', '$99.99'], ['Nov 2', 'Renewed · Growing Suite', '$74.99'], ['Oct 2', 'Renewed · Growing Suite', '$74.99']] },
      { id: 'u4', name: 'Quincy Batson', email: 'client@example.com', type: 'client', plan: 'Referral plan', price: 'Free', status: 'Active', dateLabel: 'Renews', date: '—', started: 'Oct 21, 2026', via: '—', joined: 'Oct 2026', bookings: 3, totalPaid: '$0.00',
        badges: [['Verified Member', 'pub']], lastActive: 'Today, 1:20 PM', referral: 'Joined with code JASCOLE (Jasmine Cole). 1 referred provider', chats: '2 conversations · 1 reported by them', reports: 'No reports against this user',
        history: [] },
      { id: 'u5', name: 'Kayla Moore', email: 'kayla.nails@example.com', type: 'pro', plan: 'Basic', price: '$14.99/mo', status: 'Trial', dateLabel: 'Trial ends', date: 'Dec 12, 2026', started: 'Nov 12, 2026', via: 'App Store', joined: 'Nov 2026', bookings: 18, totalPaid: '$0.00',
        badges: [['ID waiting for review', 'pending']], lastActive: '2 days ago', referral: 'No Booqly Pass on Basic', chats: '9 conversations · 0 reported', reports: 'No reports',
        history: [] },
      { id: 'u6', name: 'Luxe Studio Collective', email: 'team@luxestudio.example', type: 'suite', plan: 'Starter Suite', price: '$49.99/mo', status: 'Trial', dateLabel: 'Trial ends', date: 'Dec 18, 2026', started: 'Nov 18, 2026', via: 'Web · card', joined: 'Nov 2026', bookings: 26, totalPaid: '$0.00',
        badges: [['Business document waiting for review', 'pending']], lastActive: 'Today, 8:02 AM', referral: 'Suite code LUXE · 4 clients joined', chats: '15 conversations · 0 reported', reports: 'No reports',
        history: [] },
      { id: 'u7', name: 'Nia Okafor', email: 'nia.o@example.com', type: 'client', plan: 'Full access', price: '$4.99/mo', status: 'Canceled', dateLabel: 'Access ends', date: 'Nov 30, 2026', started: 'Jul 30, 2026', via: 'App Store', joined: 'Jul 2026', bookings: 6, totalPaid: '$19.96',
        badges: [['Verified Member', 'pub']], lastActive: 'Nov 28', referral: 'Joined without a referral code', chats: '4 conversations · reported harassment', reports: 'Disputed a no-show deposit (BQ-10455)',
        history: [['Nov 16', 'Canceled · Full access', '—'], ['Oct 30', 'Renewed · Full access', '$4.99'], ['Sep 30', 'Renewed · Full access', '$4.99']] },
      { id: 'u8', name: 'Devon Price', email: 'devon.cuts@example.com', type: 'pro', plan: 'Basic', price: '$14.99/mo', status: 'Active', dateLabel: 'Renews', date: 'Dec 9, 2026', started: 'Sep 9, 2026', via: 'Web · card', joined: 'Sep 2026', bookings: 41, totalPaid: '$44.97',
        badges: [['Licence rejected', 'pending']], lastActive: 'Nov 28', referral: 'No Booqly Pass on Basic', chats: '22 conversations · 1 harassment report', reports: 'Suspended Nov 29 after a harassment report', baseLog: [['Lina (Trust & Safety)', 'suspended this account after report c5', 'Nov 29, 4:12 PM']],
        history: [['Nov 9', 'Renewed · Basic', '$14.99'], ['Oct 9', 'Renewed · Basic', '$14.99']] }
    ];
    const live = users.filter((u) => !s.deleted[u.id]);
    const typeLabels = { client: 'Client', pro: 'Solo pro', suite: 'Suite owner' };
    const colors = { client: '#4A70A3', pro: '#A8457A', suite: '#3D6698' };
    const statusStyles = { Active: chip('#E4ECF7', '#1F3F66'), Trial: chip('#FFFFFF', '#2F5A8A') + '; box-shadow: inset 0 0 0 1px #8A94A6', Canceled: chip('#EEF1F6', '#3A4356'), Suspended: chip('#A8457A', '#FFFFFF') };
    const badgeStyles = { pub: chip('#E4ECF7', '#1F3F66'), priv: chip('#EEF1F6', '#3A4356'), pending: chip('#FBE1EC', '#7A2752') };
    const tabs = [{ id: 'all', label: 'All' }, { id: 'client', label: 'Clients' }, { id: 'pro', label: 'Solo pros' }, { id: 'suite', label: 'Suite owners' }, { id: 'suspended', label: 'Suspended' }].map((t) => ({
      ...t, on: s.tab === t.id, style: PILL(s.tab === t.id), pick: () => this.setState({ tab: t.id })
    }));
    const decorate = (u) => {
      const susp = !!s.suspended[u.id];
      const status = susp ? 'Suspended' : u.status;
      const store = u.via === 'App Store' || u.via === 'Google Play';
      return {
        ...u, status, isSuspended: susp, notSuspended: !susp,
        ini: u.name.split(' ').map((w) => w[0]).slice(0, 2).join(''),
        typeLabel: typeLabels[u.type],
        bookingsLabel: u.type === 'client' ? 'Bookings made' : 'Bookings received',
        bookings: u.bookings.toLocaleString('en-US'),
        statusStyle: statusStyles[status],
        badgeList: u.badges.map((b) => ({ label: b[0], style: badgeStyles[b[1]] })),
        history: u.history.map((h) => ({ date: h[0], what: h[1], amount: h[2] })),
        noHistory: u.history.length === 0,
        storeBilled: store, webBilled: !store && u.price !== 'Free', freePlan: u.price === 'Free',
        priceShown: u.price === 'Free' ? 'No payment needed' : u.price, hasVia: u.via !== '—', hasDate: u.date !== '—',
        history2: [...((s.log || {})[u.id] || []), ...(u.baseLog || []).map((h) => ({ who: h[0], what: h[1], when: h[2] }))], noHist: !(((this.state.log || {})[u.id] || []).length) && !((u.baseLog || []).length),
        openLabel: 'Open ' + u.name, planLine: u.via === '—' ? (u.price === 'Free' ? 'No payment needed' : u.price) : u.price + ' · ' + u.via,
        storeNote: 'Billed through ' + u.via + '. Only the user or ' + (u.via === 'App Store' ? 'Apple' : 'Google') + ' can change or cancel this plan.',
        avStyle: 'width: 36px; height: 36px; border-radius: 50%; background: ' + colors[u.type] + '; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0' + (susp ? '; opacity: 0.5' : ''),
        bigAvStyle: 'width: 52px; height: 52px; border-radius: 50%; background: ' + colors[u.type] + '; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 600; flex-shrink: 0',
        rowStyle: 'background: ' + (s.selected === u.id ? '#F3F7FC' : 'transparent'),
        pick: () => this.setState({ selected: u.id }),
        askDelete: () => this.setState({ confirm: u.id, mode: 'delete' })
      };
    };
    const q = (s.q || '').toLowerCase();
    const rowsRaw = live.filter((u) => (s.tab === 'all' || (s.tab === 'suspended' ? !!s.suspended[u.id] : u.type === s.tab)) && (!q || (u.name + ' ' + u.email).toLowerCase().includes(q)));
    const sortedRaw = rowsRaw.slice().sort((a, b) => { const v = s.sortKey === 'bookings' ? a.bookings - b.bookings : a.name.localeCompare(b.name); return s.sortDir === 'asc' ? v : -v; });
    const rows = sortedRaw.map(decorate);
    const sortBy = (k) => this.setState({ sortKey: k, sortDir: s.sortKey === k && s.sortDir === 'asc' ? 'desc' : 'asc' });
    const ariaSort = (k) => s.sortKey === k ? (s.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    const arrow = (k) => s.sortKey === k ? (s.sortDir === 'asc' ? '↑' : '↓') : '↕';
    const selRaw = live.find((u) => u.id === s.selected);
    const targetRaw = users.find((u) => u.id === s.pending);
    const isDelete = s.mode === 'delete';
    return {
      ...helperVals,
      tabs, rows, empty: rows.length === 0, q: s.q,
      emptyText: q ? 'No users match “' + s.q + '”. Check the spelling or clear the search.' : 'No users in this filter.',
      onSearch: (e) => this.setState({ q: e.target.value }),
      clearSearch: () => this.setState({ q: '' }), hasQuery: !!q,
      countLabel: rows.length + (rows.length === 1 ? ' user' : ' users'),
      pageLabel: rows.length ? '1–' + rows.length + ' of ' + (s.tab === 'all' && !q ? '48,210' : rows.length) : '0 results',
      showMore: s.tab === 'all' && !q,
      sortName: () => sortBy('name'), sortBookings: () => sortBy('bookings'),
      ariaName: ariaSort('name'), ariaBookings: ariaSort('bookings'), arrowName: arrow('name'), arrowBookings: arrow('bookings'),
      exportCsv: () => flash('Exported ' + rows.length + ' users as CSV.'),
      listView: !selRaw, detailView: !!selRaw, hasSel: !!selRaw,
      sel: selRaw ? decorate(selRaw) : {},
      back: () => this.setState({ selected: null }),
      askDeleteSel: () => selRaw && this.setState({ pending: selRaw.id, mode: 'delete' }),
      askSuspend: () => selRaw && this.setState({ pending: selRaw.id, mode: 'suspend' }),
      unsuspend: () => { if (!selRaw) return; const snap = { suspended: s.suspended, log: s.log }; this.setState({ suspended: { ...s.suspended, [selRaw.id]: false }, log: addLog(selRaw.id, 'unsuspended the account') }); flash(selRaw.name + ' can log in again.', snap); },
      openChats: () => selRaw && ask({ title: 'Open ' + selRaw.name + '’s chat logs?', text: 'Chats are private. Opening them is saved in the admin log with your note, and ' + selRaw.name + ' isn’t told.', btn: 'Open chat logs', run: () => { this.setState({ log: addLog(selRaw.id, 'opened chat logs') }); flash('Access saved in the admin log. Chat logs opened.'); } }),
      confirming: !!targetRaw,
      target: targetRaw || {},
      confirmTitle: targetRaw ? (isDelete ? 'Delete ' + targetRaw.name + '?' : 'Suspend ' + targetRaw.name + '?') : '',
      confirmText: targetRaw ? (isDelete ? 'This removes their account and cancels their ' + targetRaw.plan + ' subscription. You have 6 seconds to undo, then it can’t be undone.' : 'They won’t be able to log in, book or chat, and their profile is hidden. Upcoming bookings stay until you decide.') : '',
      confirmBtn: isDelete ? 'Delete user' : 'Suspend',
      closeConfirm: () => this.setState({ pending: null, mode: null }),
      doConfirm: () => {
        const id = this.state.pending;
        if (this.state.mode === 'delete') {
          const snap = { deleted: this.state.deleted, selected: id, log: this.state.log };
          this.setState({ deleted: { ...this.state.deleted, [id]: true }, pending: null, mode: null, selected: null, log: addLog(id, 'deleted the account') });
          flash(targetRaw.name + ' was deleted.', snap);
        } else {
          const snap = { suspended: this.state.suspended, log: this.state.log };
          this.setState({ suspended: { ...this.state.suspended, [id]: true }, pending: null, mode: null, log: addLog(id, 'suspended the account') });
          flash(targetRaw.name + ' was suspended.', snap);
        }
      }
    };
  }
}

export default function PhoneUsers(props) {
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
    <h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Users</h1>
    <label style={{ height: "48px", background: "#FFFFFF", border: "1px solid #8A94A6", borderRadius: "14px", display: "flex", alignItems: "center", gap: "10px", padding: "0 14px", color: "#4A5468" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
      <input type="search" aria-label="Search users" placeholder="Search name or email" onInput={v.onSearch} style={{ border: "none", outline: "none", flexGrow: "1", minWidth: "0", font: "inherit", fontSize: "15px", background: "transparent", color: "#141B2D" }} />
    </label>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>{(v.tabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
    <div style={{ fontSize: "13px", color: "#4A5468" }}>{v.countLabel}</div>
    {(v.rows || []).map((u, u__i) => (<React.Fragment key={u__i}>
      <button onClick={u.pick} style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px", font: "inherit", color: "inherit", textAlign: "left", cursor: "pointer", width: "100%" }}>
        <span style={{ display: "flex", alignItems: "center", gap: "10px", width: "100%" }}>
          <span style={css(u.avStyle)}>{u.ini}</span>
          <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{u.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</span></span>
          <span style={css(u.statusStyle)}>{u.status}</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", fontSize: "13px" }}><span style={{ padding: "3px 10px", borderRadius: "999px", background: "#F4F6FB", color: "#3A4356", fontWeight: "600" }}>{u.typeLabel}</span><span style={{ fontWeight: "600" }}>{u.plan}</span><span style={{ color: "#4A5468" }}>{u.price}</span></span>
      </button>
    </React.Fragment>))}
    {v.empty ? (<><div style={{ padding: "24px", textAlign: "center", fontSize: "15px", color: "#4A5468" }}>{v.emptyText}</div></>) : null}
    {v.showMore ? (<><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "4px 0 8px" }}><span style={{ fontSize: "13px", color: "#4A5468" }}>Showing 8 of 48,210</span><button style={{ height: "44px", padding: "0 20px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A" }}>Load 25 more</button></div></>) : null}
  </main>
  </>) : null}
  {v.detailView ? (<>
  <main style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <button onClick={v.back} style={{ alignSelf: "flex-start", height: "44px", padding: "0 12px 0 6px", border: "none", borderRadius: "10px", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>All users</button>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={css(v.sel.bigAvStyle)}>{v.sel.ini}</span>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "18px", fontWeight: "700" }}>{v.sel.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{v.sel.typeLabel} · {v.sel.email}</span></span>
            <span style={css(v.sel.statusStyle)}>{v.sel.status}</span>
          </div>
          {v.sel.isSuspended ? (<>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px", borderRadius: "14px", background: "#FBE1EC" }}><span style={{ flexGrow: "1", fontSize: "14px", color: "#4A1630" }}>This account is suspended. They can’t log in, book or chat.</span><button onClick={v.unsuspend} style={{ height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #A8457A", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#8E2F5F", cursor: "pointer" }}>Unsuspend</button></div>
          </>) : null}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>{(v.sel.badgeList || []).map((b, b__i) => (<React.Fragment key={b__i}><span style={css(b.style)}>{b.label}</span></React.Fragment>))}<Link href="/verification" style={{ fontSize: "13px", fontWeight: "600", alignSelf: "center", marginLeft: "4px" }}>Verification</Link></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
            <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>{v.sel.bookingsLabel}</div><div style={{ fontSize: "18px", fontWeight: "700" }}>{v.sel.bookings}</div></div>
            <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Member since</div><div style={{ fontSize: "18px", fontWeight: "700" }}>{v.sel.joined}</div></div>
          </div>
          <Link href="/bookings" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "44px", padding: "0 14px", borderRadius: "12px", background: "#E4ECF7", color: "#1F3F66", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}><span>View this user’s bookings</span><span aria-hidden="true">→</span></Link>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Activity</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", lineHeight: "1.4" }}>
              <div style={{ display: "flex", gap: "10px" }}><span style={{ width: "92px", flexShrink: "0", color: "#4A5468" }}>Last active</span><span style={{ fontWeight: "500" }}>{v.sel.lastActive}</span></div>
              <div style={{ display: "flex", gap: "10px" }}><span style={{ width: "92px", flexShrink: "0", color: "#4A5468" }}>Referrals</span><span style={{ fontWeight: "500" }}>{v.sel.referral}</span></div>
              <div style={{ display: "flex", gap: "10px" }}><span style={{ width: "92px", flexShrink: "0", color: "#4A5468" }}>Chats</span><span style={{ fontWeight: "500" }}>{v.sel.chats} · <button onClick={v.openChats} style={{ border: "none", background: "transparent", padding: "0", font: "inherit", fontWeight: "600", color: "#2F5A8A", textDecoration: "underline", cursor: "pointer" }}>View chat logs</button></span></div>
              <div style={{ display: "flex", gap: "10px" }}><span style={{ width: "92px", flexShrink: "0", color: "#4A5468" }}>Reports</span><span style={{ fontWeight: "500" }}>{v.sel.reports}</span></div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Subscription</h2>
            <div style={{ background: "#F4F6FB", borderRadius: "14px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: "16px", fontWeight: "700" }}>{v.sel.plan}</span><span style={{ fontWeight: "600" }}>{v.sel.priceShown}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Started</span><span style={{ fontWeight: "600" }}>{v.sel.started}</span></div>
              {v.sel.hasDate ? (<><div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>{v.sel.dateLabel}</span><span style={{ fontWeight: "600" }}>{v.sel.date}</span></div></>) : null}
              {v.sel.hasVia ? (<><div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Paid via</span><span style={{ fontWeight: "600" }}>{v.sel.via}</span></div></>) : null}
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#4A5468" }}>Total paid</span><span style={{ fontWeight: "600" }}>{v.sel.totalPaid}</span></div>
            </div>
            {v.sel.webBilled ? (<>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                <button style={{ height: "44px", borderRadius: "12px", border: "none", background: "#3D6698", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#FFFFFF" }}>Change plan</button>
                <button style={{ height: "44px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A" }}>Cancel plan</button>
              </div>
            </>) : null}
            {v.sel.storeBilled ? (<>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", padding: "12px 14px", borderRadius: "12px", border: "1px solid #E3E8F0", fontSize: "13px", lineHeight: "1.45", color: "#3A4356" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5F86B9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0", marginTop: "1px" }}><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path></svg><span>{v.sel.storeNote}</span></div>
            </>) : null}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <h2 style={{ margin: "0 0 4px", fontSize: "16px", fontWeight: "700" }}>Payment history</h2>
            {(v.sel.history || []).map((h, h__i) => (<React.Fragment key={h__i}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 0", borderTop: "1px solid #EDF0F5", fontSize: "14px" }}><span style={{ width: "52px", color: "#4A5468" }}>{h.date}</span><span style={{ flexGrow: "1" }}>{h.what}</span><span style={{ fontWeight: "700" }}>{h.amount}</span></div>
            </React.Fragment>))}
            {v.sel.noHistory ? (<><div style={{ padding: "9px 0", borderTop: "1px solid #EDF0F5", fontSize: "14px", color: "#4A5468" }}>No payments yet.</div></>) : null}
          </div>


        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>History</h3>
          {(v.sel.history2 || []).map((h, h__i) => (<React.Fragment key={h__i}>
            <div style={{ display: "flex", gap: "10px", fontSize: "14px", lineHeight: "1.4" }}><span style={{ width: "8px", height: "8px", marginTop: "6px", borderRadius: "50%", background: "#8A94A6", flexShrink: "0" }}></span><span><span style={{ display: "block" }}><span style={{ fontWeight: "600" }}>{h.who}</span> {h.what}</span><span style={{ display: "block", fontSize: "13px", color: "#636C7E" }}>{h.when}</span></span></div>
          </React.Fragment>))}
          {v.sel.noHist ? (<><span style={{ fontSize: "14px", color: "#636C7E" }}>No admin actions yet.</span></>) : null}
        </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {v.sel.notSuspended ? (<><button onClick={v.askSuspend} style={{ flex: "1 1 0", height: "48px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Suspend</button></>) : null}
            <button onClick={v.askDeleteSel} style={{ flex: "1 1 0", height: "48px", borderRadius: "12px", border: "1.5px solid #A8457A", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#8E2F5F", cursor: "pointer" }}>Delete user</button>
          </div>

    </section>
  </main>
  </>) : null}

  {v.confirming ? (<>
    <div onClick={v.closeConfirm} style={{ position: "absolute", inset: "0", zIndex: "10", background: "rgba(20, 27, 45, 0.5)" }}></div>
    <section role="dialog" aria-modal="true" aria-labelledby="cf-title" style={{ position: "absolute", zIndex: "11", left: "16px", right: "16px", top: "220px", boxSizing: "border-box", background: "#FFFFFF", borderRadius: "24px", padding: "24px 22px 18px", display: "flex", flexDirection: "column", gap: "14px", textAlign: "center", boxShadow: "0 20px 48px rgba(20, 27, 45, 0.25)" }}>
      <h2 id="cf-title" style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "22px" }}>{v.confirmTitle}</h2>
      <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.5", color: "#4A5468" }}>{v.confirmText}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
        <button onClick={v.closeConfirm} style={{ height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Cancel</button>
        <button onClick={v.doConfirm} style={{ height: "48px", borderRadius: "14px", border: "none", background: "#A8457A", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer" }}>{v.confirmBtn}</button>
      </div>
    </section>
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
    <Link href="/users" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"></path></svg></span></span>Users</Link>
    <Link href="/bookings" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>8</span></span></span>Support</Link>
    <Link href="/more" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>16</span></span></span>More</Link>
  </nav>
</div>
  );
}
