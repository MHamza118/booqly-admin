'use client';
/* Phone More — live verification / moderation counts. */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getAdminDisplayInitial,
  getAdminDisplayName,
  getAdminSession,
  logoutAdmin,
} from '../../lib/auth';
import { currentAdminRoleLabel } from '../../lib/adminLog';
import { fetchOverview } from '../../lib/overview';

function Badge({ count }) {
  const n = Number(count) || 0;
  if (n <= 0) return null;
  return (
    <span
      style={{
        minWidth: 24,
        height: 24,
        padding: '0 7px',
        boxSizing: 'border-box',
        borderRadius: 12,
        background: '#A8457A',
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {n > 99 ? '99+' : n}
    </span>
  );
}

function Row({ href, icon, title, subtitle, badge, chevron = true }) {
  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 16px',
        textDecoration: 'none',
        color: '#141B2D',
        borderTop: '1px solid #EDF0F5',
      }}
    >
      <span
        style={{
          width: 42,
          height: 42,
          borderRadius: 13,
          background: '#E4ECF7',
          color: '#3D6698',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={icon} />
        </svg>
      </span>
      <span style={{ flexGrow: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>
          {title}
        </span>
        <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>
          {subtitle}
        </span>
      </span>
      <Badge count={badge} />
      {chevron ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9AA3B2"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m9 6 6 6-6 6" />
        </svg>
      ) : null}
    </Link>
  );
}

export default function PhoneMore() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [admin, setAdmin] = useState({ name: 'Admin', initial: 'A' });
  const [counts, setCounts] = useState({
    verification: 0,
    moderation: 0,
  });

  useEffect(() => {
    const session = getAdminSession();
    const name = getAdminDisplayName(session);
    setAdmin({
      name,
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
      if (res.unauthorized) {
        router.replace('/login/');
        return;
      }
      if (!res.ok || !res.data?.needsAttention) return;
      const needs = res.data.needsAttention;
      setCounts({
        verification: Number(needs.documentsToVerify) || 0,
        moderation: Number(needs.reportsToModerate) || 0,
      });
    })();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router]);

  function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    logoutAdmin();
    router.replace('/login/');
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: '#F4F6FB',
        fontFamily: "'Outfit', system-ui, sans-serif",
        color: '#141B2D',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 5,
          minHeight: 64,
          padding: 'env(safe-area-inset-top, 0px) 16px 0',
          boxSizing: 'border-box',
          background: '#FFFFFF',
          borderBottom: '1px solid #E3E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <span
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 22,
          }}
        >
          Booqly
        </span>
        <span
          style={{
            padding: '2px 7px',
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
      </header>

      <main
        style={{
          padding: '20px 16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: 26,
          }}
        >
          More
        </h1>
        <section
          style={{
            background: '#FFFFFF',
            border: '1px solid #E3E8F0',
            borderRadius: 18,
            overflow: 'hidden',
          }}
        >
          <Row
            href="/subscriptions"
            icon="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M7 15h4"
            title="Subscriptions"
            subtitle="Plans, trials, billing and referral plan"
          />
          <Row
            href="/payments"
            icon="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3"
            title="Payments"
            subtitle="Booqly fee, failed payments, payouts"
          />
          <Row
            href="/verification"
            icon="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4"
            title="Verification"
            subtitle="Flagged IDs, licences and business documents"
            badge={counts.verification}
          />
          <Row
            href="/moderation"
            icon="M4 21V4M4 4h12l-2 4 2 4H4"
            title="Moderation"
            subtitle="Reported reviews, messages and profiles"
            badge={counts.moderation}
          />
          <Row
            href="/admin-log"
            icon="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
            title="Admin log"
            subtitle="Who did what, and admin roles"
          />
          <Row
            href="/states"
            icon="M12 8v4l2 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"
            title="States & feedback"
            subtitle="Loading, error, offline and empty screens"
          />
        </section>
        <section
          style={{
            background: '#FFFFFF',
            border: '1px solid #E3E8F0',
            borderRadius: 18,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
            }}
          >
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: '#3D6698',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
              }}
            >
              {admin.initial}
            </span>
            <span style={{ flexGrow: 1 }}>
              <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>
                {admin.name}
              </span>
              <span style={{ display: 'block', fontSize: 13, color: '#4A5468' }}>
                {currentAdminRoleLabel()} · full access
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              width: '100%',
              height: 52,
              border: 'none',
              borderTop: '1px solid #EDF0F5',
              background: '#FFFFFF',
              font: 'inherit',
              fontSize: 15,
              fontWeight: 600,
              color: '#8E2F5F',
              textAlign: 'left',
              padding: '0 16px',
              cursor: loggingOut ? 'not-allowed' : 'pointer',
            }}
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </section>
      </main>
      <nav
        aria-label="Admin"
        style={{
          position: 'sticky',
          bottom: 0,
          zIndex: 5,
          marginTop: 'auto',
          minHeight: 78,
          padding: '8px 10px calc(14px + env(safe-area-inset-bottom, 0px))',
          boxSizing: 'border-box',
          background: '#FFFFFF',
          borderTop: '1px solid #E3E8F0',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            textDecoration: 'none',
            color: '#636C7E',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
            </svg>
          </span>
          Overview
        </Link>
        <Link
          href="/users"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            textDecoration: 'none',
            color: '#636C7E',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0" />
            </svg>
          </span>
          Users
        </Link>
        <Link
          href="/bookings"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            textDecoration: 'none',
            color: '#636C7E',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16" />
            </svg>
          </span>
          Bookings
        </Link>
        <Link
          href="/support"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            textDecoration: 'none',
            color: '#636C7E',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 48,
              height: 30,
              borderRadius: 15,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M4 5h16v11H9l-5 4z" />
            </svg>
          </span>
          Support
        </Link>
        <Link
          href="/more"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            textDecoration: 'none',
            color: '#1F3F66',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 48,
              height: 30,
              borderRadius: 15,
              background: '#E4ECF7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            {counts.verification + counts.moderation > 0 ? (
              <span
                style={{
                  position: 'absolute',
                  top: -2,
                  right: 4,
                  minWidth: 16,
                  height: 16,
                  borderRadius: 8,
                  background: '#A8457A',
                  color: '#FFF',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                }}
              >
                {counts.verification + counts.moderation > 99
                  ? '99+'
                  : counts.verification + counts.moderation}
              </span>
            ) : null}
          </span>
          More
        </Link>
      </nav>
    </div>
  );
}
