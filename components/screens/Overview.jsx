'use client';
/* Generated from the Booqly Admin Panel design (Main.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';
import AdminSidebar from './AdminSidebar';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { period: 'This month' };
  }
  renderVals() {
    const dot = (c) => 'width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; background: ' + c;
    const sections = [
      { title: 'Clients', users: '39,120', bookingsLabel: 'Bookings made', bookings: '18,940', paid: '6,200', revenue: '$30,938', extraLabel: 'Avg. bookings / client', extra: '2.4', color: '#5F86B9' },
      { title: 'Solo pros', users: '7,860', bookingsLabel: 'Bookings received', bookings: '11,280', paid: '4,020', revenue: '$97,460', extraLabel: 'Avg. rating', extra: '4.8 ★', color: '#A8457A' },
      { title: 'Suite owners', users: '1,230', bookingsLabel: 'Bookings received', bookings: '7,660', paid: '762', revenue: '$58,042', extraLabel: 'Team members', extra: '4,310', color: '#3D6698' }
    ].map((s) => ({ ...s, dotStyle: dot(s.color) }));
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
      { name: 'Glow Suites ATL', type: 'Suite owner', action: 'Upgraded to', plan: 'Pro Suite', when: 'Today, 2:14 PM', amount: '$99.99' },
      { name: 'Jasmine Cole', type: 'Solo pro', action: 'Renewed', plan: 'Pro', when: 'Today, 11:02 AM', amount: '$29.99' },
      { name: 'Brianna Thomas', type: 'Client', action: 'Bought', plan: 'Full access', when: 'Today, 9:40 AM', amount: '$4.99' },
      { name: 'Simone Grant', type: 'Solo pro', action: 'Bought', plan: 'Premium', when: 'Yesterday, 6:25 PM', amount: '$49.99' },
      { name: 'Kayla Moore', type: 'Solo pro', action: 'Started trial ·', plan: 'Basic', when: 'Yesterday, 3:10 PM', amount: '$0.00' }
    ].map((p) => ({
      ...p,
      ini: p.name.split(' ').map((w) => w[0]).slice(0, 2).join(''),
      avStyle: 'width: 36px; height: 36px; border-radius: 50%; background: ' + colors[p.type] + '; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0'
    }));
    const chip = (bg, fg) => 'padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; background: ' + bg + '; color: ' + fg;
    const tickets = [
      { subject: 'Charged twice for one booking', user: 'Brianna Thomas', age: '2h', status: 'Open', style: chip('#FBE1EC', '#7A2752') },
      { subject: 'Can’t upgrade my plan', user: 'Kayla Moore', age: '5h', status: 'Open', style: chip('#FBE1EC', '#7A2752') },
      { subject: 'Payout still pending', user: 'Glow Suites ATL', age: '1d', status: 'Replied', style: chip('#E4ECF7', '#1F3F66') }
    ];
    return { sections, bookingSplit, purchases, tickets, period: this.state.period, onPeriod: (e) => this.setState({ period: e.target.value }) };
  }
}

export default function Overview(props) {
  const v = useLogic(Logic, props);
  return (
<div style={{ minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <div className="adm-side" style={{ flex: "0 0 240px", background: "#FFFFFF", borderRight: "1px solid #E3E8F0" }}>
    <AdminSidebar active="overview" />
  </div>

  <main style={{ flex: "999 1 560px", minWidth: "0", padding: "32px 36px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1200px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
      <div style={{ flexGrow: "1" }}><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "30px" }}>Overview</h1>
      <p style={{ margin: "4px 0 0", fontSize: "15px", color: "#4A5468" }}>{v.period} · compared with the period before</p></div>
      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", color: "#3A4356" }}><span>Period</span><select aria-label="Period" onChange={v.onPeriod} style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "14px", fontWeight: "500", background: "#FFFFFF", color: "#141B2D" }}><option>This month</option><option>Last 7 days</option><option>Last 30 days</option><option>Last month</option><option>This year</option><option>Custom range…</option></select></label>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#4A5468" }}>Total users</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px" }}>48,210</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600" }}>+2,964 this month</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#4A5468" }}>Bookings</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px" }}>18,940</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600" }}>+4.8% vs October</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#4A5468" }}>Paid subscribers</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px" }}>10,982</div><div style={{ fontSize: "13px", color: "#4A5468" }}>+ 1,084 on free trial</div></section>
      <section style={{ background: "#E4ECF7", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#2F5A8A" }}>Subscription revenue (gross)</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px", color: "#1F3F66" }}>$186,440</div><div style={{ fontSize: "13px", color: "#2F5A8A" }}>$168,821 after store fees</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#4A5468" }}>Booqly fee (1.5%)</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px" }}>$11,211</div><div style={{ fontSize: "13px", color: "#2F5A8A", fontWeight: "600" }}>From $812,400 in bookings</div></section>
    </div>

    <div>
      <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: "700" }}>Needs attention</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px" }}><Link href="/verification" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E8F0", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "40px", height: "40px", padding: "0 8px", boxSizing: "border-box", borderRadius: "12px", background: "#FBE1EC", color: "#7A2752", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>6</span><span style={{ fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>documents to verify</span></Link><Link href="/moderation" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E8F0", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "40px", height: "40px", padding: "0 8px", boxSizing: "border-box", borderRadius: "12px", background: "#FBE1EC", color: "#7A2752", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>10</span><span style={{ fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>reports to moderate</span></Link><Link href="/bookings" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E8F0", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "40px", height: "40px", padding: "0 8px", boxSizing: "border-box", borderRadius: "12px", background: "#FBE1EC", color: "#7A2752", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>5</span><span style={{ fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>bookings with issues</span></Link><Link href="/payments" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E8F0", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "40px", height: "40px", padding: "0 8px", boxSizing: "border-box", borderRadius: "12px", background: "#FBE1EC", color: "#7A2752", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>4</span><span style={{ fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>failed payments</span></Link><Link href="/payments" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E8F0", textDecoration: "none", color: "#141B2D" }}><span style={{ minWidth: "40px", height: "40px", padding: "0 8px", boxSizing: "border-box", borderRadius: "12px", background: "#FBE1EC", color: "#7A2752", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>3</span><span style={{ fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>pros with Stripe issues</span></Link></div>
    </div>

    <div>
      <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: "700" }}>By section</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
        {(v.sections || []).map((s, s__i) => (<React.Fragment key={s__i}>
          <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={css(s.dotStyle)}></span>
              <h3 style={{ margin: "0", fontSize: "17px", fontWeight: "700", flexGrow: "1" }}>{s.title}</h3>
              <span style={{ fontSize: "13px", color: "#4A5468" }}>{s.users} users</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
              <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>{s.bookingsLabel}</div><div style={{ fontSize: "20px", fontWeight: "700" }}>{s.bookings}</div></div>
              <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>Paid subscribers</div><div style={{ fontSize: "20px", fontWeight: "700" }}>{s.paid}</div></div>
              <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>Monthly revenue</div><div style={{ fontSize: "20px", fontWeight: "700" }}>{s.revenue}</div></div>
              <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>{s.extraLabel}</div><div style={{ fontSize: "20px", fontWeight: "700" }}>{s.extra}</div></div>
            </div>
          </section>
        </React.Fragment>))}
      </div>
    </div>

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>Bookings this month</h2><span style={{ fontSize: "13px", color: "#4A5468" }}>18,940 total</span></div>
      <div style={{ display: "flex", height: "14px", borderRadius: "7px", overflow: "hidden", gap: "2px" }}>
        {(v.bookingSplit || []).map((b, b__i) => (<React.Fragment key={b__i}><div style={css(b.segStyle)}></div></React.Fragment>))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "10px" }}>
        {(v.bookingSplit || []).map((b, b__i) => (<React.Fragment key={b__i}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><span style={css(b.dotStyle)}></span><span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{b.label}</span><span style={{ display: "block", fontSize: "18px", fontWeight: "700" }}>{b.value}</span></span></div>
        </React.Fragment>))}
      </div>
    </section>

    <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
      <section style={{ flex: "3 1 460px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "18px 22px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingBottom: "8px" }}>
          <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>Latest subscription purchases</h2>
          <Link href="/subscriptions" style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>See all</Link>
        </div>
        {(v.purchases || []).map((p, p__i) => (<React.Fragment key={p__i}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "11px 0", borderTop: "1px solid #EDF0F5" }}>
            <span style={css(p.avStyle)}>{p.ini}</span>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{p.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{p.action} {p.plan} · {p.when}</span></span>
            <span style={{ fontSize: "15px", fontWeight: "700" }}>{p.amount}</span>
          </div>
        </React.Fragment>))}
      </section>

      <section style={{ flex: "2 1 320px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "18px 22px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>Support</h2>
          <Link href="/support" style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>Open support</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
          <div style={{ background: "#FBE1EC", borderRadius: "12px", padding: "12px" }}><div style={{ fontSize: "12px", color: "#5E2141" }}>Open tickets</div><div style={{ fontSize: "20px", fontWeight: "700", color: "#4A1630" }}>8</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>Avg. first reply</div><div style={{ fontSize: "20px", fontWeight: "700" }}>1h 12m</div></div>
        </div>
        {(v.tickets || []).map((t, t__i) => (<React.Fragment key={t__i}>
          <Link href="/support" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 0", borderTop: "1px solid #EDF0F5", textDecoration: "none", color: "#141B2D" }}>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "14px", fontWeight: "600" }}>{t.subject}</span><span style={{ display: "block", fontSize: "12px", color: "#4A5468" }}>{t.user} · {t.age}</span></span>
            <span style={css(t.style)}>{t.status}</span>
          </Link>
        </React.Fragment>))}
      </section>
    </div>
  </main>
</div>
  );
}
