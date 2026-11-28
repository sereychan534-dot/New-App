import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { FEATURE_ASSETS } from '../../lib/assets';
import { downloadCalendarICS } from '../../lib/maintenanceEngine';
import type { NotificationPermissionState } from '../../hooks/useNotifications';
import type { EvaluatedSchedule, MaintenanceSchedule, Motorcycle } from '../../types/moto';
import { FeatureImage } from '../FeatureImage';

interface SchedulesViewProps {
  bikes: Motorcycle[];
  selectedBikeId: string | 'all';
  onSelectBikeFilter: (id: string | 'all') => void;
  evaluatedSchedules: EvaluatedSchedule[];
  onAddSchedule: () => void;
  onCompleteSchedule: (schedule: MaintenanceSchedule) => void;
  onToggleNotifications: (schedule: MaintenanceSchedule) => Promise<void>;
  onDeleteSchedule: (scheduleId: string) => Promise<void>;
  notificationPermission: NotificationPermissionState;
  onEnableBrowserAlerts: () => Promise<void>;
}

export const SchedulesView: React.FC<SchedulesViewProps> = ({
  bikes,
  selectedBikeId,
  onSelectBikeFilter,
  evaluatedSchedules,
  onAddSchedule,
  onCompleteSchedule,
  onToggleNotifications,
  onDeleteSchedule,
  notificationPermission,
  onEnableBrowserAlerts,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'overdue' | 'due-soon' | 'healthy'>('all');

  const maintenanceAsset = FEATURE_ASSETS[0];
  const diagnosticsAsset = FEATURE_ASSETS[4];

  const scoped =
    selectedBikeId === 'all'
      ? evaluatedSchedules
      : evaluatedSchedules.filter((s) => s.schedule.bikeId === selectedBikeId);

  const filtered = scoped.filter((item) => {
    if (statusFilter === 'all') return true;
    return item.status === statusFilter;
  });

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Feature Visual Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              Automated Service Scheduling &amp; Alerts
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              Maintenance Interval Reminders
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Each rule tracks both riding distance and elapsed calendar months. Download any due date directly to your iPhone or Android Calendar, or enable live browser notifications.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onAddSchedule}
              className="cursor-pointer min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold px-4 py-2.5 hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              New Schedule
            </button>
            <button
              type="button"
              onClick={() => void onEnableBrowserAlerts()}
              className="cursor-pointer min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {notificationPermission === 'granted'
                ? 'Push Alerts Enabled'
                : notificationPermission === 'denied'
                ? 'Browser Alerts Blocked'
                : 'Enable Browser Alerts'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[160px]">
            <FeatureImage
              src={maintenanceAsset.image}
              alt={maintenanceAsset.alt}
              fallbackTitle={maintenanceAsset.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-3 flex items-end">
              <span className="text-xs font-medium text-white">Fluids &amp; Filters</span>
            </div>
          </div>
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[160px]">
            <FeatureImage
              src={diagnosticsAsset.image}
              alt={diagnosticsAsset.alt}
              fallbackTitle={diagnosticsAsset.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-3 flex items-end">
              <span className="text-xs font-medium text-white">Drive &amp; Wear</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'overdue', label: 'Overdue' },
              { id: 'due-soon', label: 'Due Soon' },
              { id: 'healthy', label: 'On Track' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`cursor-pointer min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#141922] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {bikes.length > 1 && (
          <select
            value={selectedBikeId}
            onChange={(e) => onSelectBikeFilter(e.target.value)}
            aria-label="Filter schedules by motorcycle"
            className="cursor-pointer min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141922] px-3.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="all">All Motorcycles</option>
            {bikes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nickname} ({b.make} {b.model})
              </option>
            ))}
          </select>
        )}
      </section>

      {/* Schedule Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-8 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No maintenance schedules match this filter.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add a custom interval or switch filters to review upcoming tasks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const { schedule, bike, status, healthPercent, reasonText } = item;
            const unit = bike?.unit ?? 'km';
            const barColor =
              status === 'overdue'
                ? 'bg-rose-600'
                : status === 'due-soon'
                ? 'bg-amber-500'
                : 'bg-emerald-600';

            return (
              <article
                key={schedule.id}
                className="rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{schedule.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{bike ? bike.nickname : 'Motorcycle'}</span>
                        {schedule.priority === 'critical' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-amber-600 dark:text-amber-400">
                              Critical Safety
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                        {schedule.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void onToggleNotifications(schedule)}
                        className="cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={
                          schedule.notificationsActive
                            ? 'Mute automated alert'
                            : 'Enable automated alert'
                        }
                        aria-label="Toggle notification alert"
                      >
                        {schedule.notificationsActive ? (
                          <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        ) : (
                          <BellOff className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteSchedule(schedule.id)}
                        className="cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        aria-label={`Delete schedule ${schedule.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Health Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                        {status === 'overdue' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        ) : status === 'due-soon' ? (
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {status === 'overdue'
                          ? 'Overdue'
                          : status === 'due-soon'
                          ? 'Due Soon'
                          : 'Healthy'}
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                        {reasonText}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${Math.max(4, healthPercent)}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs border-t border-slate-100 dark:border-slate-800 pt-3">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Next Due Odometer</span>
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                        {schedule.nextDueOdometer.toLocaleString()} {unit}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Next Due Date</span>
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                        {schedule.nextDueDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => downloadCalendarICS(item)}
                    className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    Add to Calendar
                  </button>
                  <button
                    type="button"
                    onClick={() => onCompleteSchedule(schedule)}
                    className="cursor-pointer flex-1 min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-95 whitespace-nowrap"
                  >
                    Complete &amp; Log Service
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
