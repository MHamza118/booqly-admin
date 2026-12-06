'use client';
/* Admin log — live Admin activity + Roles & access. UI matches design mock. */
import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { css } from '../../lib/dc';
import AdminSidebar from './AdminSidebar';
import {
  ACTIVITY_KINDS,
  downloadActivityCsv,
  fetchAdminActivity,
  fetchAdminActivityActors,
  fetchAdminRoles,
  inviteAdmin,
  kindChipCss,
  roleYesNoChip,
} from '../../lib/adminLog';

function pillStyle(on) {
  return (
    'height: 40px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 14px; cursor: pointer; white-space: nowrap; ' +
    (on
      ? 'border: none; background: #141B2D; color: #FFFFFF; font-weight: 600'
      : 'border: 1px solid #D5DCE7; background: #FFFFFF; color: #141B2D; font-weight: 500')
  );
}

function segStyle(on) {
  return (
    'height: 36px; border: none; border-radius: 10px; font: inherit; font-size: 13px; cursor: pointer; ' +
    (on
      ? 'background: #3D6698; color: #FFFFFF; font-weight: 600'
      : 'background: transparent; color: #3A4356; font-weight: 500')
  );
}

export default function AdminLog() {
  const router = useRouter();
  const [tab, setTab] = useState('log');
  const [who, setWho] = useState('all');
  const [kind, setKind] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [rows, setRows] = useState([]);
  const [actors, setActors] = useState([]);
  const [roles, setRoles] = useState([]);
  const [rolesNote, setRolesNote] = useState(
    'Opening IDs and chat logs always asks for a reason and lands in the activity log.'
  );
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 25,
  });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [who, kind, limit]);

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
          if (rolesRes.note) setRolesNote(rolesRes.note);
        }
        setLoading(false);
        return;
      }

      const [listRes, actorsRes] = await Promise.all([
        fetchAdminActivity(
          { page, limit, actorId: who, type: kind },
          { signal: controller.signal }
        ),
        fetchAdminActivityActors({ signal: controller.signal }),
      ]);

      if (cancelled || listRes.aborted || actorsRes.aborted) return;
      if (listRes.unauthorized || actorsRes.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!listRes.ok) {
        setError(listRes.message || 'Unable to load admin activity.');
        setRows([]);
      } else {
        setRows(listRes.items || []);
        setPagination(
          listRes.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
            itemsPerPage: limit,
          }
        );
      }
      if (actorsRes.ok) setActors(actorsRes.actors || []);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [tab, who, kind, page, limit, retryKey, router]);

  const whoFilters = useMemo(() => {
    const list = [{ id: 'all', label: 'Everyone' }, ...actors.map((a) => ({ id: a.id, label: a.label }))];
    return list.map((a) => ({
      label: a.label,
      on: who === a.id,
      style: pillStyle(who === a.id),
      pick: () => setWho(a.id),
    }));
  }, [actors, who]);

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
        note: r.note || '—',
      })),
    [rows]
  );

  const roleRows = useMemo(
    () =>
      (roles || []).map((r) => ({
        name: r.name,
        sub: r.sub,
        n: r.n,
        cells: (r.perms || []).map((p) => ({
          label: p ? 'Yes' : 'No',
          style: roleYesNoChip(!!p),
        })),
      })),
    [roles]
  );

  const totalItems = Number(pagination.totalItems) || 0;
  const currentPage = Math.max(1, Number(pagination.currentPage) || 1);
  const itemsPerPage = Math.max(1, Number(pagination.itemsPerPage) || limit);
  const totalPages = Math.max(
    1,
    Number(pagination.totalPages) || Math.ceil(totalItems / itemsPerPage) || 1
  );
  const start = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 6000);
  }

  function exportCsv() {
    downloadActivityCsv(`booqly-admin-activity-page-${page}.csv`, tableRows);
    flash(`Exported ${tableRows.length} log entries as CSV.`);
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
<div style={{ position: "relative", minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#F4F6FB", fontFamily: "'Outfit', system-ui, sans-serif", color: "#141B2D" }}>
  <div className="adm-side" style={{ flex: "0 0 240px", background: "#FFFFFF", borderRight: "1px solid #E3E8F0" }}>
    <AdminSidebar active="log" />
  </div>
  <main style={{ flex: "999 1 560px", minWidth: "0", padding: "32px 36px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1280px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
      <div style={{ flexGrow: "1" }}><h1 style={{ margin: "0", fontFamily: "'Playfair Display', serif", fontWeight: "800", fontSize: "30px" }}>Admin log</h1><p style={{ margin: "4px 0 0", fontSize: "15px", color: "#4A5468" }}>Every action an admin takes, and who can do what</p></div>
      <button onClick={exportCsv} style={{ height: "44px", padding: "0 16px", borderRadius: "12px", border: "1px solid #3D6698", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#2F5A8A", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>Export CSV</button>
    </div>

    {toast ? (<>
      <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px 10px 14px", borderRadius: "14px", background: "#141B2D", color: "#FFFFFF", fontSize: "14px" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: "0" }}><path d="m5 12 5 5 9-10"></path></svg>
        <span style={{ flexGrow: "1" }}>{toast}</span>
        <button onClick={() => setToast('')} aria-label="Dismiss message" style={{ width: "36px", height: "36px", border: "none", borderRadius: "10px", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "18px", cursor: "pointer" }}>×</button>
      </div>
    </>) : null}

    {error ? (
      <div style={{ padding: '14px 16px', borderRadius: 14, background: '#FBE1EC', color: '#7A2752', fontSize: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ flexGrow: 1 }}>{error}</span>
        <button type="button" onClick={() => setRetryKey((k) => k + 1)} style={{ height: 36, padding: '0 12px', border: 'none', borderRadius: 10, background: '#A8457A', color: '#fff', font: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Retry</button>
      </div>
    ) : null}

    <section style={{ background: "#FFFFFF", border: "1px solid #E3E8F0", borderRadius: "16px", overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: "12px", borderBottom: "1px solid #EDF0F5" }}>
        <div role="group" aria-label="View" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px", padding: "4px", background: "#F4F6FB", borderRadius: "14px", width: "380px", maxWidth: "100%" }}>{tabs.map((t, t__i) => (<React.Fragment key={t__i}><button aria-pressed={t.on} onClick={t.pick} style={css(t.style)}>{t.label}</button></React.Fragment>))}</div>
        {tab === 'log' ? (<>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{whoFilters.map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{kindFilters.map((f, f__i) => (<React.Fragment key={f__i}><button aria-pressed={f.on} onClick={f.pick} style={css(f.style)}>{f.label}</button></React.Fragment>))}</div>
        </>) : null}
      </div>
      {tab === 'log' ? (<>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: "860px", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead><tr style={{ textAlign: "left", color: "#3A4356", fontSize: "12px" }}><th style={{ padding: "12px 18px", fontWeight: "700" }}>WHEN</th><th style={{ padding: "12px", fontWeight: "700" }}>ADMIN</th><th style={{ padding: "12px", fontWeight: "700" }}>TYPE</th><th style={{ padding: "12px", fontWeight: "700" }}>WHAT THEY DID</th><th style={{ padding: "12px", fontWeight: "700" }}>ON</th><th style={{ padding: "12px 18px 12px 12px", fontWeight: "700" }}>NOTE</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: '28px', textAlign: 'center', color: '#4A5468' }}>Loading activity…</td></tr>
            ) : (
              tableRows.map((r, r__i) => (<React.Fragment key={r.id || r__i}><tr>
            <td style={{ padding: "12px 18px", borderTop: "1px solid #EDF0F5", whiteSpace: "nowrap", color: "#3A4356" }}>{r.when}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5", fontWeight: "600" }}>{r.who}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}><span style={css(r.kindStyle)}>{r.kind}</span></td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}>{r.what}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #EDF0F5", color: "#3A4356" }}>{r.on}</td>
            <td style={{ padding: "12px 18px 12px 12px", borderTop: "1px solid #EDF0F5", color: "#3A4356" }}>{r.note}</td>
          </tr></React.Fragment>))
            )}
          </tbody>
        </table></div>
        {!loading && tableRows.length === 0 ? (<><div style={{ padding: "28px", textAlign: "center", color: "#4A5468" }}>No actions match these filters.</div></>) : null}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", padding: "12px 20px", borderTop: "1px solid #EDF0F5", fontSize: "14px", color: "#3A4356" }}>
          <span style={{ flexGrow: "1" }}>Showing <strong>{start}–{end} of {totalItems.toLocaleString('en-US')}</strong></span>
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>Rows per page <select aria-label="Rows per page" value={limit} onChange={(e) => setLimit(Number(e.target.value) || 25)} style={{ height: "36px", border: "1px solid #8A94A6", borderRadius: "10px", padding: "0 8px", font: "inherit", fontSize: "14px", background: "#FFFFFF" }}><option value={25}>25</option><option value={50}>50</option><option value={100}>100</option></select></label>
          <button disabled={currentPage <= 1} aria-label="Previous page" onClick={() => setPage((p) => Math.max(1, p - 1))} style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #D5DCE7", background: currentPage <= 1 ? "#F4F6FB" : "#FFFFFF", color: currentPage <= 1 ? "#8A94A6" : "#2F5A8A", font: "inherit", fontSize: "16px", cursor: currentPage <= 1 ? "not-allowed" : "pointer" }}>‹</button>
          <button disabled={currentPage >= totalPages} aria-label="Next page" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #3D6698", background: "#FFFFFF", color: "#2F5A8A", font: "inherit", fontSize: "16px", cursor: currentPage >= totalPages ? "not-allowed" : "pointer", opacity: currentPage >= totalPages ? 0.5 : 1 }}>›</button>
        </div>
      </>) : null}

      {tab === 'roles' ? (<>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: "820px", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead><tr style={{ textAlign: "left", color: "#3A4356", fontSize: "12px" }}><th style={{ padding: "12px 18px", fontWeight: "700" }}>ROLE</th><th style={{ padding: "12px", fontWeight: "700" }}>VIEW USERS</th><th style={{ padding: "12px", fontWeight: "700" }}>BOOKINGS</th><th style={{ padding: "12px", fontWeight: "700" }}>MONEY</th><th style={{ padding: "12px", fontWeight: "700" }}>VERIFICATION</th><th style={{ padding: "12px", fontWeight: "700" }}>MODERATION</th><th style={{ padding: "12px", fontWeight: "700" }}>SUSPEND</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: '28px', textAlign: 'center', color: '#4A5468' }}>Loading roles…</td></tr>
            ) : (
              roleRows.map((r, r__i) => (<React.Fragment key={r__i}><tr>
            <td style={{ padding: "12px 18px", borderTop: "1px solid #EDF0F5" }}><span style={{ display: "block", fontWeight: "600" }}>{r.name}</span><span style={{ display: "block", fontSize: "13px", color: "#636C7E" }}>{r.sub} · {r.n}</span></td>
            {(r.cells || []).map((c, c__i) => (<React.Fragment key={c__i}><td style={{ padding: "12px", borderTop: "1px solid #EDF0F5" }}><span style={css(c.style)}>{c.label}</span></td></React.Fragment>))}
          </tr></React.Fragment>))
            )}
          </tbody>
        </table></div>
        <div style={{ padding: "14px 18px", borderTop: "1px solid #EDF0F5", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "14px", color: "#3A4356" }}>{rolesNote}</span>
          <button onClick={() => setInviteOpen(true)} style={{ height: "44px", padding: "0 16px", borderRadius: "12px", border: "none", background: "#3D6698", font: "inherit", fontSize: "14px", fontWeight: "600", color: "#FFFFFF", cursor: "pointer" }}>Invite admin</button>
        </div>
      </>) : null}

    </section>
  </main>

  {inviteOpen ? (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,27,45,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 420, background: '#fff', borderRadius: 16, padding: 20, display: 'grid', gap: 12 }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 22 }}>Invite admin</div>
        <p style={{ margin: 0, fontSize: 14, color: '#4A5468' }}>They’ll get the Support role until you change it.</p>
        <label style={{ display: 'grid', gap: 6, fontSize: 13, fontWeight: 600 }}>
          EMAIL
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="name@booqlyapp.com"
            style={{ height: 44, border: '1px solid #D5DCE7', borderRadius: 12, padding: '0 12px', font: 'inherit', fontSize: 15 }}
          />
        </label>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => { setInviteOpen(false); setInviteEmail(''); }} style={{ height: 44, padding: '0 14px', borderRadius: 12, border: '1px solid #D5DCE7', background: '#fff', font: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="button" disabled={inviteBusy} onClick={submitInvite} style={{ height: 44, padding: '0 14px', borderRadius: 12, border: 'none', background: '#3D6698', color: '#fff', font: 'inherit', fontWeight: 600, cursor: inviteBusy ? 'not-allowed' : 'pointer', opacity: inviteBusy ? 0.7 : 1 }}>Send invite</button>
        </div>
      </div>
    </div>
  ) : null}
</div>
  );
}
