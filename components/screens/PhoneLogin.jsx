'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setAdminSession } from '../../lib/auth';

export default function PhoneLogin() {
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
        padding: '48px 20px 32px',
        boxSizing: 'border-box',
        background: '#F4F6FB',
        fontFamily: "'Outfit', system-ui, sans-serif",
        color: '#141B2D',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E3E8F0',
          borderRadius: 18,
          padding: 20,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 24,
            textAlign: 'center',
          }}
        >
          Welcome back
        </h1>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: '#4A5468', textAlign: 'center' }}>
          Use your admin credentials to continue.
        </p>

        <form onSubmit={handleSubmit} style={{ marginTop: 20, display: 'grid', gap: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#4A5468' }}>Email</span>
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
            <span style={{ fontSize: 12, fontWeight: 600, color: '#4A5468' }}>Password</span>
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
    </div>
  );
}
