'use client';
/* Generated from the Booqly Admin Panel design (PhoneOverview.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { sec: 0, period: 'This month' };
  }
  renderVals() {
    const dot = (c) => 'width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; background: ' + c;
    const raw = [
      { title: 'Clients', users: '39,120', bookingsLabel: 'Bookings made', bookings: '18,940', paid: '6,200', revenue: '$30,938', extraLabel: 'Avg. bookings', extra: '2.4', color: '#5F86B9' },
      { title: 'Solo pros', users: '7,860', bookingsLabel: 'Bookings received', bookings: '11,280', paid: '4,020', revenue: '$97,460', extraLabel: 'Avg. rating', extra: '4.8 ★', color: '#A8457A' },
      { title: 'Suite owners', users: '1,230', bookingsLabel: 'Bookings received', bookings: '7,660', paid: '762', revenue: '$58,042', extraLabel: 'Team members', extra: '4,310', color: '#3D6698' }
    ];
    const secTabs = raw.map((s, i) => {
      const on = this.state.sec === i;
      return { title: s.title, on, pick: () => this.setState({ sec: i }), style: 'height: 44px; border: none; border-radius: 10px; font: inherit; font-size: 13px; cursor: pointer; ' + (on ? 'background: #3D6698; color: #FFFFFF; font-weight: 600' : 'background: transparent; color: #3A4356; font-weight: 500') };
    });
    const sr = raw[this.state.sec];
    const sec = { ...sr, dotStyle: dot(sr.color) };
    const split = [
      { label: 'Completed', n: 15200, color: '#3D6698' },
      { label: 'Upcoming', n: 2410, color: '#9CB7DC' },
      { label: 'Cancelled', n: 1020, color: '#A8457A' },
      { label: 'No-shows', n: 310, color: '#C9D1DE' }
    ];
    const tot = split.reduce((a, b) => a + b.n, 0);
    const bookingSplit = split.map((b) => ({
      label: b.label, value: b.n.toLocaleString('en-US'),
      segStyle: 'height: 100%; width: ' + ((b.n / tot) * 100).toFixed(1) + '%; background: ' + b.color,
      dotStyle: 'width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; background: ' + b.color
    }));
    const colors = { Client: '#4A70A3', 'Solo pro': '#A8457A', 'Suite owner': '#3D6698' };
    const purchases = [
      { name: 'Glow Suites ATL', type: 'Suite owner', action: 'Upgraded to', plan: 'Pro Suite', when: '2:14 PM', amount: '$99.99' },
      { name: 'Jasmine Cole', type: 'Solo pro', action: 'Renewed', plan: 'Pro', when: '11:02 AM', amount: '$29.99' },
      { name: 'Brianna Thomas', type: 'Client', action: 'Bought', plan: 'Full access', when: '9:40 AM', amount: '$4.99' },
      { name: 'Simone Grant', type: 'Solo pro', action: 'Bought', plan: 'Premium', when: 'Yesterday', amount: '$49.99' },
      { name: 'Kayla Moore', type: 'Solo pro', action: 'Trial ·', plan: 'Basic', when: 'Yesterday', amount: '$0.00' }
    ].map((p) => ({
      ...p,
      ini: p.name.split(' ').map((w) => w[0]).slice(0, 2).join(''),
      avStyle: 'width: 36px; height: 36px; border-radius: 50%; background: ' + colors[p.type] + '; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0'
    }));
    const chip = (bg, fg) => 'padding: 3px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; white-space: nowrap; background: ' + bg + '; color: ' + fg;
    const tickets = [
      { subject: 'Charged twice for one booking', user: 'Brianna Thomas', age: '2h', status: 'Open', style: chip('#FBE1EC', '#7A2752') },
      { subject: 'Can’t upgrade my plan', user: 'Kayla Moore', age: '5h', status: 'Open', style: chip('#FBE1EC', '#7A2752') },
      { subject: 'Payout still pending', user: 'Glow Suites ATL', age: '1d', status: 'Replied', style: chip('#E4ECF7', '#1F3F66') }
    ];
    return { secTabs, sec, bookingSplit, purchases, tickets, period: this.state.period, onPeriod: (e) => this.setState({ period: e.target.value }) };
  }
}

export default function PhoneOverview(props) {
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
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><h1 style={{ flexGrow: "1", margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Overview</h1><label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", color: "#3A4356" }}><select aria-label="Period" onChange={v.onPeriod} style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "14px", fontWeight: "500", background: "#FFFFFF", color: "#141B2D" }}><option>This month</option><option>Last 7 days</option><option>Last 30 days</option><option>Last month</option><option>This year</option><option>Custom range…</option></select></label></div>
      <p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>{v.period}</p>
    </div>

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px 2px", display: "flex", flexDirection: "column" }}>
      <h2 style={{ margin: "0 0 8px", fontSize: "17px", fontWeight: "700" }}>Needs attention</h2>
      <Link href="/verification" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "34px", height: "34px", padding: "0 8px", boxSizing: "border-box", borderRadius: "10px", background: "#FBE1EC", color: "#7A2752", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>6</span><span style={{ flexGrow: "1", fontSize: "15px", fontWeight: "500" }}>documents to verify</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg></Link><Link href="/moderation" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "34px", height: "34px", padding: "0 8px", boxSizing: "border-box", borderRadius: "10px", background: "#FBE1EC", color: "#7A2752", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>10</span><span style={{ flexGrow: "1", fontSize: "15px", fontWeight: "500" }}>reports to moderate</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg></Link><Link href="/bookings" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "34px", height: "34px", padding: "0 8px", boxSizing: "border-box", borderRadius: "10px", background: "#FBE1EC", color: "#7A2752", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>5</span><span style={{ flexGrow: "1", fontSize: "15px", fontWeight: "500" }}>bookings with issues</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg></Link><Link href="/payments" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "34px", height: "34px", padding: "0 8px", boxSizing: "border-box", borderRadius: "10px", background: "#FBE1EC", color: "#7A2752", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>4</span><span style={{ flexGrow: "1", fontSize: "15px", fontWeight: "500" }}>failed payments</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg></Link><Link href="/payments" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "34px", height: "34px", padding: "0 8px", boxSizing: "border-box", borderRadius: "10px", background: "#FBE1EC", color: "#7A2752", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>3</span><span style={{ flexGrow: "1", fontSize: "15px", fontWeight: "500" }}>pros with Stripe issues</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg></Link>
    </section>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Total users</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#141B2D" }}>48,210</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600", marginTop: "2px" }}>+2,964 this month</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Bookings</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#141B2D" }}>18,940</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600", marginTop: "2px" }}>+4.8% vs Oct</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Paid subscribers</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#141B2D" }}>10,982</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600", marginTop: "2px" }}>+1,084 on trial</div></section>
      <section style={{ background: "#E4ECF7", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#2F5A8A" }}>Subscription revenue</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#1F3F66" }}>$186,440</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600", marginTop: "2px" }}>Gross · $168,821 after store fees</div></section>
      <section style={{ gridColumn: "span 2", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Booqly fee (1.5%)</div><div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px", color: "#141B2D" }}>$11,211</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600", marginTop: "2px" }}>From $812,400 in bookings</div></section>
    </div>


    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>By section</h2>
      <div role="group" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "14px" }}>
        {(v.secTabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.title}</button></React.Fragment>))}
      </div>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={css(v.sec.dotStyle)}></span><span style={{ fontSize: "16px", fontWeight: "700", flexGrow: "1" }}>{v.sec.title}</span><span style={{ fontSize: "13px", color: "#4A5468" }}>{v.sec.users} users</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>{v.sec.bookingsLabel}</div><div style={{ fontSize: "18px", fontWeight: "700" }}>{v.sec.bookings}</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Paid subscribers</div><div style={{ fontSize: "18px", fontWeight: "700" }}>{v.sec.paid}</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Monthly revenue</div><div style={{ fontSize: "18px", fontWeight: "700" }}>{v.sec.revenue}</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>{v.sec.extraLabel}</div><div style={{ fontSize: "18px", fontWeight: "700" }}>{v.sec.extra}</div></div>
        </div>
      </section>
    </div>

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>Bookings this month</h2><span style={{ fontSize: "13px", color: "#4A5468" }}>18,940</span></div>
      <div style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", gap: "2px" }}>
        {(v.bookingSplit || []).map((b, b__i) => (<React.Fragment key={b__i}><div style={css(b.segStyle)}></div></React.Fragment>))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
        {(v.bookingSplit || []).map((b, b__i) => (<React.Fragment key={b__i}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={css(b.dotStyle)}></span><span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{b.label}</span><span style={{ display: "block", fontSize: "16px", fontWeight: "700" }}>{b.value}</span></span></div>
        </React.Fragment>))}
      </div>
    </section>

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px 4px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingBottom: "6px" }}><h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>Latest purchases</h2><Link href="/subscriptions" style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none", color: "#2F5A8A" }}>See all</Link></div>
      {(v.purchases || []).map((p, p__i) => (<React.Fragment key={p__i}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 0", borderTop: "1px solid #EDF0F5" }}>
          <span style={css(p.avStyle)}>{p.ini}</span>
          <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{p.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{p.action} {p.plan} · {p.when}</span></span>
          <span style={{ fontSize: "15px", fontWeight: "700" }}>{p.amount}</span>
        </div>
      </React.Fragment>))}
    </section>

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "14px 16px 4px", display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><h2 style={{ margin: "0", fontSize: "17px", fontWeight: "700" }}>Support</h2><Link href="/support" style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none", color: "#2F5A8A" }}>Open</Link></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
        <div style={{ background: "#FBE1EC", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#5E2141" }}>Open tickets</div><div style={{ fontSize: "18px", fontWeight: "700", color: "#4A1630" }}>8</div></div>
        <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Avg. first reply</div><div style={{ fontSize: "18px", fontWeight: "700" }}>1h 12m</div></div>
      </div>
      <div>
        {(v.tickets || []).map((t, t__i) => (<React.Fragment key={t__i}>
          <Link href="/support" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "14px", fontWeight: "600" }}>{t.subject}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{t.user} · {t.age}</span></span>
            <span style={css(t.style)}>{t.status}</span>
          </Link>
        </React.Fragment>))}
      </div>
    </section>
  </main>
  <nav aria-label="Admin" style={{ position: "sticky", bottom: "0", zIndex: "5", marginTop: "auto", minHeight: "78px", padding: "8px 10px calc(14px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", background: "#FFFFFF", borderTop: "1px solid #E3E8F0", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
    <Link href="/" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path></svg></span></span>Overview</Link>
    <Link href="/users" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"></path></svg></span></span>Users</Link>
    <Link href="/bookings" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>8</span></span></span>Support</Link>
    <Link href="/more" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>16</span></span></span>More</Link>
  </nav>
</div>
  );
}
