'use client';
/* Generated from the Booqly Admin Panel design (PhoneVerification.dc.html). Edit freely. */
import React from 'react';
import Link from 'next/link';
import { DCLogic, useLogic, css } from '../../lib/dc';

class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { filter: 'Pending', sel: props.doc || null, status: {}, rejecting: false, toast: '', confirm: null, log: {}, undoSnap: null, shown: {}, zoom: 1, rot: 0, compare: false };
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
    const st = this.state;
    const raw = [
      { id: 'v1', name: 'Simone Grant', role: 'Solo pro', doc: 'Professional licence', docSub: 'Cosmetology · Georgia', badge: 'Verified Professional · Hair', badgePublic: true, flag: 'Licence number not found in the state registry.', age: '2h', status: 'Pending',
        fields: [['Name on document', 'Simone A. Grant'], ['Name on account', 'Simone Grant'], ['Licence number', 'COS-0482219'], ['Expires', 'Mar 14, 2027']] },
      { id: 'v2', name: 'Tasha Green', role: 'Client', doc: 'Government ID', docSub: 'Driver’s licence', badge: 'Verified Member', badgePublic: true, flag: 'Photo is blurry, so the name can’t be read.', age: '3h', status: 'Pending',
        fields: [['Name on document', 'Unreadable'], ['Name on account', 'Tasha Green'], ['Date of birth', 'Unreadable'], ['Expires', 'Unreadable']] },
      { id: 'v3', name: 'Luxe Studio Collective', role: 'Suite owner', doc: 'Business document', docSub: 'EIN letter', badge: 'Verified Business', badgePublic: true, flag: 'Business name on the document doesn’t match the account.', age: '5h', status: 'Pending',
        fields: [['Name on document', 'Luxe Studio LLC'], ['Name on account', 'Luxe Studio Collective'], ['EIN', '••-•••4417'], ['Issued', 'Feb 2, 2024']] },
      { id: 'v4', name: 'Christine Wells', role: 'Team member · Glow Suites ATL', doc: 'Professional licence', docSub: 'Nail technician · Georgia', badge: 'Verified Professional · Nails', badgePublic: true, flag: 'Licence expired on Oct 31, 2026.', age: '1d', status: 'Pending',
        fields: [['Name on document', 'Christine M. Wells'], ['Name on account', 'Christine Wells'], ['Licence number', 'NT-2290381'], ['Expires', 'Oct 31, 2026 (expired)']] },
      { id: 'v5', name: 'Kayla Moore', role: 'Solo pro', doc: 'Government ID', docSub: 'Passport', badge: 'Identity Verified (private)', badgePublic: false, flag: 'Selfie doesn’t match the photo on the ID.', age: '1d', status: 'Pending',
        fields: [['Name on document', 'Kayla R. Moore'], ['Name on account', 'Kayla Moore'], ['Face match', '61% (needs 85%)'], ['Expires', 'Jun 9, 2031']] },
      { id: 'v6', name: 'Marcus Hill', role: 'Solo pro', doc: 'Business document', docSub: 'Google Business login', badge: 'Verified Business', badgePublic: true, flag: 'Google Business listing hasn’t been claimed by this account.', age: '2d', status: 'Pending',
        fields: [['Business on Google', 'Fresh Cutz by Marcus'], ['Name on account', 'Marcus Hill'], ['Listing owner', 'Not claimed'], ['Reviews on Google', '38']] },
      { id: 'v7', baseLog: [['Lina (Verification)', 'approved · address out of state is allowed', 'Nov 28, 3:40 PM']], name: 'Aaliyah Brooks', role: 'Client', doc: 'Government ID', docSub: 'State ID', badge: 'Verified Member', badgePublic: true, flag: 'Address on ID is out of state.', age: '2d', status: 'Approved',
        fields: [['Name on document', 'Aaliyah N. Brooks'], ['Name on account', 'Aaliyah Brooks'], ['Date of birth', 'Matches'], ['Expires', 'Aug 1, 2029']] },
      { id: 'v8', baseLog: [['Lina (Verification)', 'rejected · looks edited', 'Nov 27, 11:02 AM']], name: 'Devon Price', role: 'Solo pro', doc: 'Professional licence', docSub: 'Barber · Georgia', badge: 'Verified Professional · Barber', badgePublic: true, flag: 'Document looks edited.', age: '3d', status: 'Rejected',
        fields: [['Name on document', 'Devon Price'], ['Name on account', 'Devon Price'], ['Licence number', 'BR-00••••'], ['Expires', 'Edited area']] }
    ];
    const all = raw.map((v) => ({ ...v, status: st.status[v.id] || v.status }));
    const stStyle = { Pending: chip('#FBE1EC', '#7A2752'), Approved: chip('#E4ECF7', '#1F3F66'), Rejected: chip('#EEF1F6', '#3A4356'), 'New upload requested': chip('#E4ECF7', '#1F3F66') };
    const roleColors = { 'Client': '#4A70A3', 'Solo pro': '#A8457A', 'Suite owner': '#3D6698' };
    const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
    const filterDefs = [['Pending', 'Pending'], ['New upload requested', 'Re-upload asked'], ['Approved', 'Approved'], ['Rejected', 'Rejected'], ['all', 'All']];
    const list = all.filter((v) => st.filter === 'all' || v.status === st.filter);
    const decorate = (v) => ({
      ...v, ini: ini(v.name), statusStyle: stStyle[v.status],
      av: 'width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; background: ' + (roleColors[v.role] || '#3D6698'),
      badgeStyle: v.badgePublic ? chip('#E4ECF7', '#1F3F66') : chip('#EEF1F6', '#3A4356'),
      fields: v.fields.map((f) => ({ k: f[0], v: f[1] })),
      isPending: v.status === 'Pending', isShown: !!(st.shown || {})[v.id], notShown: !(st.shown || {})[v.id],
      history2: [...((st.log || {})[v.id] || []), ...(v.baseLog || []).map((h) => ({ who: h[0], what: h[1], when: h[2] }))], noHist: !(((this.state.log || {})[v.id] || []).length) && !((v.baseLog || []).length),
      rowStyle: 'width: 100%; display: flex; align-items: center; gap: 12px; padding: 14px 18px; border: none; font: inherit; color: inherit; cursor: pointer; text-align: left; background: ' + (st.sel === v.id ? '#F3F7FC' : '#FFFFFF') + '; box-shadow: ' + (st.sel === v.id ? 'inset 3px 0 0 #5F86B9' : 'none') + '; border-top: 1px solid #EDF0F5',
      pick: () => this.setState({ sel: v.id, rejecting: false })
    });
    const selRaw = all.find((v) => v.id === st.sel);
    const setStatus = (s, msg, what) => { if (!selRaw) return; const snap = { status: st.status, log: st.log }; this.setState({ status: { ...st.status, [selRaw.id]: s }, rejecting: false, log: addLog(selRaw.id, what) }); flash(msg, snap); };
    const reasons = ['Can’t read the document', 'Name doesn’t match', 'Document expired', 'Looks edited'].map((r) => ({ label: r, pick: () => setStatus('Rejected', selRaw.name + ' was rejected: ' + r.toLowerCase() + '. They’ve been asked to upload again.', 'rejected · ' + r.toLowerCase()) }));
    return {
      filters: filterDefs.map(([id, label]) => ({ label: id === 'Pending' ? label + ' · ' + all.filter((v) => v.status === 'Pending').length : label, on: st.filter === id, style: PILL(st.filter === id), pick: () => this.setState({ filter: id }) })),
      rows: list.map(decorate), empty: list.length === 0,
      pendingCount: all.filter((v) => v.status === 'Pending').length,
      sel: selRaw ? decorate(selRaw) : {}, hasSel: !!selRaw, listView: !selRaw, detailView: !!selRaw,
      back: () => this.setState({ sel: null, rejecting: false }),
      approve: () => setStatus('Approved', selRaw.name + ' approved. The ' + selRaw.badge + ' badge is now on their profile.', 'approved · ' + selRaw.badge),
      askUpload: () => setStatus('New upload requested', 'We asked ' + selRaw.name + ' to upload a new document.', 'asked for a new upload'),
      startReject: () => this.setState({ rejecting: true }),
      cancelReject: () => this.setState({ rejecting: false }),
      rejecting: !!st.rejecting, notRejecting: !st.rejecting,
      reasons,
      ...helperVals,
      showDoc: () => selRaw && ask({ title: 'Show ' + selRaw.name + '’s document?', text: 'IDs and licences are private. Opening this one is saved in the admin log with your note.', btn: 'Show document', run: () => { this.setState({ shown: { ...this.state.shown, [selRaw.id]: true }, log: addLog(selRaw.id, 'viewed the document') }); } }),
      zoomIn: () => this.setState({ zoom: Math.min(2, (st.zoom || 1) + 0.25) }), zoomOut: () => this.setState({ zoom: Math.max(0.75, (st.zoom || 1) - 0.25) }),
      rotate: () => this.setState({ rot: ((st.rot || 0) + 90) % 360 }), toggleCompare: () => this.setState({ compare: !st.compare }),
      compareOn: !!st.compare, compareLabel: st.compare ? 'Hide selfie' : 'Compare with selfie', zoomLabel: Math.round((st.zoom || 1) * 100) + '%',
      docCardStyle: 'width: 200px; height: 126px; border-radius: 12px; background: #FFFFFF; box-shadow: 0 6px 16px rgba(20, 27, 45, 0.1); padding: 12px; box-sizing: border-box; display: flex; gap: 10px; transition: transform 0.2s; transform: scale(' + (st.zoom || 1) + ') rotate(' + (st.rot || 0) + 'deg)',
      emptyText: st.filter === 'Pending' ? 'No documents to review. New flags appear here automatically.' : 'Nothing in this filter.'
    };
  }
}

export default function PhoneVerification(props) {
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
    <div><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Verification</h1><p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>Flagged documents to review</p></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
      <section style={{ background: "#FBE1EC", borderRadius: "16px", padding: "12px 14px" }}><div style={{ fontSize: "13px", color: "#5E2141" }}>Waiting for review</div><div style={{ fontSize: "20px", fontWeight: "700", color: "#4A1630" }}>{v.pendingCount}</div></section>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", padding: "12px 14px" }}><div style={{ fontSize: "13px", color: "#4A5468" }}>Auto-approved</div><div style={{ fontSize: "20px", fontWeight: "700" }}>1,284</div></section>
    </div>

    {v.hasToast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{v.toast}</span>
        {v.canUndo ? (<><button onClick={v.undo} style={{ height: "44px", padding: "0 14px", border: "none", borderRadius: "10px", background: "rgba(255, 255, 255, 0.16)", font: "inherit", fontSize: "14px", fontWeight: "700", color: "#FFFFFF", cursor: "pointer" }}>Undo</button></>) : null}
        <button onClick={v.closeToast} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>{(v.filters || []).map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", overflow: "hidden" }}>
      {(v.rows || []).map((v, v__i) => (<React.Fragment key={v__i}>
          <button onClick={v.pick} style={css(v.rowStyle)}>
            <span style={css(v.av)}>{v.ini}</span>
            <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{v.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{v.doc} · {v.role}</span><span style={{ display: "block", fontSize: "13px", color: "#7A2752", marginTop: "2px" }}>{v.flag}</span></span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: "0" }}><span style={css(v.statusStyle)}>{v.status}</span><span style={{ fontSize: "13px", color: "#636C7E" }}>{v.age} ago</span></span>
          </button>
</React.Fragment>))}
      {v.empty ? (<><div style={{ padding: "28px 16px", textAlign: "center", fontSize: "15px", color: "#4A5468" }}>{v.emptyText}</div></>) : null}
    </section>
  </main>
  </>) : null}
  {v.detailView ? (<>
  <main style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <button onClick={v.back} style={{ alignSelf: "flex-start", height: "44px", padding: "0 12px 0 6px", border: "none", borderRadius: "10px", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>All documents</button>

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
          <span style={css(v.sel.av)}>{v.sel.ini}</span>
          <span style={{ flexGrow: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "18px", fontWeight: "700" }}>{v.sel.name}</span><span style={{ display: "block", fontSize: "13px", color: "#4A5468" }}>{v.sel.role} · submitted {v.sel.age} ago</span></span>
          <span style={css(v.sel.statusStyle)}>{v.sel.status}</span>
        </div>
        <div style={{ background: "#FBE1EC", borderRadius: "14px", padding: "12px 14px", display: "flex", gap: "10px", alignItems: "flex-start" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7A2752" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0", marginTop: "1px" }}><path d="M12 3 2 20h20zM12 10v4M12 17h.01"></path></svg>
          <span><span style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#4A1630" }}>Flagged by the automatic check</span><span style={{ display: "block", fontSize: "14px", lineHeight: "1.45", color: "#5E2141" }}>{v.sel.flag}</span></span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div aria-label="Document preview" style={{ position: "relative", height: "190px", borderRadius: "14px", background: "linear-gradient(135deg, #E4ECF7, #F4F6FB)", border: "1px solid #B6CAE4", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", overflow: "hidden" }}>
            {v.sel.isShown ? (<>
              <div style={css(v.docCardStyle)}><span style={{ width: "50px", height: "64px", borderRadius: "8px", background: "#D5DCE7" }}></span><span style={{ flexGrow: "1", display: "flex", flexDirection: "column", gap: "8px", paddingTop: "4px" }}><span style={{ height: "8px", width: "80%", borderRadius: "4px", background: "#B6CAE4" }}></span><span style={{ height: "8px", width: "60%", borderRadius: "4px", background: "#D5DCE7" }}></span><span style={{ height: "8px", width: "70%", borderRadius: "4px", background: "#D5DCE7" }}></span></span></div>
              {v.compareOn ? (<><div style={{ width: "96px", height: "126px", borderRadius: "12px", background: "#FFFFFF", boxShadow: "0 6px 16px rgba(20, 27, 45, 0.1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "13px", fontWeight: "600", color: "#3A4356" }}><span style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#D5DCE7" }}></span>Selfie</div></>) : null}
            </>) : null}
            {v.sel.notShown ? (<>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center", padding: "0 16px" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3D6698" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg><span style={{ fontSize: "14px", color: "#3A4356" }}>Hidden to protect {v.sel.name}’s privacy</span><button onClick={v.showDoc} style={{ height: "44px", padding: "0 16px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Show document</button></div>
            </>) : null}
          </div>
          {v.sel.isShown ? (<>
            <div role="toolbar" aria-label="Document tools" style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
              <button onClick={v.zoomOut} aria-label="Zoom out" style={{ width: "44px", height: "44px", borderRadius: "10px", border: "1px solid #8A94A6", background: "#FFFFFF", font: "inherit", fontSize: "18px", color: "#141B2D", cursor: "pointer" }}>−</button>
              <span style={{ minWidth: "48px", textAlign: "center", fontSize: "13px", fontWeight: "600", color: "#3A4356" }}>{v.zoomLabel}</span>
              <button onClick={v.zoomIn} aria-label="Zoom in" style={{ width: "44px", height: "44px", borderRadius: "10px", border: "1px solid #8A94A6", background: "#FFFFFF", font: "inherit", fontSize: "18px", color: "#141B2D", cursor: "pointer" }}>+</button>
              <button onClick={v.rotate} style={{ height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #8A94A6", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#141B2D", cursor: "pointer" }}>Rotate</button>
              <button onClick={v.toggleCompare} aria-pressed={v.compareOn} style={{ height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>{v.compareLabel}</button>
            </div>
          </>) : null}
          <span style={{ fontSize: "13px", fontWeight: "600", color: "#2F5A8A" }}>{v.sel.doc} · {v.sel.docSub}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px" }}>
          {(v.sel.fields || []).map((f, f__i) => (<React.Fragment key={f__i}><div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}><span style={{ color: "#4A5468" }}>{f.k}</span><span style={{ fontWeight: "600", textAlign: "right" }}>{f.v}</span></div></React.Fragment>))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", fontSize: "14px" }}><span style={{ color: "#4A5468" }}>Badge if approved</span><span style={css(v.sel.badgeStyle)}>{v.sel.badge}</span></div>
        {v.sel.isPending ? (<>
          {v.notRejecting ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <button onClick={v.approve} style={{ height: "48px", borderRadius: "14px", border: "none", background: "#3D6698", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer" }}>Approve</button>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={v.askUpload} style={{ flex: "1 1 0", height: "48px", borderRadius: "14px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", cursor: "pointer" }}>Ask for new upload</button>
                <button onClick={v.startReject} style={{ flex: "1 1 0", height: "48px", borderRadius: "14px", border: "1.5px solid #A8457A", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#8E2F5F", cursor: "pointer" }}>Reject</button>
              </div>
            </div>
          </>) : null}
          {v.rejecting ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "14px", borderRadius: "14px", border: "1px solid #E8C3D5" }}>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>Why are you rejecting it?</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{(v.reasons || []).map((r, r__i) => (<React.Fragment key={r__i}><button onClick={r.pick} style={{ height: "44px", padding: "0 12px", borderRadius: "999px", border: "1px solid #E8C3D5", background: "#FBF0F4", font: "inherit", fontSize: "13px", fontWeight: "600", color: "#7A2752", cursor: "pointer" }}>{r.label}</button></React.Fragment>))}</div>
              <button onClick={v.cancelReject} style={{ alignSelf: "flex-start", height: "44px", padding: "0 4px", border: "none", background: "transparent", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#4A5468", cursor: "pointer" }}>Cancel</button>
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
        <p style={{ margin: "0", fontSize: "13px", lineHeight: "1.5", color: "#636C7E" }}>Most documents are checked automatically. Only flagged ones land here. Escalations also go to support@booqlyapp.com.</p>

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
