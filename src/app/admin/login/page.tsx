'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ArrowLeft, Lock, AlertCircle } from 'lucide-react';
import { apiRequest, ApiError, setCsrfToken } from '@/lib/client-api';
import type { AdminProfile } from '@/types';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await apiRequest<{
        success: boolean;
        data: { admin: AdminProfile; csrfToken: string };
      }>('/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      setCsrfToken(res.data.csrfToken);
      router.replace('/admin/inquiries');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in. Please check server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface px-4 py-8 sm:py-16">
      <div className="mx-auto w-full max-w-md space-y-6 my-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[44px] text-xs uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Website
        </Link>

        <div className="bg-white border border-line p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-line pb-5">
            <div className="inline-flex h-10 w-10 items-center justify-center bg-ink text-white">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-medium text-ink">Admin Sign In</h1>
            <p className="text-sm text-muted">
              Authorized administrators only. Public registration is disabled.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="field-error-alert flex items-start gap-2.5 px-4 py-3 text-sm"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate autoComplete="off" className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className={`block text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  fieldErrors.email ? 'field-error-text text-red-600' : 'text-ink'
                }`}
              >
                Email Address
              </label>
              <input
                id="admin-email"
                name="admin-login-email-no-autofill"
                type="email"
                autoComplete="off"
                readOnly={locked}
                onFocus={() => setLocked(false)}
                onPointerDown={() => setLocked(false)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'admin-email-err' : undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="Enter your email"
                className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink focus:outline-none ${
                  fieldErrors.email ? 'field-error-input border-red-600' : 'border-line focus:border-ink'
                }`}
              />
              {fieldErrors.email && (
                <p
                  id="admin-email-err"
                  role="alert"
                  className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className={`block text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  fieldErrors.password ? 'field-error-text text-red-600' : 'text-ink'
                }`}
              >
                Password
              </label>
              <input
                id="admin-password"
                name="admin-login-pw-no-autofill"
                type="password"
                autoComplete="new-password"
                readOnly={locked}
                onFocus={() => setLocked(false)}
                onPointerDown={() => setLocked(false)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'admin-password-err' : undefined}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="••••••••"
                className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink focus:outline-none ${
                  fieldErrors.password
                    ? 'field-error-input border-red-600'
                    : 'border-line focus:border-ink'
                }`}
              />
              {fieldErrors.password && (
                <p
                  id="admin-password-err"
                  role="alert"
                  className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 min-h-[52px] bg-ink text-white text-xs font-medium uppercase tracking-[0.16em] hover:bg-graphite disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing In...
                </>
              ) : (
                'Sign In to Admin'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
