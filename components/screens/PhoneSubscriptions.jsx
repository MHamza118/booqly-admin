'use client';
/* Generated from the Booqly Admin Panel design (PhoneSubscriptions.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { act: 'all', g: 1, period: 'This month' };
  }
  renderVals() {
    const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const raw = [
      { title: 'Clients', plans: [{ name: 'Full access', price: 4.99, users: 6200 }, { name: 'Referral plan', price: 0, users: 21400 }] },
      { title: 'Solo pros', plans: [{ name: 'Basic', price: 14.99, users: 2100 }, { name: 'Pro', price: 29.99, users: 1500 }, { name: 'Premium', price: 49.99, users: 420 }] },
      { title: 'Suite owners', plans: [{ name: 'Starter Suite', price: 49.99, users: 380 }, { name: 'Growing Suite', price: 74.99, users: 170 }, { name: 'Pro Suite', price: 99.99, users: 110 }, { name: 'Elite Suite', price: 149.99, users: 102 }] }
    ];
    let total = 0;
    let active = 0;
    const groups = raw.map((g) => {
      let gt = 0;
      let gp = 0;
      const plans = g.plans.map((p) => {
        const r = p.price * p.users;
        gt += r;
        if (p.price > 0) gp += p.users;
        return { name: p.name, priceLabel: p.price ? '$' + p.price.toFixed(2) + '/mo' : 'Free', usersLabel: p.users.toLocaleString('en-US') + ' users', revenue: money(r) };
      });
      total += gt;
      active += gp;
      return { title: g.title, plans, total: money(gt), subscribers: gp.toLocaleString('en-US') };
    });
    const groupTabs = groups.map((g, i) => {
      const on = this.state.g === i;
      return { title: g.title, on, pick: () => this.setState({ g: i }), style: 'height: 44px; border: none; border-radius: 10px; font: inherit; font-size: 13px; cursor: pointer; ' + (on ? 'background: #3D6698; color: #FFFFFF; font-weight: 600' : 'background: transparent; color: #3A4356; font-weight: 500') };
    });
    const chip = (bg, fg) => 'display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; background: ' + bg + '; color: ' + fg;
    const actions = { New: chip('#2F5A8A', '#FFFFFF'), Renewed: chip('#E4ECF7', '#1F3F66'), Upgraded: chip('#3D6698', '#FFFFFF'), Downgraded: chip('#FBF0F4', '#7A2752'), Trial: chip('#FBE1EC', '#7A2752'), Canceled: chip('#EEF1F6', '#3A4356') };
    const allAct = [
      { when: 'Nov 18, 2:14 PM', name: 'Glow Suites ATL', type: 'Suite owner', action: 'Upgraded', plan: 'Growing → Pro Suite', via: 'Web', amount: '$99.99' },
      { when: 'Nov 18, 11:02 AM', name: 'Jasmine Cole', type: 'Solo pro', action: 'Renewed', plan: 'Pro', via: 'App Store', amount: '$29.99' },
      { when: 'Nov 18, 9:40 AM', name: 'Brianna Thomas', type: 'Client', action: 'New', plan: 'Full access', via: 'Google Play', amount: '$4.99' },
      { when: 'Nov 17, 6:25 PM', name: 'Simone Grant', type: 'Solo pro', action: 'New', plan: 'Premium', via: 'Web', amount: '$49.99' },
      { when: 'Nov 17, 4:02 PM', name: 'Marcus Hill', type: 'Solo pro', action: 'Downgraded', plan: 'Pro → Basic', via: 'Web', amount: '$14.99' },
      { when: 'Nov 17, 3:10 PM', name: 'Kayla Moore', type: 'Solo pro', action: 'Trial', plan: 'Basic · ends Dec 12', via: '—', amount: '$0.00' },
      { when: 'Nov 17, 1:05 PM', name: 'Luxe Studio Collective', type: 'Suite owner', action: 'Trial', plan: 'Starter Suite · ends Dec 18', via: '—', amount: '$0.00' },
      { when: 'Nov 16, 8:47 PM', name: 'Nia Okafor', type: 'Client', action: 'Canceled', plan: 'Full access · ends Nov 30', via: 'App Store', amount: '—' },
      { when: 'Nov 16, 10:22 AM', name: 'Daniela Ruiz', type: 'Client', action: 'Renewed', plan: 'Full access', via: 'App Store', amount: '$4.99' }
    ];
    const labels = { all: 'All', New: 'New', Renewed: 'Renewed', Upgraded: 'Upgraded', Downgraded: 'Downgraded', Trial: 'Trial started', Canceled: 'Canceled' };
    const pill = (on) => 'flex-shrink: 0; height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; ' + (on ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500');
    const actFilters = Object.keys(labels).map((k) => ({ label: labels[k], on: this.state.act === k, style: pill(this.state.act === k), pick: () => this.setState({ act: k }) }));
    const list = allAct.filter((a) => this.state.act === 'all' || a.action === this.state.act);
    const activity = list.map((a, i) => ({ ...a, action: labels[a.action], actionStyle: actions[a.action], meta: [a.plan, a.via === '—' ? '' : a.via, a.when].filter(Boolean).join(' · '), rowStyle: 'padding: 14px 0; display: flex; flex-direction: column; gap: 4px; ' + (i ? 'border-top: 1px solid #EDF0F5' : '') }));
    return { groupTabs, group: groups[this.state.g], total: money(total), active: active.toLocaleString('en-US'), actFilters, activity, noAct: list.length === 0, period: this.state.period, onPeriod: (e) => this.setState({ period: e.target.value }) };
  }
}

export default function PhoneSubscriptions(props) {
  const v = useLogic(Logic, props);
  return (
<div style={{ position: "relative", width: "100%", minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <header style={{ position: "sticky", top: "0", zIndex: "5", minHeight: "64px", padding: "env(safe-area-inset-top, 0px) 16px 0", boxSizing: "border-box", background: "#FFFFFF", borderBottom: "1px solid #E3E8F0", display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "22px" }}>Booqly</span>
    <span style={{ padding: "2px 7px", borderRadius: "6px", background: "#FBE1EC", color: "#7A2752", fontSize: "11px", fontWeight: "700", letterSpacing: "1px" }}>ADMIN</span>
    <span style={{ flexGrow: "1" }}></span>
    <span aria-label="Admin account" style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#3D6698", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600" }}>A</span>
  </header>

  <main style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: "18px" }}>
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><h1 style={{ flexGrow: "1", margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Subscriptions</h1><label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", color: "#3A4356" }}><select aria-label="Period" onChange={v.onPeriod} style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "14px", fontWeight: "500", background: "#FFFFFF", color: "#141B2D" }}><option>This month</option><option>Last 7 days</option><option>Last 30 days</option><option>Last month</option><option>This year</option><option>Custom range…</option></select></label></div>
      <p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>{v.period}</p>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
      <section style={{ background: "#E4ECF7", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#2F5A8A" }}>Revenue (gross)</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#1F3F66" }}>{v.total}</div><div style={{ fontSize: "13px", color: "#2F5A8A", marginTop: "2px" }}>$168,821 after store fees</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Active paid</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px" }}>{v.active}</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>On free trial</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#141B2D" }}>1,084</div></section>
      <section style={{ background: "#FBE1EC", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#5E2141" }}>Canceled</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#4A1630" }}>212</div></section>
    </div>

    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Free trial → paid</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>Solo pros</span><span style={{ fontWeight: "700" }}>64%</span></div><div style={{ height: "8px", borderRadius: "4px", background: "#EEF1F6" }}><div style={{ height: "8px", width: "64%", borderRadius: "4px", background: "#A8457A" }}></div></div></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>Suite owners</span><span style={{ fontWeight: "700" }}>58%</span></div><div style={{ height: "8px", borderRadius: "4px", background: "#EEF1F6" }}><div style={{ height: "8px", width: "58%", borderRadius: "4px", background: "#3D6698" }}></div></div></div>
        <div style={{ fontSize: "13px", color: "#4A5468" }}>Trials that ended in the last 90 days · 1,084 on trial now</div>
      </section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Where plans are billed</h2>
        <div style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", gap: "2px" }}><div style={{ width: "41%", background: "#3D6698" }}></div><div style={{ width: "22%", background: "#9CB7DC" }}></div><div style={{ width: "37%", background: "#E0A3BD" }}></div></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#3D6698" }}></span><span style={{ flexGrow: "1" }}>App Store · 41%</span><span style={{ fontWeight: "600" }}>$76,440</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#9CB7DC" }}></span><span style={{ flexGrow: "1" }}>Google Play · 22%</span><span style={{ fontWeight: "600" }}>$41,017</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#E0A3BD" }}></span><span style={{ flexGrow: "1" }}>Web · 37%</span><span style={{ fontWeight: "600" }}>$68,983</span></div>
        </div>
      </section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Referral plan (free)</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Clients on it</div><div style={{ fontSize: "18px", fontWeight: "700" }}>21,400</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Still active at 90 days</div><div style={{ fontSize: "18px", fontWeight: "700" }}>78%</div></div>
        </div>
        <div style={{ fontSize: "13px", color: "#3A4356" }}><span style={{ fontWeight: "700", color: "#2F5A8A" }}>3,120</span> upgraded to Full access ($4.99) this year</div>
      </section>
    </div>

    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>Plans</h2>
      <div role="group" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "14px" }}>
        {(v.groupTabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.title}</button></React.Fragment>))}
      </div>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "4px 16px 14px", display: "flex", flexDirection: "column" }}>
        {(v.group.plans || []).map((p, p__i) => (<React.Fragment key={p__i}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 0", borderBottom: "1px solid #EDF0F5" }}>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{p.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{p.priceLabel} · {p.usersLabel}</span></span>
            <span style={{ fontSize: "15px", fontWeight: "700" }}>{p.revenue}</span>
          </div>
        </React.Fragment>))}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px", padding: "12px 14px", borderRadius: "12px", background: "#F4F6FB" }}>
          <span style={{ fontSize: "14px", fontWeight: "600" }}>Total monthly · {v.group.subscribers} paid</span>
          <span style={{ fontSize: "16px", fontWeight: "700" }}>{v.group.total}</span>
        </div>
      </section>
    </div>

    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>Activity</h2>
      <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>
        {(v.actFilters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}
      </div>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {(v.activity || []).map((a, a__i) => (<React.Fragment key={a__i}>
          <div style={css(a.rowStyle)}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={css(a.actionStyle)}>{a.action}</span>
              <span style={{ flexGrow: "1" }}></span>
              <span style={{ fontSize: "15px", fontWeight: "700" }}>{a.amount}</span>
            </div>
            <div style={{ fontSize: "15px", fontWeight: "600" }}>{a.name} <span style={{ fontWeight: "400", fontSize: "13px", color: "#4A5468" }}>· {a.type}</span></div>
            <div style={{ fontSize: "13px", color: "#4A5468" }}>{a.meta}</div>
          </div>
        </React.Fragment>))}
        {v.noAct ? (<><div style={{ padding: "24px 0", textAlign: "center", fontSize: "14px", color: "#4A5468" }}>Nothing here.</div></>) : null}
      </section>
    </div>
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
