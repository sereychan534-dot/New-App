import React, { useState } from 'react';
import { Cloud, ShieldCheck } from 'lucide-react';
import { FEATURE_ASSETS, HERO_GARAGE_IMAGE } from '../../lib/assets';
import { FeatureImage } from '../FeatureImage';
import { PWAInstallButton } from '../PWAInstallButton';
import { ThemeSwitch } from '../ThemeSwitch';

interface AuthGateViewProps {
  onSignInGoogle: () => Promise<void>;
  onSignInFacebook: () => Promise<void>;
  authLoadingProvider: 'google' | 'facebook' | null;
  authError: string;
  onDismissError: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const AuthGateView: React.FC<AuthGateViewProps> = ({
  onSignInGoogle,
  onSignInFacebook,
  authLoadingProvider,
  authError,
  onDismissError,
  darkMode,
  onToggleDarkMode,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const isBusy = authLoadingProvider !== null;

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0E13] text-[#0F141B] dark:text-[#F1F5F9] flex flex-col">
      {/* Compact Header with Dark Theme Switch */}
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B0E13]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-lg sm:text-xl font-bold tracking-tight font-display text-slate-900 dark:text-slate-100">
              Moto-Care
            </span>
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
              Cloud Garage &amp; Service Logbook
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <PWAInstallButton variant="compact" />
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-medium text-slate-600 dark:text-slate-400">
                Dark Theme
              </span>
              <ThemeSwitch darkMode={darkMode} onToggle={onToggleDarkMode} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Authentication Portal */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Sign In / Sign Up Card */}
          <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between shadow-sm">
            <div>
              {/* Sign In / Sign Up Mode Switcher */}
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`cursor-pointer min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors ${
                    authMode === 'signin'
                      ? 'bg-white dark:bg-[#141922] text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`cursor-pointer min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors ${
                    authMode === 'signup'
                      ? 'bg-white dark:bg-[#141922] text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <h1 className="mt-5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {authMode === 'signin'
                  ? 'Sign in to your Moto-Care garage'
                  : 'Create your Moto-Care account'}
              </h1>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {authMode === 'signin'
                  ? 'Sign in with Google or Facebook to access your motorcycles, automated service reminders, and cloud-synced repair records across iOS, Android, and web.'
                  : 'Sign up instantly with Google or Facebook to back up your bikes, schedule oil and chain reminders, and export certified PDF service dossiers.'}
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start justify-between gap-3"
                >
                  <span className="leading-relaxed">{authError}</span>
                  <button
                    type="button"
                    onClick={onDismissError}
                    className="cursor-pointer font-semibold underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* OAuth Provider Buttons */}
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onSignInGoogle()}
                  className="cursor-pointer w-full min-h-[48px] inline-flex items-center justify-center gap-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-sm font-semibold px-5 py-3 hover:opacity-95 transition-opacity disabled:opacity-60"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {authLoadingProvider === 'google'
                      ? 'Connecting to Google...'
                      : authMode === 'signin'
                      ? 'Sign in with Google'
                      : 'Sign up with Google'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onSignInFacebook()}
                  className="cursor-pointer w-full min-h-[48px] inline-flex items-center justify-center gap-3 rounded-xl bg-[#1877F2] text-white text-sm font-semibold px-5 py-3 hover:bg-[#166FE5] transition-colors disabled:opacity-60"
                >
                  <svg className="w-5 h-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
                  </svg>
                  <span>
                    {authLoadingProvider === 'facebook'
                      ? 'Connecting to Facebook...'
                      : authMode === 'signin'
                      ? 'Sign in with Facebook'
                      : 'Sign up with Facebook'}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-2">
                <Cloud className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>Real-time cloud sync between Android, iPhone, and desktop.</span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>Private owner-only garage storage &amp; certified PDF exports.</span>
              </div>
            </div>
          </section>

          {/* Cartoon Hero Showcase */}
          <section className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[280px] sm:min-h-[360px]">
            <FeatureImage
              src={HERO_GARAGE_IMAGE}
              alt="Cartoon sport motorcycle inside a warm garage workshop"
              fallbackTitle="Moto-Care Garage"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-6 sm:p-8 flex flex-col justify-end">
              <p className="text-xs font-medium text-amber-400">iOS, Android &amp; Cloud Sync</p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white">
                Every oil change, chain check, and repair verified in one place.
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-200">
                Supports all world currencies including Cambodian Riels (KHR), automated alerts, and dealership-ready PDF exports.
              </p>
            </div>
          </section>
        </div>

        {/* Cartoon Feature Preview Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {FEATURE_ASSETS.map((feat) => (
            <div
              key={feat.id}
              className="rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <FeatureImage
                  src={feat.image}
                  alt={feat.alt}
                  fallbackTitle={feat.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3">
                <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 truncate">
                  {feat.subtitle}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {feat.title}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};
