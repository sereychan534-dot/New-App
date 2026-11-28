import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  BLUEPRINT_LIMITS,
  SERVICE_CATEGORIES,
  SERVICE_TYPES,
  todayIsoDate,
} from '../../lib/validation';
import type {
  CurrencyCode,
  MaintenanceSchedule,
  Motorcycle,
  ServiceCategory,
  ServiceType,
} from '../../types/moto';

interface ServiceRecordModalProps {
  bikes: Motorcycle[];
  defaultBikeId: string;
  linkedSchedule?: MaintenanceSchedule | null;
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (
    input: {
      bikeId: string;
      scheduleId: string;
      serviceDate: string;
      odometerAtService: number;
      category: ServiceCategory;
      title: string;
      serviceType: ServiceType;
      providerName: string;
      technician: string;
      cost: number;
      partsSummary: string;
      notes: string;
      warrantyMonths: number;
    },
    linkedBike?: Motorcycle,
    linkedSchedule?: MaintenanceSchedule
  ) => Promise<void>;
}

export const ServiceRecordModal: React.FC<ServiceRecordModalProps> = ({
  bikes,
  defaultBikeId,
  linkedSchedule,
  currency,
  onClose,
  onSave,
}) => {
  const initialBike =
    bikes.find((b) => b.id === (linkedSchedule?.bikeId ?? defaultBikeId)) ?? bikes[0];

  const [bikeId, setBikeId] = useState(initialBike?.id ?? '');
  const [title, setTitle] = useState(linkedSchedule?.title ?? '');
  const [category, setCategory] = useState<ServiceCategory>(
    linkedSchedule?.category ?? 'Engine Oil'
  );
  const [serviceType, setServiceType] = useState<ServiceType>('Routine Maintenance');
  const [serviceDate, setServiceDate] = useState(todayIsoDate());
  const [odometerAtService, setOdometerAtService] = useState(
    String(initialBike?.odometer ?? 0)
  );
  const [providerName, setProviderName] = useState('');
  const [technician, setTechnician] = useState('');
  const [cost, setCost] = useState('0');
  const [partsSummary, setPartsSummary] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState('0');
  const [notes, setNotes] = useState('');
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
      setError('Enter a service or repair title.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          bikeId,
          scheduleId: linkedSchedule?.id ?? '',
          serviceDate,
          odometerAtService: Number(odometerAtService) || 0,
          category,
          title,
          serviceType,
          providerName,
          technician,
          cost: Number(cost) || 0,
          partsSummary,
          notes,
          warrantyMonths: Number(warrantyMonths) || 0,
        },
        selectedBike,
        linkedSchedule ?? undefined
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save service record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Log Service Record"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="pt-3 sm:pt-0">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {linkedSchedule ? 'Complete Scheduled Service' : 'Log Service or Repair'}
              </h2>
              {linkedSchedule && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                  Logging will automatically reset next due reminder interval
                </p>
              )}
            </div>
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
              disabled={Boolean(linkedSchedule)}
              onChange={(e) => {
                setBikeId(e.target.value);
                const nextBike = bikes.find((b) => b.id === e.target.value);
                if (nextBike) setOdometerAtService(String(nextBike.odometer));
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-70"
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
              Work Performed / Title *
            </label>
            <input
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.recordTitleMax}
              placeholder="e.g., Synthetic Oil & Filter Change"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Service Type
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServiceType)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {SERVICE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Service Date
              </label>
              <input
                type="date"
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Odometer ({selectedBike?.unit ?? 'km'})
              </label>
              <input
                type="number"
                min={0}
                max={999999}
                value={odometerAtService}
                onChange={(e) => setOdometerAtService(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Shop / Provider
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.providerMax}
                placeholder="Home Garage or Dealership"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Technician
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.technicianMax}
                placeholder="Tech name or Owner"
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Total Cost ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100000}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Parts Warranty (Months)
              </label>
              <input
                type="number"
                min={0}
                max={120}
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Parts &amp; Fluids Used
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.partsMax}
              placeholder="e.g., Motul 7100 10W-40, OEM Filter, Crush Washer"
              value={partsSummary}
              onChange={(e) => setPartsSummary(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Technician Notes &amp; Torque Specs
            </label>
            <textarea
              rows={2}
              maxLength={BLUEPRINT_LIMITS.recordNotesMax}
              placeholder="Observations, torque values, inspection measurements..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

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
              {saving ? 'Syncing...' : 'Save Service Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
