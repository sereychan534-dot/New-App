import React, { useState } from 'react';
import {
  BellRing,
  Check,
  Cloud,
  FileJson,
  FileSpreadsheet,
  FileText,
  LogOut,
} from 'lucide-react';
import { FEATURE_ASSETS } from '../../lib/assets';
import {
  exportFullJSONBackup,
  exportServiceRecordsCSV,
  exportServiceRecordsPDF,
  formatCurrency,
} from '../../lib/exportRecords';
import type { NotificationPermissionState } from '../../hooks/useNotifications';
import type {
  CurrencyCode,
  EvaluatedSchedule,
  Motorcycle,
  ServiceRecord,
  UnitSystem,
  UserProfile,
} from '../../types/moto';
import { CurrencySelector } from '../CurrencySelector';
import { FeatureImage } from '../FeatureImage';
import { PWAInstallButton } from '../PWAInstallButton';
import { ThemeSwitch } from '../ThemeSwitch';

interface ExportSyncViewProps {
  profile: UserProfile | null;
  bikes: Motorcycle[];
  selectedBike: Motorcycle | null;
  evaluatedSchedules: EvaluatedSchedule[];
  records: ServiceRecord[];
  notificationPermission: NotificationPermissionState;
  onEnableBrowserAlerts: () => Promise<void>;
  onSendTestNotification: () => void;
  onUpdatePreferences: (
    patch: Partial<
      Pick<
        UserProfile,
        'unitSystem' | 'currency' | 'notificationsEnabled' | 'reminderLeadDays' | 'reminderLeadDistance'
      >
    >
  ) => Promise<void>;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSignOut: () => Promise<void>;
}

export const ExportSyncView: React.FC<ExportSyncViewProps> = ({
  profile,
  bikes,
  selectedBike,
  evaluatedSchedules,
  records,
  notificationPermission,
  onEnableBrowserAlerts,
  onSendTestNotification,
  onUpdatePreferences,
  darkMode,
  onToggleDarkMode,
  onSignOut,
}) => {
  const [exportScope, setExportScope] = useState<'selected' | 'all'>(
    selectedBike ? 'selected' : 'all'
  );
  const [exportFeedback, setExportFeedback] = useState('');
  const [leadDays, setLeadDays] = useState(String(profile?.reminderLeadDays ?? 14));
  const [leadDistance, setLeadDistance] = useState(String(profile?.reminderLeadDistance ?? 500));
  const [savingPrefs, setSavingPrefs] = useState(false);

  const cloudAsset = FEATURE_ASSETS[2];
  const exportAsset = FEATURE_ASSETS[3];

  const currency: CurrencyCode = profile?.currency ?? 'USD';
  const targetBike = exportScope === 'selected' ? selectedBike : null;
  const scopedRecords = targetBike
    ? records.filter((r) => r.bikeId === targetBike.id)
    : records;
  const scopedSchedules = targetBike
    ? evaluatedSchedules.filter((s) => s.schedule.bikeId === targetBike.id)
    : evaluatedSchedules;

  const totalSpend = scopedRecords.reduce((sum, r) => sum + (r.cost || 0), 0);

  const notifyExport = (label: string) => {
    setExportFeedback(`${label} downloaded.`);
    window.setTimeout(() => setExportFeedback(''), 3500);
  };

  const handleExportPDF = () => {
    exportServiceRecordsPDF({
      ownerName: profile?.displayName ?? 'Moto-Care Rider',
      ownerEmail: profile?.email ?? 'local@moto-care.app',
      currency,
      bikes,
      selectedBike: targetBike,
      records: scopedRecords,
      schedules: scopedSchedules,
    });
    notifyExport('Certified PDF Service Dossier');
  };

  const handleExportCSV = () => {
    exportServiceRecordsCSV({
      bikes,
      selectedBike: targetBike,
      records: scopedRecords,
      currency,
    });
    notifyExport('CSV Service Ledger');
  };

  const handleExportJSON = () => {
    exportFullJSONBackup({
      bikes,
      schedules: evaluatedSchedules,
      records,
    });
    notifyExport('JSON Cloud Archive');
  };

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Professional Export Studio */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              Professional Documentation
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              Export Service Records
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Generate certified PDF dossiers with VIN, odometer progression, parts replaced, and upcoming maintenance intervals for dealership trade-ins, private resale, or warranty verification.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setExportScope(selectedBike ? 'selected' : 'all')}
                className={`cursor-pointer min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  exportScope === 'selected' && selectedBike
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                    : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {selectedBike ? `${selectedBike.nickname} Only` : 'Selected Bike'}
              </button>
              <button
                type="button"
                onClick={() => setExportScope('all')}
                className={`cursor-pointer min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  exportScope === 'all' || !selectedBike
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                    : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                Entire Garage ({bikes.length})
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Entries</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-100">
                  {scopedRecords.length}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Schedules</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-100">
                  {scopedSchedules.length}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Total Spend ({currency})</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-100">
                  {formatCurrency(totalSpend, currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {exportFeedback && (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="w-4 h-4" />
                <span>{exportFeedback}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleExportPDF}
                className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold px-4 hover:opacity-95 whitespace-nowrap"
              >
                <FileText className="w-4 h-4 shrink-0" />
                Export PDF Dossier
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold px-4 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={handleExportJSON}
                className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold px-4 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <FileJson className="w-4 h-4 shrink-0 text-slate-500" />
                JSON Backup
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[220px]">
          <FeatureImage
            src={exportAsset.image}
            alt={exportAsset.alt}
            fallbackTitle={exportAsset.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 flex flex-col justify-end">
            <p className="text-xs font-medium text-amber-400">Resale &amp; Dealership Ready</p>
            <p className="mt-1 text-base font-semibold text-white">
              Structured vehicle dossiers with full parts &amp; torque audit trails.
            </p>
          </div>
        </div>
      </section>

      {/* Cross-Device iOS & Android Cloud Sync + Install */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[200px]">
          <FeatureImage
            src={cloudAsset.image}
            alt={cloudAsset.alt}
            fallbackTitle={cloudAsset.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 flex flex-col justify-end">
            <p className="text-xs font-medium text-amber-400">Android &amp; iOS Ready</p>
            <p className="mt-1 text-base font-semibold text-white">
              Install Moto-Care to your home screen for native full-screen speed.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Cloud Sync &amp; Mobile Installation
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Signed in as{' '}
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {profile?.email ?? 'Cloud Rider'}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="cursor-pointer min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>

          <PWAInstallButton variant="card" />

          {/* Notification & Garage Preferences */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  World Currency, Alerts &amp; Dark Theme
                </span>
              </div>
              <ThemeSwitch darkMode={darkMode} onToggle={onToggleDarkMode} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Currency (All Countries, incl. Cambodian Riel KHR)
                </label>
                <CurrencySelector
                  value={currency}
                  onChange={(code) => void onUpdatePreferences({ currency: code })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Default Distance Units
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Reminder Lead Days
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
                  Reminder Lead Distance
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

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={savingPrefs}
                onClick={async () => {
                  setSavingPrefs(true);
                  try {
                    await onUpdatePreferences({
                      reminderLeadDays: Number(leadDays) || 14,
                      reminderLeadDistance: Number(leadDistance) || 500,
                    });
                  } finally {
                    setSavingPrefs(false);
                  }
                }}
                className="cursor-pointer min-h-[42px] rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold px-4 hover:opacity-90 whitespace-nowrap"
              >
                {savingPrefs ? 'Saving...' : 'Save Thresholds'}
              </button>

              <button
                type="button"
                onClick={() => void onEnableBrowserAlerts()}
                className="cursor-pointer min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {notificationPermission === 'granted'
                  ? 'Notifications Permitted'
                  : 'Allow Browser Alerts'}
              </button>

              <button
                type="button"
                onClick={onSendTestNotification}
                className="cursor-pointer min-h-[42px] rounded-xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 px-4 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:opacity-90 whitespace-nowrap"
              >
                Test Alert Notification
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
