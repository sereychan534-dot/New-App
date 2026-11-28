import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showMobileGuide, setShowMobileGuide] = useState(false);

  if (isInstalled) {
    return variant === 'card' ? (
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
        Moto-Care is installed and running in standalone mobile app mode on this device.
      </div>
    ) : null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={() => void install()}
          className={
            variant === 'card'
              ? 'w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm px-4 py-2.5 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0'
              : 'min-h-[40px] flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0'
          }
        >
          <Download className="w-4 h-4 shrink-0" />
          Install Moto-Care App
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowMobileGuide(true)}
          className={
            variant === 'card'
              ? 'w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium text-sm px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0'
              : 'min-h-[40px] flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0'
          }
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          {isIOS ? 'Install on iOS' : 'iOS & Android Install'}
        </button>
      )}

      {showMobileGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install Moto-Care on iOS and Android"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Install on iOS &amp; Android
              </h3>
              <button
                type="button"
                onClick={() => setShowMobileGuide(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close install guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  iPhone &amp; iPad (Safari)
                </p>
                <ol className="mt-2 space-y-1.5 list-decimal list-inside">
                  <li className="flex items-center gap-1.5">
                    <span>1. Tap the</span>
                    <Share className="w-4 h-4 inline text-amber-600 dark:text-amber-400" />
                    <span className="font-medium text-slate-900 dark:text-slate-100">Share</span>
                    <span>button in Safari.</span>
                  </li>
                  <li>
                    2. Scroll down and select{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      Add to Home Screen
                    </span>
                    .
                  </li>
                </ol>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Android (Chrome)
                </p>
                <ol className="mt-2 space-y-1.5">
                  <li>1. Open the browser menu (three dots) in Chrome.</li>
                  <li>
                    2. Tap{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      Install app
                    </span>{' '}
                    or{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      Add to Home screen
                    </span>
                    .
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMobileGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium text-sm py-2.5 hover:opacity-95 transition-opacity"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
