import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Bell, BellRing, Check, LogOut, Moon, Settings, ShieldCheck, UserCircle2, X } from 'lucide-react';
import type { NotificationPermissionState } from '../../hooks/useNotifications';
import type { CurrencyCode, UnitSystem, UserProfile } from '../../types/moto';
import { CurrencySelector } from '../CurrencySelector';
import { PWAInstallButton } from '../PWAInstallButton';
import { ThemeSwitch } from '../ThemeSwitch';

interface SettingsModalProps {
  user: User;
  profile: UserProfile | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  notificationPermission: NotificationPermissionState;
  onEnableBrowserAlerts: () => Promise<void>;
  onSendTestNotification: () => void;
  onUpdatePreferences: (
    patch: Partial<
      Pick<
        UserProfile,
        'displayName' | 'unitSystem' | 'currency' | 'notificationsEnabled' | 'reminderLeadDays' | 'reminderLeadDistance'
      >
    >
  ) => Promise<void>;
  onSignOut: () => Promise<void>;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  user,
  profile,
  darkMode,
  onToggleDarkMode,
  notificationPermission,
  onEnableBrowserAlerts,
  onSendTestNotification,
  onUpdatePreferences,
  onSignOut,
  onClose,
}) => {
  const [leadDays, setLeadDays] = useState(String(profile?.reminderLeadDays ?? 14));
  const [leadDistance, setLeadDistance] = useState(String(profile?.reminderLeadDistance ?? 500));
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setLeadDays(String(profile?.reminderLeadDays ?? 14));
    setLeadDistance(String(profile?.reminderLeadDistance ?? 500));
  }, [profile?.reminderLeadDays, profile?.reminderLeadDistance]);

  const providerId = user.providerData[0]?.providerId ?? '';
  const providerLabel =
    providerId === 'facebook.com'
      ? 'Facebook Account'
      : providerId === 'google.com'
      ? 'Google Account'
      : 'Cloud Account';

  const displayName = profile?.displayName || user.displayName || 'Moto Rider';
  const email = user.email || profile?.email || 'Connected via OAuth';
  const currency: CurrencyCode = profile?.currency ?? 'USD';

  const handleSaveThresholds = async () => {
    setSavingPrefs(true);
    setSavedNotice(false);
    try {
      await onUpdatePreferences({
        reminderLeadDays: Number(leadDays) || 14,
        reminderLeadDistance: Number(leadDistance) || 500,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onSignOut();
      onClose();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account and Settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="pt-3 sm:pt-0 border-b border-slate-200 dark:border-slate-800">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden" />
          <div className="px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Account &amp; Settings
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close account settings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Account Summary */}
          <section className="rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <UserCircle2 className="w-7 h-7" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{email}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                {providerLabel} · Cloud Synced
              </p>
            </div>
          </section>

          {/* Appearance: Dark Theme ON / OFF */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Dark Theme
                </p>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {darkMode
                  ? 'Dark garage theme is ON across all screens.'
                  : 'Light theme is active. Switch ON for low-light riding & garage use.'}
              </p>
            </div>
            <ThemeSwitch id="settings-dark-theme-switch" darkMode={darkMode} onToggle={onToggleDarkMode} />
          </section>

          {/* Regional & Units Settings */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Currency &amp; Units
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Currency (All Countries, incl. KHR)
                </label>
                <CurrencySelector
                  value={currency}
                  onChange={(code) => void onUpdatePreferences({ currency: code })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Default Odometer Units
                </label>
                <select
                  value={profile?.unitSystem ?? 'km'}
                  onChange={(e) =>
                    void onUpdatePreferences({ unitSystem: e.target.value as UnitSystem })
                  }
                  className="cursor-pointer w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-900 dark:text-slate-100"
                >
                  <option value="km">Kilometers (km)</option>
                  <option value="mi">Miles (mi)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Automated Reminder Thresholds & Alerts */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Service Reminder Alerts
                </p>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Lead Warning Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={leadDays}
                  onChange={(e) => setLeadDays(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Lead Distance ({profile?.unitSystem ?? 'km'})
                </label>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  value={leadDistance}
                  onChange={(e) => setLeadDistance(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={savingPrefs}
                onClick={() => void handleSaveThresholds()}
                className="cursor-pointer min-h-[40px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold px-3.5 hover:opacity-95 whitespace-nowrap disabled:opacity-60"
              >
                {savingPrefs ? 'Saving...' : 'Save Thresholds'}
              </button>

              <button
                type="button"
                onClick={() => void onEnableBrowserAlerts()}
                className="cursor-pointer min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                {notificationPermission === 'granted' ? 'Alerts Permitted' : 'Enable Alerts'}
              </button>

              <button
                type="button"
                onClick={onSendTestNotification}
                className="cursor-pointer min-h-[40px] rounded-xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 px-3.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:opacity-90 whitespace-nowrap"
              >
                Test Alert
              </button>
            </div>
          </section>

          {/* Mobile PWA Install */}
          <PWAInstallButton variant="card" />
        </div>

        {/* Footer with Working Log Out Button */}
        <div className="p-4 sm:px-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={loggingOut}
            onClick={() => void handleLogoutClick()}
            className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-semibold px-4 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            {loggingOut ? 'Logging out...' : 'Log Out'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs sm:text-sm font-semibold px-5 hover:opacity-90 whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
