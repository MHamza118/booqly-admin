'use client';
/* Admin sidebar — live verification / moderation badges from overview. */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DCLogic, useLogic, css } from '../../lib/dc';
import {
  getAdminDisplayInitial,
  getAdminDisplayName,
  getAdminSession,
  logoutAdmin,
} from '../../lib/auth';
import { currentAdminRoleLabel } from '../../lib/adminLog';
import { fetchOverview } from '../../lib/overview';

class Logic extends DCLogic {
  renderVals() {
    const active = this.props.active ?? 'overview';
    const items = [
      { id: 'overview', label: 'Overview', href: '/', icon: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
      { id: 'users', label: 'Users', href: '/users', icon: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5' },
      { id: 'bookings', label: 'Bookings', href: '/bookings', icon: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4M8.5 14.5l2 2 4-4' },
      {
        id: 'verification',
        label: 'Verification',
        href: '/verification',
        icon: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
        badge: this.props.verificationBadge,
      },
      {
        id: 'moderation',
        label: 'Moderation',
        href: '/moderation',
        icon: 'M4 21V4M4 4h12l-2 4 2 4H4',
        badge: this.props.moderationBadge,
      },
      { id: 'subscriptions', label: 'Subscriptions', href: '/subscriptions', icon: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M7 15h4' },
      { id: 'payments', label: 'Payments', href: '/payments', icon: 'M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3' },
      { id: 'support', label: 'Support', href: '/support', icon: 'M4 5h16v11H9l-5 4z' },
      { id: 'log', label: 'Admin log', href: '/admin-log', icon: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01' },
    ].map((i) => {
      const on = i.id === active;
      const badgeNum = Number(i.badge);
      const showBadge = Number.isFinite(badgeNum) && badgeNum > 0;
      return {
        ...i,
        badge: showBadge ? badgeNum : null,
        current: on ? 'page' : 'false',
        hasBadge: showBadge,
        label: i.label,
        style:
          'height: 48px; display: flex; align-items: center; gap: 12px; padding: 0 14px; border-radius: 12px; text-decoration: none; font-size: 15px; ' +
          (on
            ? 'background: #E4ECF7; color: #1F3F66; font-weight: 600'
            : 'background: transparent; color: #3A4356; font-weight: 500'),
      };
    });
    return { items };
  }
}

export default function AdminSidebar(props) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [admin, setAdmin] = useState({ name: 'Admin', initial: 'A' });
  const [fetched, setFetched] = useState({
    verification: null,
    moderation: null,
  });

  useEffect(() => {
    const session = getAdminSession();
    const name = getAdminDisplayName(session);
    setAdmin({
      name,
      email: session?.user?.email || '',
      initial: getAdminDisplayInitial(name),
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    (async () => {
      const res = await fetchOverview('this_month', {
        signal: controller.signal,
      });
      if (cancelled || res.aborted) return;
      if (res.unauthorized) return;
      if (!res.ok || !res.data?.needsAttention) return;
      const needs = res.data.needsAttention;
      setFetched({
        verification: Number(needs.documentsToVerify) || 0,
        moderation: Number(needs.reportsToModerate) || 0,
      });
    })();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const verificationBadge =
    props.verificationBadge != null
      ? props.verificationBadge
      : fetched.verification;
  const moderationBadge =
    props.moderationBadge != null
      ? props.moderationBadge
      : fetched.moderation;

  const v = useLogic(Logic, {
    ...props,
    verificationBadge,
    moderationBadge,
  });

  function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    logoutAdmin();
    router.replace('/login/');
  }

  return (
    <nav
      className="adm-nav"
      aria-label="Admin"
      style={{
        width: '240px',
        height: '100vh',
        position: 'sticky',
        top: 0,
        overflowY: 'auto',
        boxSizing: 'border-box',
        background: '#FFFFFF',
        padding: '28px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        fontFamily: "'Outfit', system-ui, sans-serif",
        color: '#141B2D',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '8px',
          padding: '0 10px 24px',
        }}
      >
        <span
          className="adm-hide"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 26,
          }}
        >
          Booqly
        </span>
        <span
          className="adm-show"
          style={{
            display: 'none',
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 26,
          }}
        >
          B
        </span>
        <span
          className="adm-hide"
          style={{
            padding: '2px 8px',
            borderRadius: 6,
            background: '#FBE1EC',
            color: '#7A2752',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          ADMIN
        </span>
      </div>
      {(v.items || []).map((i, i__i) => (
        <React.Fragment key={i__i}>
          <Link
            href={i.href}
            aria-current={i.current}
            title={i.label}
            style={css(i.style)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={i.icon} />
            </svg>
            <span className="adm-hide" style={{ flexGrow: 1 }}>
              {i.label}
            </span>
            {i.hasBadge ? (
              <span
                className="adm-badge"
                style={{
                  minWidth: 22,
                  height: 22,
                  padding: '0 6px',
                  boxSizing: 'border-box',
                  borderRadius: 999,
                  background: '#A8457A',
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {i.badge > 99 ? '99+' : i.badge}
              </span>
            ) : null}
          </Link>
        </React.Fragment>
      ))}
      <div style={{ marginTop: 'auto', display: 'grid', gap: 8 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: 12,
            borderRadius: 14,
            background: '#F4F6FB',
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: '#3D6698',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {admin.initial}
          </span>
          <span className="adm-hide" style={{ minWidth: 0 }}>
            <span
              style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {admin.name}
            </span>
            <span
              className="adm-hide"
              style={{ display: 'block', fontSize: 12, color: '#4A5468' }}
            >
              {currentAdminRoleLabel()} · full access
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title="Log out"
          style={{
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            border: '1px solid #E3E8F0',
            borderRadius: 12,
            background: '#FFFFFF',
            color: '#7A2752',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: loggingOut ? 'not-allowed' : 'pointer',
            opacity: loggingOut ? 0.7 : 1,
            padding: '0 12px',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          <span className="adm-hide">
            {loggingOut ? 'Logging out…' : 'Log out'}
          </span>
        </button>
      </div>
    </nav>
  );
}
