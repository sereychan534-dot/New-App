import React, { useState } from 'react';
import { X } from 'lucide-react';
import { BLUEPRINT_LIMITS, MAINTENANCE_CATEGORIES, todayIsoDate } from '../../lib/validation';
import type { MaintenanceCategory, Motorcycle } from '../../types/moto';

interface ScheduleFormModalProps {
  bikes: Motorcycle[];
  defaultBikeId: string;
  onClose: () => void;
  onSave: (input: {
    bikeId: string;
    title: string;
    category: MaintenanceCategory;
    intervalDistance: number;
    intervalMonths: number;
    lastServiceOdometer: number;
    lastServiceDate: string;
    priority: 'routine' | 'critical';
    notificationsActive: boolean;
  }) => Promise<void>;
}

export const ScheduleFormModal: React.FC<ScheduleFormModalProps> = ({
  bikes,
  defaultBikeId,
  onClose,
  onSave,
}) => {
  const initialBike = bikes.find((b) => b.id === defaultBikeId) ?? bikes[0];
  const [bikeId, setBikeId] = useState(initialBike?.id ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MaintenanceCategory>('Engine Oil');
  const [intervalDistance, setIntervalDistance] = useState('5000');
  const [intervalMonths, setIntervalMonths] = useState('6');
  const [lastServiceOdometer, setLastServiceOdometer] = useState(String(initialBike?.odometer ?? 0));
  const [lastServiceDate, setLastServiceDate] = useState(todayIsoDate());
  const [priority, setPriority] = useState<'routine' | 'critical'>('routine');
  const [notificationsActive, setNotificationsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectedBike = bikes.find((b) => b.id === bikeId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bikeId) {
      setError('Select a motorcycle first.');
      return;
    }
    if (!title.trim()) {
      setError('Enter a service reminder title.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        bikeId,
        title,
        category,
        intervalDistance: Number(intervalDistance) || 0,
        intervalMonths: Number(intervalMonths) || 0,
        lastServiceOdometer: Number(lastServiceOdometer) || 0,
        lastServiceDate,
        priority,
        notificationsActive,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save schedule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="New Maintenance Schedule"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="pt-3 sm:pt-0">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Schedule Automated Service Alert
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Motorcycle
            </label>
            <select
              value={bikeId}
              onChange={(e) => {
                setBikeId(e.target.value);
                const nextBike = bikes.find((b) => b.id === e.target.value);
                if (nextBike) setLastServiceOdometer(String(nextBike.odometer));
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {bikes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.year} {b.make} {b.model} ({b.nickname})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Maintenance Task *
            </label>
            <input
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.scheduleTitleMax}
              placeholder="e.g., Spark Plug Replacement"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Component System
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MaintenanceCategory)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {MAINTENANCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Urgency Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'routine' | 'critical')}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="routine">Routine</option>
                <option value="critical">Critical Safety</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Distance Interval ({selectedBike?.unit ?? 'km'})
              </label>
              <input
                type="number"
                min={0}
                max={100000}
                value={intervalDistance}
                onChange={(e) => setIntervalDistance(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Time Interval (Months)
              </label>
              <input
                type="number"
                min={0}
                max={120}
                value={intervalMonths}
                onChange={(e) => setIntervalMonths(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Last Done Odometer ({selectedBike?.unit ?? 'km'})
              </label>
              <input
                type="number"
                min={0}
                max={999999}
                value={lastServiceOdometer}
                onChange={(e) => setLastServiceOdometer(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Last Done Date
              </label>
              <input
                type="date"
                value={lastServiceDate}
                onChange={(e) => setLastServiceDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={notificationsActive}
              onChange={(e) => setNotificationsActive(e.target.checked)}
              className="h-4 w-4 rounded accent-amber-500"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300">
              Enable automated scheduling notifications when this interval approaches due limit
            </span>
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold hover:opacity-95 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Create Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
