'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setAdminSession } from '../../lib/auth';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmed = email.trim();
    if (!trimmed || !password) {
      setError('Enter your email and password to continue.');
      return;
    }

    setSubmitting(true);

    const fromEmail = trimmed.split('@')[0] || 'Admin';
    const name = fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1);

    setAdminSession({
      email: trimmed,
      name,
      role: 'Owner · full access',
    });

    router.replace('/');
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        boxSizing: 'border-box',
        background: '#F4F6FB',
        fontFamily: "'Outfit', system-ui, sans-serif",
        color: '#141B2D',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: '#E4ECF7',
          filter: 'blur(60px)',
          top: -80,
          left: -80,
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: '#FBE1EC',
          filter: 'blur(70px)',
          bottom: -100,
          right: -60,
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E3E8F0',
            borderRadius: 20,
            padding: '28px 28px 24px',
            boxShadow: '0 12px 40px rgba(20, 27, 45, 0.06)',
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 28,
              letterSpacing: '-0.02em',
              textAlign: 'center',
            }}
          >
            Welcome back
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#4A5468', fontWeight: 500, textAlign: 'center' }}>
            Use your admin credentials to continue.
          </p>

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'grid', gap: 14 }}>
            <label style={{ display: 'grid', gap: 6 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#4A5468',
                }}
              >
                Email
              </span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@booqlyapp.com"
                style={{
                  height: 44,
                  borderRadius: 12,
                  border: '1px solid #E3E8F0',
                  background: '#FAFBFD',
                  padding: '0 14px',
                  fontSize: 14,
                  fontFamily: 'inherit',
                  color: '#141B2D',
                  outline: 'none',
                }}
              />
            </label>

            <label style={{ display: 'grid', gap: 6 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#4A5468',
                }}
              >
                Password
              </span>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{
                    height: 44,
                    width: '100%',
                    boxSizing: 'border-box',
                    borderRadius: 12,
                    border: '1px solid #E3E8F0',
                    background: '#FAFBFD',
                    padding: '0 44px 0 14px',
                    fontSize: 14,
                    fontFamily: 'inherit',
                    color: '#141B2D',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: '#636C7E',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '6px 8px',
                    fontFamily: 'inherit',
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            {error ? (
              <div
                style={{
                  borderRadius: 10,
                  background: '#FBE1EC',
                  color: '#7A2752',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '10px 12px',
                }}
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              style={{
                height: 44,
                border: 'none',
                borderRadius: 12,
                background: '#1F3F66',
                color: '#FFFFFF',
                fontSize: 14,
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.75 : 1,
              }}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p
          style={{
            margin: '18px 0 0',
            textAlign: 'center',
            fontSize: 12,
            color: '#636C7E',
            fontWeight: 500,
          }}
        >
          Restricted access · Booqly internal admin only
        </p>
      </div>
    </div>
  );
}
