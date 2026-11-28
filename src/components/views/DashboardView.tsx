import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gauge,
  Pencil,
  Plus,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { FEATURE_ASSETS, HERO_GARAGE_IMAGE } from '../../lib/assets';
import { formatCurrency } from '../../lib/exportRecords';
import { downloadCalendarICS } from '../../lib/maintenanceEngine';
import type {
  AppTab,
  CurrencyCode,
  EvaluatedSchedule,
  MaintenanceSchedule,
  Motorcycle,
  ServiceRecord,
} from '../../types/moto';
import { CurrencySelector } from '../CurrencySelector';
import { FeatureImage } from '../FeatureImage';

interface DashboardViewProps {
  bikes: Motorcycle[];
  selectedBike: Motorcycle | null;
  onSelectBike: (bikeId: string) => void;
  evaluatedSchedules: EvaluatedSchedule[];
  records: ServiceRecord[];
  currency: CurrencyCode;
  onChangeCurrency: (code: string) => void;
  onAddBike: () => void;
  onEditBike: (bike: Motorcycle) => void;
  onUpdateOdometer: (bikeId: string, newOdometer: number) => Promise<void>;
  onCompleteSchedule: (schedule: MaintenanceSchedule) => void;
  onLogService: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onSeedStarterBike: () => Promise<void>;
  seeding: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  bikes,
  selectedBike,
  onSelectBike,
  evaluatedSchedules,
  records,
  currency,
  onChangeCurrency,
  onAddBike,
  onEditBike,
  onUpdateOdometer,
  onCompleteSchedule,
  onLogService,
  onNavigateTab,
  onSeedStarterBike,
  seeding,
}) => {
  const [odoInput, setOdoInput] = useState(String(selectedBike?.odometer ?? 0));
  const [savingOdo, setSavingOdo] = useState(false);

  useEffect(() => {
    setOdoInput(String(selectedBike?.odometer ?? 0));
  }, [selectedBike?.id, selectedBike?.odometer]);

  const bikeSchedules = selectedBike
    ? evaluatedSchedules.filter((s) => s.schedule.bikeId === selectedBike.id)
    : evaluatedSchedules;

  const bikeRecords = selectedBike
    ? records.filter((r) => r.bikeId === selectedBike.id)
    : records;

  const urgentAlerts = bikeSchedules.filter(
    (s) => s.status === 'overdue' || s.status === 'due-soon'
  );
  const totalSpend = bikeRecords.reduce((sum, r) => sum + (r.cost || 0), 0);

  const nextSchedule = [...bikeSchedules]
    .filter((s) => s.status !== 'paused')
    .sort((a, b) => a.healthPercent - b.healthPercent)[0];

  if (bikes.length === 0) {
    return (
      <div className="space-y-8 pb-24 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                Cloud Garage Connected
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                Register your first motorcycle
              </h1>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Add your bike to start tracking automated oil, chain, brake, and valve clearance schedules—or load a sample Yamaha MT-09 SP to explore dashboards, alerts, and PDF exports immediately.
              </p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onAddBike}
                className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm px-5 py-2.5 hover:opacity-95 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add Motorcycle
              </button>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void onSeedStarterBike()}
                className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium text-sm px-5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                {seeding ? 'Creating Sample Garage...' : 'Load Sample Bike & Records'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[220px]">
            <FeatureImage
              src={HERO_GARAGE_IMAGE}
              alt="Cartoon sport motorcycle inside a garage workshop"
              fallbackTitle="Moto-Care Garage"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Moto-Care Modules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURE_ASSETS.map((feat) => (
              <button
                key={feat.id}
                type="button"
                onClick={() => onNavigateTab(feat.tabTarget)}
                className="cursor-pointer text-left group rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-amber-500/60 transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  <FeatureImage
                    src={feat.image}
                    alt={feat.alt}
                    fallbackTitle={feat.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    {feat.subtitle}
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {feat.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const handleSaveOdometer = async (targetOdo: number) => {
    if (!selectedBike) return;
    setSavingOdo(true);
    try {
      await onUpdateOdometer(selectedBike.id, targetOdo);
    } finally {
      setSavingOdo(false);
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-12">

      {/* Bike Switcher & Currency Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {bikes.map((bike) => {
            const active = selectedBike?.id === bike.id;
            return (
              <button
                key={bike.id}
                type="button"
                onClick={() => onSelectBike(bike.id)}
                className={`cursor-pointer min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                    : 'bg-white dark:bg-[#141922] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {bike.nickname} · {bike.make} {bike.model}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="w-44">
            <CurrencySelector value={currency} onChange={onChangeCurrency} compact />
          </div>
          <button
            type="button"
            onClick={onAddBike}
            className="cursor-pointer min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141922] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Bike
          </button>
        </div>
      </div>

      {/* Active Motorcycle Hero & Odometer Telemetry */}
      {selectedBike && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[240px] sm:min-h-[280px]">
            <FeatureImage
              src={HERO_GARAGE_IMAGE}
              alt={`Cartoon workshop illustration for ${selectedBike.year} ${selectedBike.make} ${selectedBike.model}`}
              fallbackTitle={selectedBike.nickname}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-5 sm:p-7 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium text-amber-400">
                  Active Garage Profile
                </span>
                <button
                  type="button"
                  onClick={() => onEditBike(selectedBike)}
                  className="cursor-pointer min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/75 whitespace-nowrap shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Bike
                </button>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  {selectedBike.year} {selectedBike.make} {selectedBike.model}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-200">
                  <span>{selectedBike.nickname}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{selectedBike.engineCc} cc</span>
                  {selectedBike.licensePlate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{selectedBike.licensePlate}</span>
                    </>
                  )}
                  {selectedBike.vin && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">VIN {selectedBike.vin}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Live Odometer Reading
                </span>
                <Gauge className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="mt-2 text-3xl sm:text-4xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
                {selectedBike.odometer.toLocaleString()}{' '}
                <span className="text-lg font-medium text-slate-500">{selectedBike.unit}</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Updating mileage automatically recalculates distance reminders across all devices.
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={999999}
                  value={odoInput}
                  onChange={(e) => setOdoInput(e.target.value)}
                  aria-label="Odometer reading"
                  className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  disabled={savingOdo}
                  onClick={() => void handleSaveOdometer(Number(odoInput) || 0)}
                  className="cursor-pointer min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {savingOdo ? 'Syncing' : 'Update'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[50, 100, 250].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    disabled={savingOdo}
                    onClick={() => void handleSaveOdometer(selectedBike.odometer + inc)}
                    className="cursor-pointer min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-xs font-mono-tabular font-medium text-slate-700 dark:text-slate-200 hover:border-amber-500/60 transition-colors whitespace-nowrap"
                  >
                    +{inc} {selectedBike.unit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('schedules')}
          className="cursor-pointer text-left rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 hover:border-amber-500/60 transition-colors"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Alerts
          </p>
          <p className="mt-2 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
            {urgentAlerts.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {urgentAlerts.length > 0 ? 'Items overdue or due soon' : 'All intervals healthy'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('schedules')}
          className="cursor-pointer text-left rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 hover:border-amber-500/60 transition-colors"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Next Interval Health
          </p>
          <p className="mt-2 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
            {nextSchedule ? `${nextSchedule.healthPercent}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
            {nextSchedule ? nextSchedule.schedule.title : 'No active schedules'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('history')}
          className="cursor-pointer text-left rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 hover:border-amber-500/60 transition-colors"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Service Investment ({currency})
          </p>
          <p className="mt-2 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
            {formatCurrency(totalSpend, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Cumulative logged parts &amp; labor
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('export')}
          className="cursor-pointer text-left rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 hover:border-amber-500/60 transition-colors"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Verified Log Entries
          </p>
          <p className="mt-2 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
            {bikeRecords.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ready for PDF &amp; CSV export
          </p>
        </button>
      </section>

      {/* Automated Service Alerts & Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Automated Service Reminders
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('schedules')}
              className="cursor-pointer min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
            >
              All Schedules
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {bikeSchedules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No maintenance schedules configured for this motorcycle yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('schedules')}
                className="cursor-pointer mt-3 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold px-4 py-2"
              >
                Create First Schedule
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {bikeSchedules.slice(0, 4).map((item) => {
                const isOverdue = item.status === 'overdue';
                const isSoon = item.status === 'due-soon';
                return (
                  <div
                    key={item.schedule.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isOverdue ? (
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        ) : isSoon ? (
                          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {item.schedule.title}
                        </p>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 pl-6">
                        <span
                          className={
                            isOverdue
                              ? 'font-medium text-rose-600 dark:text-rose-400'
                              : isSoon
                              ? 'font-medium text-amber-600 dark:text-amber-400'
                              : ''
                          }
                        >
                          {isOverdue ? 'Overdue' : isSoon ? 'Due Soon' : 'Scheduled'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{item.reasonText}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => downloadCalendarICS(item)}
                        className="cursor-pointer min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                        title="Add reminder to iOS/Android Calendar"
                        aria-label={`Download calendar reminder for ${item.schedule.title}`}
                      >
                        <CalendarPlus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onCompleteSchedule(item.schedule)}
                        className="cursor-pointer min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-100 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
                      >
                        Complete &amp; Log
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Recent Repair &amp; Service Log
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('history')}
                className="cursor-pointer min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
              >
                Full Ledger
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {bikeRecords.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No service entries logged yet. Record your next oil change, tire swap, or inspection.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {bikeRecords.slice(0, 3).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => onNavigateTab('history')}
                    className="cursor-pointer w-full text-left py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3 hover:opacity-80 transition-opacity"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                        {rec.serviceDate} · {rec.odometerAtService.toLocaleString()} {selectedBike?.unit ?? 'km'}
                      </p>
                    </div>
                    <span className="text-sm font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 shrink-0">
                      {formatCurrency(rec.cost, currency)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onLogService}
            className="cursor-pointer mt-5 w-full min-h-[44px] rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors"
          >
            Log New Service or Repair
          </button>
        </div>
      </section>

      {/* Feature Directory Cards (Cartoon Bike Illustration for Every Feature) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Explore Moto-Care Features
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tap any feature card to open automated schedules, repair history, cross-device sync, or professional exports.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {FEATURE_ASSETS.map((feat) => (
            <button
              key={feat.id}
              type="button"
              onClick={() => onNavigateTab(feat.tabTarget)}
              className="cursor-pointer text-left group rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-amber-500/70 transition-colors flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <FeatureImage
                  src={feat.image}
                  alt={feat.alt}
                  fallbackTitle={feat.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-3.5 flex-1">
                <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  {feat.subtitle}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {feat.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
