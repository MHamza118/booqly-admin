'use client';
/* Generated from the Booqly Admin Panel design (PhoneModeration.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: props.tab || 'reviews', filter: 'open', sel: props.item || null, status: {}, toast: '', confirm: null, log: {}, undoSnap: null, reveal: {} };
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
    const raw = [
      { id: 'r1', kind: 'review', title: 'Review shares a phone number', who: 'Jordan Lee', about: 'Simone Grant', booking: 'BQ-10477', stars: 4, text: 'Great braids! If you want her cheaper, text her directly at 404-•••-••19.', reason: 'Flagged automatically: personal contact details in a review.', check: 'Booked and paid in Booqly. Rest of the review is fine.', age: '1h' },
      { id: 'r2', kind: 'review', title: 'Provider says review is unfair', who: 'Tasha Green', about: 'Christine (Glow Suites ATL)', booking: 'BQ-10463', stars: 1, text: 'My lashes fell out within 3 days and she wouldn’t fix them.', reason: 'Reported by the provider.', check: 'Booked and paid in Booqly, so this is a real client.', age: '4h' },
      { id: 'r3', kind: 'review', title: 'Offensive language', who: 'Kevin T.', about: 'Jasmine Cole', booking: 'BQ-10412', stars: 1, text: 'This review contains a slur and is hidden.', hiddenText: 'You were rude and your work is [slur]. Never going back.', reason: 'Flagged automatically for offensive words.', check: 'Reviewer has 2 earlier reviews removed.', age: '6h' },
      { id: 'r4', kind: 'review', title: 'Possible fake reviews', who: 'Mia R.', about: 'Simone Grant', booking: 'BQ-10469', stars: 5, text: 'Amazing!!! Best stylist in Atlanta!!!', reason: '3 new accounts on the same phone each booked a $5 service and left 5 stars today.', check: 'All 3 bookings were marked completed within 10 minutes.', age: '9h' },
      { id: 'r5', kind: 'review', title: 'Review is about another provider', who: 'Renee Jackson', about: 'Kayla Moore', booking: 'BQ-10451', stars: 2, text: 'Nails lifted after a week. The salon on 5th St was way better.', reason: 'Reported by the provider: client mixed her up with another salon.', check: 'Booking BQ-10451 was a gel manicure with Kayla on Nov 21.', age: '1d' },
      { id: 'c1', kind: 'content', type: 'Chat message', title: 'Asked to pay outside Booqly', who: 'Jasmine Cole', about: 'to Quincy Batson', text: '“Pay me on Cash App instead so we skip the app fees. I’ll cancel the booking on here.”', reason: 'Reported by Quincy Batson · booking BQ-10497', check: 'First report for this provider.', age: '2h' },
      { id: 'c2', kind: 'content', type: 'Photo in chat', title: 'Inappropriate photo', who: 'Unknown sender · user #48113', about: 'to Brianna Thomas', text: 'Photo hidden until you choose to view it.', reason: 'Reported by Brianna Thomas', check: 'Sender has no bookings. Account is 2 days old.', age: '3h', hiddenPhoto: true },
      { id: 'c3', kind: 'content', type: 'Service listing', title: 'Unlicensed injectables', who: 'Marcus Hill', about: 'Service: “Botox $50, no licence needed”', text: 'Botox touch-ups, $50. No licence needed, I come to you!', reason: 'Flagged automatically: injectables need a verified licence.', check: 'Provider has no medical licence on file.', age: '5h' },
      { id: 'c4', kind: 'content', type: 'Profile', title: 'Impersonation', who: '“Glow Suite ATL”', about: 'Copies Glow Suites ATL photos and name', text: 'Profile uses the real suite’s photos and a near-identical name.', reason: 'Reported by Glow Suites ATL (owner)', check: 'Created 4 days ago. 6 clients messaged it.', age: '1d' },
      { id: 'c5', kind: 'content', type: 'Chat messages', title: 'Harassment', who: 'Devon Price', about: 'to Nia Okafor', text: '14 messages in 2 hours after the client cancelled, including threats.', reason: 'Reported by Nia Okafor', check: 'Safety case: should go to senior support.', age: '1d' }
    ];
    const all = raw.map((m) => ({ ...m, status: st.status[m.id] || 'Needs review' }));
    const stStyle = { 'Needs review': chip('#FBE1EC', '#7A2752'), Kept: chip('#3D6698', '#FFFFFF'), Removed: chip('#EEF1F6', '#3A4356'), Dismissed: chip('#EEF1F6', '#3A4356'), Escalated: chip('#141B2D', '#FFFFFF'), 'User suspended': chip('#A8457A', '#FFFFFF') };
    const tabs = [['reviews', 'Reviews'], ['content', 'Messages & content']].map(([id, label]) => ({ label: label + ' · ' + all.filter((m) => (id === 'reviews' ? m.kind === 'review' : m.kind === 'content') && m.status === 'Needs review').length, on: st.tab === id, style: SEG(st.tab === id), pick: () => this.setState({ tab: id, sel: null }) }));
    const kind = st.tab === 'reviews' ? 'review' : 'content';
    const list = all.filter((m) => m.kind === kind && (st.filter === 'all' || (st.filter === 'open' ? m.status === 'Needs review' : m.status !== 'Needs review')));
    const decorate = (m) => ({
      ...m, statusStyle: stStyle[m.status],
      isReview: m.kind === 'review', isContent: m.kind === 'content', open: m.status === 'Needs review',
      starsOn: '★★★★★'.slice(0, m.stars || 0), starsOff: '★★★★★'.slice(0, 5 - (m.stars || 0)),
      hiddenPhoto: !!m.hiddenPhoto, canReveal: !!m.hiddenText && !(st.reveal || {})[m.id], revealed: !!m.hiddenText && !!(st.reveal || {})[m.id],
      history2: [...((st.log || {})[m.id] || [])], noHist: !((st.log || {})[m.id] || []).length,
      bookingChip: chip('#E4ECF7', '#1F3F66'),
      typeLine: m.kind === 'review' ? m.stars + '★ review · ' + m.who + ' → ' + m.about : m.type + ' · ' + m.who,
      rowStyle: 'width: 100%; display: flex; align-items: flex-start; gap: 12px; padding: 14px 18px; border: none; font: inherit; color: inherit; cursor: pointer; text-align: left; border-top: 1px solid #EDF0F5; background: ' + (st.sel === m.id ? '#F3F7FC' : '#FFFFFF') + '; box-shadow: ' + (st.sel === m.id ? 'inset 3px 0 0 #5F86B9' : 'none'),
      icon: m.kind === 'review' ? 'M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9L3.5 9.2l5.9-.8z' : (m.type.indexOf('Photo') === 0 ? 'M4 6h16v12H4zM4 15l4-4 4 4 3-3 5 5' : m.type === 'Service listing' ? 'M4 6h16M4 12h16M4 18h10' : m.type === 'Profile' ? 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0' : 'M4 5h16v11H9l-5 4z'),
      pick: () => this.setState({ sel: m.id })
    });
    const selRaw = all.find((m) => m.id === st.sel);
    const set = (s, msg, what) => { if (!selRaw) return; const snap = { status: st.status, log: st.log }; this.setState({ status: { ...st.status, [selRaw.id]: s }, log: addLog(selRaw.id, what) }); flash(msg, snap); };
    return {
      ...helperVals,
      tabs, filters: [['open', 'Needs review'], ['done', 'Done'], ['all', 'All']].map(([id, label]) => ({ label, on: st.filter === id, style: PILL(st.filter === id), pick: () => this.setState({ filter: id }) })),
      rows: list.map(decorate), empty: list.length === 0,
      openCount: all.filter((m) => m.status === 'Needs review').length,
      sel: selRaw ? decorate(selRaw) : {}, hasSel: !!selRaw, listView: !selRaw, detailView: !!selRaw,
      back: () => this.setState({ sel: null }),
      reveal: () => selRaw && this.setState({ reveal: { ...st.reveal, [selRaw.id]: true }, log: addLog(selRaw.id, 'showed the hidden text') }),
      keep: () => set('Kept', 'Review kept on the profile. The provider was told why.', 'kept the review'),
      dismiss: () => set('Dismissed', 'Report dismissed. Nothing was changed.', 'dismissed the report'),
      escalate: () => set('Escalated', 'Sent to senior support as a safety case.', 'escalated to senior support'),
      remove: () => selRaw && ask({ title: selRaw.kind === 'review' ? 'Remove this review?' : 'Remove this ' + selRaw.type.toLowerCase() + '?', text: selRaw.kind === 'review' ? 'It comes off ' + selRaw.about + '’s profile and ' + selRaw.who + ' is told why. You can undo for 6 seconds.' : 'It’s hidden from everyone and ' + selRaw.who + ' is told why. The reporter is notified. You can undo for 6 seconds.', btn: 'Remove', danger: true, run: () => set('Removed', selRaw.kind === 'review' ? 'Review removed from the profile.' : 'Content removed. The reporter was notified.', 'removed the ' + (selRaw.kind === 'review' ? 'review' : selRaw.type.toLowerCase())) }),
      suspend: () => selRaw && ask({ title: 'Suspend ' + selRaw.who + '?', text: 'They won’t be able to log in, book or chat, and their profile is hidden. Upcoming bookings stay until you decide.', btn: 'Suspend', danger: true, run: () => set('User suspended', selRaw.who + ' was suspended and can’t log in.', 'suspended ' + selRaw.who) })
    };
  }
}

export default function PhoneModeration(props) {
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
    <div><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Moderation</h1><p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>{v.openCount} reports need review</p></div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div role="group" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "14px" }}>{(v.tabs || []).map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
    <div style={{ display: "flex", gap: "8px" }}>{(v.filters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", overflow: "hidden" }}>
      {(v.rows || []).map((m, m__i) => (<React.Fragment key={m__i}>
          <button onClick={m.pick} style={css(m.rowStyle)}>
            <span style={{ width: "38px", height: "38px", borderRadius: "12px", background: "#F4F6FB", color: "#5F86B9", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: "0" }}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={m.icon}></path></svg></span>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{m.title}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{m.typeLine}</span></span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: "0" }}><span style={css(m.statusStyle)}>{m.status}</span><span style={{ fontSize: "13px", color: "#636C7E" }}>{m.age} ago</span></span>
          </button>
</React.Fragment>))}
      {v.empty ? (<><div style={{ padding: "28px 16px", textAlign: "center", fontSize: "15px", color: "#4A5468" }}>All clear.</div></>) : null}
    </section>
  </main>
  </>) : null}
  {v.detailView ? (<>
  <main style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <button onClick={v.back} style={{ alignSelf: "flex-start", height: "44px", padding: "0 12px 0 6px", border: "none", borderRadius: "10px", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>All reports</button>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "flex-start" }}>
          <div><div style={{ fontSize: "13px", color: "#4A5468", fontWeight: "600" }}>{v.sel.typeLine}</div><h2 style={{ margin: "2px 0 0", fontSize: "19px", fontWeight: "700" }}>{v.sel.title}</h2></div>
          <span style={css(v.sel.statusStyle)}>{v.sel.status}</span>
        </div>
        {v.sel.isReview ? (<>
          <div style={{ border: "1px solid #E3E8F0", borderRadius: "14px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}><span style={{ fontSize: "16px", letterSpacing: "1px" }}><span style={{ color: "#5F86B9" }}>{v.sel.starsOn}</span><span style={{ color: "#D5DCE7" }}>{v.sel.starsOff}</span></span><span style={css(v.sel.bookingChip)}>Booked in app · {v.sel.booking}</span></div>
            <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.5" }}>{v.sel.text}</p>
            {v.sel.canReveal ? (<><button onClick={v.reveal} style={{ alignSelf: "flex-start", height: "44px", padding: "0 14px", borderRadius: "10px", border: "1px solid #8A94A6", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#141B2D", cursor: "pointer" }}>Show text (contains a slur)</button></>) : null}
            {v.sel.revealed ? (<><p style={{ margin: "0", padding: "10px 12px", borderRadius: "10px", background: "#F4F6FB", fontSize: "15px", lineHeight: "1.5" }}>{v.sel.hiddenText}</p></>) : null}
            <div style={{ fontSize: "13px", color: "#4A5468" }}>{v.sel.who} → {v.sel.about}</div>
          </div>
        </>) : null}
        {v.sel.isContent ? (<>
          <div style={{ border: "1px solid #E3E8F0", borderRadius: "14px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ fontSize: "13px", color: "#4A5468" }}>{v.sel.type} · {v.sel.who} {v.sel.about}</div>
            {v.sel.hiddenPhoto ? (<><div style={{ height: "120px", borderRadius: "12px", background: "repeating-linear-gradient(45deg, #EEF1F6, #EEF1F6 10px, #F4F6FB 10px, #F4F6FB 20px)", display: "flex", alignItems: "center", justifyContent: "center" }}><button style={{ height: "44px", padding: "0 14px", borderRadius: "10px", border: "1px solid #D5DCE7", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#3A4356" }}>View hidden photo</button></div></>) : null}
            <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.5" }}>{v.sel.text}</p>
          </div>
        </>) : null}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", lineHeight: "1.45" }}>
          <div><span style={{ fontWeight: "600" }}>Why it’s here: </span><span style={{ color: "#3A4356" }}>{v.sel.reason}</span></div>
          <div><span style={{ fontWeight: "600" }}>What we know: </span><span style={{ color: "#3A4356" }}>{v.sel.check}</span></div>
        </div>
        {v.sel.open ? (<>
          {v.sel.isReview ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", gap: "8px" }}><button onClick={v.keep} style={{ height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer", flex: "1 1 0" }}>Keep review</button><button onClick={v.remove} style={{ height: "48px", borderRadius: "14px", border: "1.5px solid #A8457A", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#8E2F5F", cursor: "pointer", flex: "1 1 0" }}>Remove review</button></div>
            </div>
          </>) : null}
          {v.sel.isContent ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", gap: "8px" }}><button onClick={v.remove} style={{ height: "48px", borderRadius: "14px", border: "none", background: "#3D6698", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer", flex: "1 1 0" }}>Remove content</button><button onClick={v.dismiss} style={{ height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer", flex: "1 1 0" }}>Dismiss report</button></div>
              <div style={{ display: "flex", gap: "8px" }}><button onClick={v.suspend} style={{ height: "48px", borderRadius: "14px", border: "1.5px solid #A8457A", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#8E2F5F", cursor: "pointer", flex: "1 1 0" }}>Suspend user</button><button onClick={v.escalate} style={{ height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer", flex: "1 1 0" }}>Escalate case</button></div>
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
    <Link href="/bookings" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>8</span></span></span>Support</Link>
    <Link href="/more" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg><span style={{ position: "absolute", top: "-6px", right: "-12px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "9px", background: "#A8457A", border: "2px solid #FFFFFF", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>16</span></span></span>More</Link>
  </nav>
</div>
  );
}
