'use client';
/* Phone Admin log — live Admin activity + Roles. UI matches design mock. */
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { css } from '../../lib/dc';
import { getAdminDisplayInitial, getAdminDisplayName, getAdminSession } from '../../lib/auth';
import {
  ACTIVITY_KINDS,
  currentAdminRoleLabel,
  fetchAdminActivity,
  fetchAdminRoles,
  inviteAdmin,
  kindChipCss,
} from '../../lib/adminLog';

function pillStyle(on) {
  return (
    'flex-shrink: 0; height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; ' +
    (on
      ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600'
      : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500')
  );
}

function segStyle(on) {
  return (
    'height: 44px; border: none; border-radius: 10px; font: inherit; font-size: 13px; cursor: pointer; ' +
    (on
      ? 'background: #3D6698; color: #FFFFFF; font-weight: 600'
      : 'background: transparent; color: #3A4356; font-weight: 500')
  );
}

export default function PhoneAdminLog() {
  const router = useRouter();
  const [tab, setTab] = useState('log');
  const [kind, setKind] = useState('all');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);

  const session = getAdminSession();
  const displayName = getAdminDisplayName(session);
  const initial = getAdminDisplayInitial(displayName);

  useEffect(() => {
    setPage(1);
  }, [kind]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');

      if (tab === 'roles') {
        const rolesRes = await fetchAdminRoles({ signal: controller.signal });
        if (cancelled || rolesRes.aborted) return;
        if (rolesRes.unauthorized) {
          router.replace('/login/');
          return;
        }
        if (!rolesRes.ok) {
          setError(rolesRes.message || 'Unable to load admin roles.');
          setRoles([]);
        } else {
          setRoles(rolesRes.roles || []);
        }
        setLoading(false);
        return;
      }

      const listRes = await fetchAdminActivity(
        { page, limit: 25, type: kind },
        { signal: controller.signal }
      );
      if (cancelled || listRes.aborted) return;
      if (listRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!listRes.ok) {
        setError(listRes.message || 'Unable to load admin activity.');
        setRows([]);
      } else if (page === 1) {
        setRows(listRes.items || []);
        setPagination(listRes.pagination || pagination);
      } else {
        setRows((prev) => [...prev, ...(listRes.items || [])]);
        setPagination(listRes.pagination || pagination);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [tab, kind, page, retryKey, router]);

  const kindFilters = useMemo(
    () =>
      ACTIVITY_KINDS.map((k) => ({
        label: k === 'all' ? 'All actions' : k,
        on: kind === k,
        style: pillStyle(kind === k),
        pick: () => setKind(k),
      })),
    [kind]
  );

  const tableRows = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        kindStyle: kindChipCss(r.kind),
      })),
    [rows]
  );

  const roleRows = useMemo(
    () =>
      (roles || []).map((r) => ({
        name: r.name,
        sub: r.sub,
        n: r.n,
      })),
    [roles]
  );

  const totalItems = Number(pagination.totalItems) || 0;
  const totalPages = Math.max(1, Number(pagination.totalPages) || 1);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 6000);
  }

  async function submitInvite() {
    const email = inviteEmail.trim();
    if (!email) {
      flash('Enter an email to invite.');
      return;
    }
    setInviteBusy(true);
    const res = await inviteAdmin({ email, adminRole: 'support' });
    setInviteBusy(false);
    if (res.unauthorized) {
      router.replace('/login/');
      return;
    }
    if (!res.ok) {
      flash(res.message || 'Unable to invite this admin.');
      return;
    }
    setInviteOpen(false);
    setInviteEmail('');
    flash(res.message);
    setRetryKey((k) => k + 1);
  }

  const tabs = [
    { label: 'Admin activity', on: tab === 'log', style: segStyle(tab === 'log'), pick: () => setTab('log') },
    { label: 'Roles & access', on: tab === 'roles', style: segStyle(tab === 'roles'), pick: () => setTab('roles') },
  ];

  return (
<div style={{ position: "relative", width: "100%", minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <header style={{ position: "sticky", top: "0", zIndex: "5", minHeight: "64px", padding: "env(safe-area-inset-top, 0px) 16px 0", boxSizing: "border-box", background: "#FFFFFF", borderBottom: "1px solid #E3E8F0", display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "22px" }}>Booqly</span>
    <span style={{ padding: "2px 7px", borderRadius: "6px", background: "#FBE1EC", color: "#7A2752", fontSize: "11px", fontWeight: "700", letterSpacing: "1px" }}>ADMIN</span>
    <span style={{ flexGrow: "1" }}></span>
    <span aria-label="Admin account" title={`${displayName} · ${currentAdminRoleLabel()}`} style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#3D6698", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600" }}>{initial}</span>
  </header>

  <main style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
    <div><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "26px" }}>Admin log</h1><p style={{ margin: "2px 0 0", fontSize: "14px", color: "#4A5468" }}>Every action an admin takes</p></div>

    {toast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{toast}</span>
        <button onClick={() => setToast('')} aria-label="Dismiss message" style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    {error ? (
      <div style={{ padding: 14, borderRadius: 14, background: '#FBE1EC', color: '#7A2752', fontSize: 14 }}>
        {error}
        <button type="button" onClick={() => setRetryKey((k) => k + 1)} style={{ marginLeft: 8, border: 'none', background: 'transparent', color: '#7A2752', fontWeight: 700, textDecoration: 'underline' }}>Retry</button>
      </div>
    ) : null}

    <div role="group" aria-label="View" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "14px" }}>{tabs.map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
    {tab === 'log' ? (<>
      <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>{kindFilters.map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {loading && tableRows.length === 0 ? (
          <div style={{ padding: '20px 0', color: '#4A5468', fontSize: 14 }}>Loading activity…</div>
        ) : null}
        {tableRows.map((r, r__i) => (<React.Fragment key={r.id || r__i}>
          <div style={{ padding: "14px 0", borderBottom: "1px solid #EDF0F5", display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={css(r.kindStyle)}>{r.kind}</span><span style={{ fontSize: "13px", color: "#636C7E" }}>{r.when}</span></div>
            <div style={{ fontSize: "15px", fontWeight: "600" }}>{r.what}</div>
            <div style={{ fontSize: "13px", color: "#3A4356" }}>{r.who} · {r.on}</div>
          </div>
        </React.Fragment>))}
        {!loading && tableRows.length === 0 ? (
          <div style={{ padding: '20px 0', color: '#4A5468', fontSize: 14, textAlign: 'center' }}>No actions match these filters.</div>
        ) : null}
      </section>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "4px 0 8px" }}>
        <span style={{ fontSize: "13px", color: "#4A5468" }}>Showing {tableRows.length} of {totalItems.toLocaleString('en-US')}</span>
        {page < totalPages ? (
          <button onClick={() => setPage((p) => p + 1)} style={{ height: "44px", padding: "0 20px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#2F5A8A" }}>Load 25 more</button>
        ) : null}
      </div>
    </>) : null}
    {tab === 'roles' ? (<>
      <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "18px", padding: "0 16px" }}>
        {loading ? <div style={{ padding: '20px 0', color: '#4A5468' }}>Loading roles…</div> : null}
        {roleRows.map((r, r__i) => (<React.Fragment key={r__i}><div style={{ padding: "14px 0", borderBottom: "1px solid #EDF0F5" }}><div style={{ fontSize: "15px", fontWeight: "600" }}>{r.name} <span style={{ fontWeight: "400", fontSize: "13px", color: "#636C7E" }}>· {r.n}</span></div><div style={{ fontSize: "14px", color: "#3A4356" }}>{r.sub}</div></div></React.Fragment>))}
      </section>
      <button onClick={() => setInviteOpen(true)} style={{ height: "48px", borderRadius: "12px", border: "none", background: "#3D6698", font: "inherit", fontSize: "15px", fontWeight: "600", color: "#FFFFFF" }}>Invite admin</button>
    </>) : null}
  </main>
  <nav aria-label="Admin" style={{ position: "sticky", bottom: "0", zIndex: "5", marginTop: "auto", minHeight: "78px", padding: "8px 10px calc(14px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", background: "#FFFFFF", borderTop: "1px solid #E3E8F0", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
    <Link href="/" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path></svg></span></span>Overview</Link>
    <Link href="/users" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"></path></svg></span></span>Users</Link>
    <Link href="/bookings" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4"></path></svg></span></span>Bookings</Link>
    <Link href="/support" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#636C7E", fontSize: "13px", fontWeight: "500" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg></span></span>Support</Link>
    <Link href="/more" aria-current="page" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", textDecoration: "none", color: "#2F5A8A", fontSize: "13px", fontWeight: "700" }}><span style={{ position: "relative", width: "48px", height: "30px", borderRadius: "15px", background: "#E4ECF7", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ position: "relative", display: "flex" }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg></span></span>More</Link>
  </nav>

  {inviteOpen ? (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,27,45,0.45)', display: 'flex', alignItems: 'flex-end', zIndex: 50 }}>
      <div style={{ width: '100%', background: '#fff', borderRadius: '18px 18px 0 0', padding: '20px 16px calc(20px + env(safe-area-inset-bottom, 0px))', display: 'grid', gap: 12 }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Invite admin</div>
        <p style={{ margin: 0, fontSize: 14, color: '#4A5468' }}>They’ll get the Support role until you change it.</p>
        <input
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="name@booqlyapp.com"
          style={{ height: 48, border: '1px solid #D5DCE7', borderRadius: 12, padding: '0 12px', font: 'inherit', fontSize: 15 }}
        />
        <button type="button" disabled={inviteBusy} onClick={submitInvite} style={{ height: 48, borderRadius: 12, border: 'none', background: '#3D6698', color: '#fff', font: 'inherit', fontWeight: 600 }}>Send invite</button>
        <button type="button" onClick={() => { setInviteOpen(false); setInviteEmail(''); }} style={{ height: 48, borderRadius: 12, border: '1px solid #D5DCE7', background: '#fff', font: 'inherit', fontWeight: 600 }}>Cancel</button>
      </div>
    </div>
  ) : null}
</div>
  );
}
