'use client';
/* Generated from the Booqly Admin Panel design (Subscriptions.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';
import AdminSidebar from './AdminSidebar';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { act: 'all', period: 'This month', toast: '' };
  }
  renderVals() {
    const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const raw = [
      { title: 'Clients', plans: [
        { name: 'Full access', price: 4.99, users: 6200 },
        { name: 'Referral plan', price: 0, users: 21400, note: 'Free · referred providers only' }
      ] },
      { title: 'Solo pros', plans: [
        { name: 'Basic', price: 14.99, users: 2100 },
        { name: 'Pro', price: 29.99, users: 1500 },
        { name: 'Premium', price: 49.99, users: 420 }
      ] },
      { title: 'Suite owners', plans: [
        { name: 'Starter Suite', price: 49.99, users: 380 },
        { name: 'Growing Suite', price: 74.99, users: 170 },
        { name: 'Pro Suite', price: 99.99, users: 110 },
        { name: 'Elite Suite', price: 149.99, users: 102 }
      ] }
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
        return {
          name: p.name,
          priceLabel: p.price ? '$' + p.price.toFixed(2) + '/mo' : 'Free',
          usersLabel: p.users.toLocaleString('en-US') + ' users',
          revenue: money(r)
        };
      });
      total += gt;
      active += gp;
      return { title: g.title, plans, total: money(gt), subscribers: gp.toLocaleString('en-US') };
    });
    const chip = (bg, fg) => 'display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; margin-right: 4px; background: ' + bg + '; color: ' + fg;
    const actions = {
      New: chip('#2F5A8A', '#FFFFFF'),
      Renewed: chip('#E4ECF7', '#1F3F66'),
      Upgraded: chip('#3D6698', '#FFFFFF'), Downgraded: chip('#FBF0F4', '#7A2752'),
      Trial: chip('#FFFFFF', '#2F5A8A') + '; box-shadow: inset 0 0 0 1px #8A94A6',
      Canceled: chip('#EEF1F6', '#3A4356')
    };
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
    const actFilters = Object.keys(labels).map((k) => ({
      label: labels[k], on: this.state.act === k,
      style: 'height: 36px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; ' + (this.state.act === k ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500'),
      pick: () => this.setState({ act: k })
    }));
    const activity = allAct.filter((a) => this.state.act === 'all' || a.action === this.state.act).map((a) => ({ ...a, action: labels[a.action], actionStyle: actions[a.action] }));
    return { groups, total: money(total), active: active.toLocaleString('en-US'), actFilters, activity, period: this.state.period, onPeriod: (e) => this.setState({ period: e.target.value }) };
  }
}

export default function Subscriptions(props) {
  const v = useLogic(Logic, props);
  return (
<div style={{ minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <div className="adm-side" style={{ flex: "0 0 240px", background: "#FFFFFF", borderRight: "1px solid #E3E8F0" }}>
    <AdminSidebar active="subscriptions" />
  </div>

  <main style={{ flex: "999 1 560px", minWidth: "0", padding: "32px 36px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1200px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
      <div style={{ flexGrow: "1" }}><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "30px" }}>Subscriptions</h1>
      <p style={{ margin: "4px 0 0", fontSize: "15px", color: "#4A5468" }}>{v.period}</p></div>
      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", color: "#3A4356" }}><span>Period</span><select aria-label="Period" onChange={v.onPeriod} style={{ height: "44px", border: "1px solid #8A94A6", borderRadius: "12px", padding: "0 12px", font: "inherit", fontSize: "14px", fontWeight: "500", background: "#FFFFFF", color: "#141B2D" }}><option>This month</option><option>Last 7 days</option><option>Last 30 days</option><option>Last month</option><option>This year</option><option>Custom range…</option></select></label>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
      <section style={{ background: "#E4ECF7", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#2F5A8A" }}>Revenue (gross)</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px", color: "#1F3F66" }}>{v.total}</div><div style={{ fontSize: "13px", color: "#2F5A8A" }}>$168,821 after store fees</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#4A5468" }}>Active paid</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px" }}>{v.active}</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#4A5468" }}>On free trial</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px" }}>1,084</div></section>
      <section style={{ background: "#FBE1EC", borderRadius: "16px", padding: "20px" }}><div style={{ fontSize: "14px", color: "#5E2141" }}>Canceled this month</div><div style={{ fontSize: "30px", fontWeight: "700", marginTop: "6px", color: "#4A1630" }}>212</div></section>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Free trial → paid</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>Solo pros</span><span style={{ fontWeight: "700" }}>64%</span></div><div style={{ height: "8px", borderRadius: "4px", background: "#EEF1F6" }}><div style={{ height: "8px", width: "64%", borderRadius: "4px", background: "#A8457A" }}></div></div></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>Suite owners</span><span style={{ fontWeight: "700" }}>58%</span></div><div style={{ height: "8px", borderRadius: "4px", background: "#EEF1F6" }}><div style={{ height: "8px", width: "58%", borderRadius: "4px", background: "#3D6698" }}></div></div></div>
        <div style={{ fontSize: "12px", color: "#4A5468" }}>Trials that ended in the last 90 days · 1,084 on trial now</div>
      </section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Where plans are billed</h2>
        <div style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", gap: "2px" }}><div style={{ width: "41%", background: "#3D6698" }}></div><div style={{ width: "22%", background: "#9CB7DC" }}></div><div style={{ width: "37%", background: "#E0A3BD" }}></div></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#3D6698" }}></span><span style={{ flexGrow: "1" }}>App Store · 41%</span><span style={{ fontWeight: "600" }}>$76,440</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#9CB7DC" }}></span><span style={{ flexGrow: "1" }}>Google Play · 22%</span><span style={{ fontWeight: "600" }}>$41,017</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#E0A3BD" }}></span><span style={{ flexGrow: "1" }}>Web · 37%</span><span style={{ fontWeight: "600" }}>$68,983</span></div>
        </div>
      </section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <h2 style={{ margin: "0", fontSize: "16px", fontWeight: "700" }}>Referral plan (free)</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>Clients on it</div><div style={{ fontSize: "18px", fontWeight: "700" }}>21,400</div></div>
          <div style={{ background: "#F4F6FB", borderRadius: "12px", padding: "10px 12px" }}><div style={{ fontSize: "12px", color: "#4A5468" }}>Still active at 90 days</div><div style={{ fontSize: "18px", fontWeight: "700" }}>78%</div></div>
        </div>
        <div style={{ fontSize: "13px", color: "#3A4356" }}><span style={{ fontWeight: "700", color: "#2F5A8A" }}>3,120</span> upgraded to Full access ($4.99) this year</div>
      </section>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px", alignItems: "start" }}>
      {(v.groups || []).map((g, g__i) => (<React.Fragment key={g__i}>
        <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "20px 22px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingBottom: "10px" }}>
            <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>{g.title}</h2>
            <span style={{ fontSize: "13px", color: "#4A5468" }}>{g.subscribers} paid</span>
          </div>
          {(g.plans || []).map((p, p__i) => (<React.Fragment key={p__i}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #EDF0F5" }}>
              <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{p.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{p.priceLabel} · {p.usersLabel}</span></span>
              <span style={{ fontSize: "15px", fontWeight: "700" }}>{p.revenue}</span>
            </div>
          </React.Fragment>))}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px", padding: "12px 14px", borderRadius: "12px", background: "#F4F6FB" }}>
            <span style={{ fontSize: "14px", fontWeight: "600" }}>Total monthly</span>
            <span style={{ fontSize: "17px", fontWeight: "700" }}>{g.total}</span>
          </div>
        </section>
      </React.Fragment>))}
    </div>

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", padding: "18px 22px 12px" }}>
        <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>Subscription activity</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {(v.actFilters || []).map((f, f__i) => (<React.Fragment key={f__i}>
            <button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button>
          </React.Fragment>))}
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", minWidth: "760px", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead><tr style={{ textAlign: "left", color: "#4A5468", fontSize: "12px" }}><th style={{ padding: "10px 22px", fontWeight: "600" }}>DATE &amp; TIME</th><th style={{ padding: "10px 12px", fontWeight: "600" }}>USER</th><th style={{ padding: "10px 12px", fontWeight: "600" }}>WHAT HAPPENED</th><th style={{ padding: "10px 12px", fontWeight: "600" }}>PAID VIA</th><th style={{ padding: "10px 22px 10px 12px", fontWeight: "600", textAlign: "right" }}>AMOUNT</th></tr></thead>
          <tbody>
            {(v.activity || []).map((a, a__i) => (<React.Fragment key={a__i}>
              <tr>
                <td style={{ padding: "12px 22px", borderTop: "1px solid #EDF0F5", color: "#3A4356", whiteSpace: "nowrap" }}>{a.when}</td>
                <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}><span style={{ display: "block", fontWeight: "600" }}>{a.name}</span><span style={{ display: "block", fontSize: "12px", color: "#4A5468" }}>{a.type}</span></td>
                <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}><span style={css(a.actionStyle)}>{a.action}</span> <span style={{ fontWeight: "600" }}>{a.plan}</span></td>
                <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5", color: "#3A4356" }}>{a.via}</td>
                <td style={{ padding: "12px 22px 12px 12px", borderTop: "1px solid #EDF0F5", textAlign: "right", fontWeight: "700" }}>{a.amount}</td>
              </tr>
            </React.Fragment>))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", padding: "12px 20px", borderTop: "1px solid #EDF0F5", fontSize: "14px", color: "#3A4356" }}>
          <span style={{ flexGrow: "1" }}>Showing <strong>1–9 of 3,482 this month</strong></span>
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>Rows per page <select aria-label="Rows per page" style={{ height: "36px", border: "1px solid #8A94A6", borderRadius: "10px", padding: "0 8px", font: "inherit", fontSize: "14px", background: "#FFFFFF" }}><option>25</option><option>50</option><option>100</option></select></label>
          <button disabled aria-label="Previous page" style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #D5DCE7", background: "#F4F6FB", color: "#8A94A6", font: "inherit", fontSize: "16px", cursor: "not-allowed" }}>‹</button>
          <button aria-label="Next page" style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", color: "#2F5A8A", font: "inherit", fontSize: "16px", cursor: "pointer" }}>›</button>
        </div>
    </section>
  </main>
</div>
  );
}
