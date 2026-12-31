'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2, AlertCircle, Lock, MapPin } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, ApiError } from '@/lib/client-api';
import type { AdminContactSettings } from '@/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminContactSettings>({
    address: '',
    city: '',
    country: '',
    whatsappNumber: '',
  });
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLocked, setPwLocked] = useState(true);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequest<{ success: boolean; data: AdminContactSettings }>(
          '/admin/settings'
        );
        setSettings({
          address: res.data.address || '',
          city: res.data.city || '',
          country: res.data.country || '',
          whatsappNumber: res.data.whatsappNumber || '',
        });
      } catch (err) {
        setSettingsError(err instanceof ApiError ? err.message : 'Unable to load settings.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSettingsMessage(null);
    setWhatsappError(null);

    if (settings.whatsappNumber.trim()) {
      const digits = settings.whatsappNumber.replace(/\D/g, '');
      if (digits.length < 8 || digits.length > 15) {
        setWhatsappError('Enter a valid WhatsApp number with country code (8–15 digits)');
        return;
      }
    }

    setSavingSettings(true);
    try {
      const res = await apiRequest<{
        success: boolean;
        data: AdminContactSettings;
        message: string;
      }>('/admin/settings', {
        method: 'PUT',
        body: settings,
      });
      setSettings(res.data);
      setSettingsMessage('Address and WhatsApp number saved successfully.');
      setTimeout(() => setSettingsMessage(null), 4000);
    } catch (err) {
      setSettingsError(err instanceof ApiError ? err.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);

    const nextErrors: typeof passwordFieldErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = 'Current password is required';
    }
    if (newPassword.length < 8) {
      nextErrors.newPassword = 'New password must be at least 8 characters';
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword = 'New password must be different from current password';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'New passwords do not match';
    }

    setPasswordFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingPassword(true);
    try {
      await apiRequest('/admin/password', {
        method: 'PUT',
        body: { currentPassword, newPassword, confirmPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage('Admin password updated successfully.');
      setTimeout(() => setPasswordMessage(null), 4000);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details?.currentPassword?.[0]) {
          setPasswordFieldErrors({ currentPassword: err.details.currentPassword[0] });
        } else {
          setPasswordError(err.message);
        }
      } else {
        setPasswordError('Unable to update password.');
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AdminShell>
      <div className="space-y-8 max-w-3xl">
        <div className="border-b border-line pb-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
            Admin Configuration
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink">Settings</h1>
          <p className="text-sm text-muted mt-1">
            Manage your business address, WhatsApp inquiry number, and admin password.
          </p>
        </div>

        {/* 1. Address & WhatsApp Number */}
        <section className="bg-white border border-line p-5 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-line pb-3">
            <MapPin className="h-4 w-4 text-ink" aria-hidden="true" />
            <h2 className="font-display text-lg font-medium text-ink">
              Address &amp; WhatsApp Number
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted py-4">
              <Loader2 className="h-4 w-4 animate-spin text-ink" />
              Loading contact settings...
            </div>
          ) : (
            <form onSubmit={handleSaveSettings} noValidate autoComplete="off" className="space-y-5">
              {settingsError && (
                <div role="alert" className="field-error-alert flex items-start gap-2.5 px-4 py-3 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                  <span>{settingsError}</span>
                </div>
              )}
              {settingsMessage && (
                <div className="flex items-center gap-2 bg-surface border border-ink px-4 py-3 text-sm text-ink">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{settingsMessage}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-whatsapp"
                  className={`block text-xs font-medium uppercase tracking-[0.14em] ${
                    whatsappError ? 'field-error-text text-red-600' : 'text-ink'
                  }`}
                >
                  WhatsApp Number (digits with country code)
                </label>
                <input
                  id="settings-whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  aria-invalid={Boolean(whatsappError)}
                  value={settings.whatsappNumber}
                  onChange={(e) => {
                    setSettings({ ...settings, whatsappNumber: e.target.value });
                    if (whatsappError) setWhatsappError(null);
                  }}
                  placeholder="919876543210"
                  className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink focus:outline-none ${
                    whatsappError ? 'field-error-input border-red-600' : 'border-line focus:border-ink'
                  }`}
                />
                {whatsappError && (
                  <p role="alert" className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {whatsappError}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-address"
                  className="block text-xs font-medium uppercase tracking-[0.14em] text-ink"
                >
                  Business Address
                </label>
                <textarea
                  id="settings-address"
                  rows={3}
                  autoComplete="off"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  placeholder="Street, building, area..."
                  className="w-full p-3.5 bg-white border border-line text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-city"
                    className="block text-xs font-medium uppercase tracking-[0.14em] text-ink"
                  >
                    City
                  </label>
                  <input
                    id="settings-city"
                    type="text"
                    autoComplete="off"
                    value={settings.city}
                    onChange={(e) => setSettings({ ...settings, city: e.target.value })}
                    placeholder="City"
                    className="w-full min-h-[48px] px-3.5 bg-white border border-line text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-country"
                    className="block text-xs font-medium uppercase tracking-[0.14em] text-ink"
                  >
                    Country
                  </label>
                  <input
                    id="settings-country"
                    type="text"
                    autoComplete="off"
                    value={settings.country}
                    onChange={(e) => setSettings({ ...settings, country: e.target.value })}
                    placeholder="Country"
                    className="w-full min-h-[48px] px-3.5 bg-white border border-line text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-graphite disabled:opacity-60"
              >
                {savingSettings ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Address &amp; WhatsApp
                  </>
                )}
              </button>
            </form>
          )}
        </section>

        {/* 2. Change Admin Password */}
        <section className="bg-white border border-line p-5 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-line pb-3">
            <Lock className="h-4 w-4 text-ink" aria-hidden="true" />
            <h2 className="font-display text-lg font-medium text-ink">Change Admin Password</h2>
          </div>

          <form onSubmit={handleChangePassword} noValidate autoComplete="off" className="space-y-5">
            {passwordError && (
              <div role="alert" className="field-error-alert flex items-start gap-2.5 px-4 py-3 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <span>{passwordError}</span>
              </div>
            )}
            {passwordMessage && (
              <div className="flex items-center gap-2 bg-surface border border-ink px-4 py-3 text-sm text-ink">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{passwordMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="pw-current"
                className={`block text-xs font-medium uppercase tracking-[0.14em] ${
                  passwordFieldErrors.currentPassword ? 'field-error-text text-red-600' : 'text-ink'
                }`}
              >
                Current Password
              </label>
              <input
                id="pw-current"
                name="admin-current-pw-no-autofill"
                type="password"
                autoComplete="new-password"
                readOnly={pwLocked}
                onFocus={() => setPwLocked(false)}
                onPointerDown={() => setPwLocked(false)}
                aria-invalid={Boolean(passwordFieldErrors.currentPassword)}
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (passwordFieldErrors.currentPassword) {
                    setPasswordFieldErrors((p) => ({ ...p, currentPassword: undefined }));
                  }
                }}
                placeholder="Enter current password"
                className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink focus:outline-none ${
                  passwordFieldErrors.currentPassword
                    ? 'field-error-input border-red-600'
                    : 'border-line focus:border-ink'
                }`}
              />
              {passwordFieldErrors.currentPassword && (
                <p role="alert" className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {passwordFieldErrors.currentPassword}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="pw-new"
                  className={`block text-xs font-medium uppercase tracking-[0.14em] ${
                    passwordFieldErrors.newPassword ? 'field-error-text text-red-600' : 'text-ink'
                  }`}
                >
                  New Password
                </label>
                <input
                  id="pw-new"
                  name="admin-new-pw-no-autofill"
                  type="password"
                  autoComplete="new-password"
                  readOnly={pwLocked}
                  onFocus={() => setPwLocked(false)}
                  onPointerDown={() => setPwLocked(false)}
                  aria-invalid={Boolean(passwordFieldErrors.newPassword)}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (passwordFieldErrors.newPassword) {
                      setPasswordFieldErrors((p) => ({ ...p, newPassword: undefined }));
                    }
                  }}
                  placeholder="Min 8 characters"
                  className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink focus:outline-none ${
                    passwordFieldErrors.newPassword
                      ? 'field-error-input border-red-600'
                      : 'border-line focus:border-ink'
                  }`}
                />
                {passwordFieldErrors.newPassword && (
                  <p role="alert" className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {passwordFieldErrors.newPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pw-confirm"
                  className={`block text-xs font-medium uppercase tracking-[0.14em] ${
                    passwordFieldErrors.confirmPassword
                      ? 'field-error-text text-red-600'
                      : 'text-ink'
                  }`}
                >
                  Confirm New Password
                </label>
                <input
                  id="pw-confirm"
                  name="admin-confirm-pw-no-autofill"
                  type="password"
                  autoComplete="new-password"
                  readOnly={pwLocked}
                  onFocus={() => setPwLocked(false)}
                  onPointerDown={() => setPwLocked(false)}
                  aria-invalid={Boolean(passwordFieldErrors.confirmPassword)}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (passwordFieldErrors.confirmPassword) {
                      setPasswordFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                    }
                  }}
                  placeholder="Re-enter new password"
                  className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink focus:outline-none ${
                    passwordFieldErrors.confirmPassword
                      ? 'field-error-input border-red-600'
                      : 'border-line focus:border-ink'
                  }`}
                />
                {passwordFieldErrors.confirmPassword && (
                  <p role="alert" className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {passwordFieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-graphite disabled:opacity-60"
            >
              {savingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Update Password
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </AdminShell>
  );
}
