'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/auth';

export default function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Static export uses trailingSlash — pathname may be "/login/" not "/login".
    const path = (pathname || '/').replace(/\/+$/, '') || '/';
    const onLogin = path === '/login';
    const authed = isAdminAuthenticated();

    if (!onLogin && !authed) {
      router.replace('/login/');
      return;
    }

    if (onLogin && authed) {
      router.replace('/');
      return;
    }

    setReady(true);
  }, [pathname, router]);

  if (!ready) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F4F6FB',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: '#E4ECF7',
          }}
        />
      </div>
    );
  }

  return <>{children}</>;
}
