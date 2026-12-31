'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Inbox,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { apiRequest, setCsrfToken } from '@/lib/client-api';
import type { AdminProfile } from '@/types';

const ADMIN_NAV = [
  { label: 'Inquiries', href: '/admin/inquiries', icon: Inbox },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [checking, setChecking] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const res = await apiRequest<{
          success: boolean;
          data: { admin: AdminProfile; csrfToken: string };
        }>('/auth/me');
        if (!active) return;
        setCsrfToken(res.data.csrfToken);
        setAdmin(res.data.admin);
      } catch {
        if (!active) return;
        setCsrfToken(null);
        router.replace('/admin/login');
      } finally {
        if (active) setChecking(false);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore network errors on logout
    }
    setCsrfToken(null);
    router.replace('/admin/login');
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="flex items-center gap-3 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin text-ink" aria-hidden="true" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-surface flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-ink text-white border-r border-line-dark">
        <div className="flex h-16 items-center px-6 border-b border-line-dark">
          <span className="font-display text-sm font-semibold uppercase tracking-[0.2em]">
            Admin Portal
          </span>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-4 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 min-h-[48px] px-4 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'bg-white text-ink'
                    : 'text-silver hover:text-white hover:bg-graphite'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-line-dark space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 min-h-[44px] px-3 text-xs uppercase tracking-[0.12em] text-silver hover:text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            View Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 min-h-[44px] px-3 text-xs uppercase tracking-[0.12em] text-silver hover:text-white hover:bg-graphite transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 flex h-16 items-center justify-between px-4 bg-ink text-white border-b border-line-dark">
        <span className="font-display text-sm font-semibold uppercase tracking-[0.18em]">
          Admin Portal
        </span>
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="inline-flex h-12 w-12 items-center justify-center text-white hover:bg-graphite"
          aria-label={drawerOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={drawerOpen}
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-ink text-white flex flex-col p-4 overflow-y-auto">
          <nav aria-label="Mobile admin navigation" className="space-y-1 flex-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 min-h-[52px] px-4 text-sm font-medium uppercase tracking-[0.14em] ${
                    active ? 'bg-white text-ink' : 'text-silver hover:bg-graphite hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-line-dark space-y-2">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 min-h-[48px] px-3 text-xs uppercase tracking-[0.14em] text-silver hover:text-white"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 min-h-[48px] px-3 text-xs uppercase tracking-[0.14em] text-white border border-line-dark hover:bg-graphite"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
