import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { BIKE_PRESETS, BLUEPRINT_LIMITS } from '../../lib/validation';
import type { BikePreset, Motorcycle, UnitSystem } from '../../types/moto';

interface BikeFormModalProps {
  initialBike?: Motorcycle | null;
  defaultUnit: UnitSystem;
  onClose: () => void;
  onSave: (
    data: {
      nickname: string;
      make: string;
      model: string;
      year: number;
      vin: string;
      licensePlate: string;
      engineCc: number;
      odometer: number;
      unit: UnitSystem;
      photoPreset: BikePreset;
      notes: string;
    },
    autoCreateSchedules: boolean
  ) => Promise<void>;
  onDelete?: (bike: Motorcycle) => Promise<void>;
}

export const BikeFormModal: React.FC<BikeFormModalProps> = ({
  initialBike,
  defaultUnit,
  onClose,
  onSave,
  onDelete,
}) => {
  const [nickname, setNickname] = useState(initialBike?.nickname ?? '');
  const [make, setMake] = useState(initialBike?.make ?? '');
  const [model, setModel] = useState(initialBike?.model ?? '');
  const [year, setYear] = useState(String(initialBike?.year ?? new Date().getFullYear()));
  const [engineCc, setEngineCc] = useState(String(initialBike?.engineCc ?? 650));
  const [odometer, setOdometer] = useState(String(initialBike?.odometer ?? 0));
  const [unit, setUnit] = useState<UnitSystem>(initialBike?.unit ?? defaultUnit);
  const [vin, setVin] = useState(initialBike?.vin ?? '');
  const [licensePlate, setLicensePlate] = useState(initialBike?.licensePlate ?? '');
  const [photoPreset, setPhotoPreset] = useState<BikePreset>(initialBike?.photoPreset ?? 'sport');
  const [notes, setNotes] = useState(initialBike?.notes ?? '');
  const [autoSchedules, setAutoSchedules] = useState(!initialBike);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !make.trim() || !model.trim()) {
      setError('Please enter a nickname, make, and model.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          nickname,
          make,
          model,
          year: Number(year) || new Date().getFullYear(),
          vin,
          licensePlate,
          engineCc: Number(engineCc) || 650,
          odometer: Number(odometer) || 0,
          unit,
          photoPreset,
          notes,
        },
        autoSchedules
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save motorcycle.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={initialBike ? 'Edit Motorcycle' : 'Add Motorcycle'}
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="pt-3 sm:pt-0">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {initialBike ? 'Edit Motorcycle Profile' : 'Add Motorcycle to Garage'}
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
              Garage Nickname *
            </label>
            <input
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.nicknameMax}
              placeholder="e.g., Canyon Runner"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Make *
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.makeMax}
                placeholder="Yamaha"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Model *
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.modelMax}
                placeholder="MT-09 SP"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Year
              </label>
              <input
                type="number"
                min={1950}
                max={2035}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Engine (cc)
              </label>
              <input
                type="number"
                min={49}
                max={3500}
                value={engineCc}
                onChange={(e) => setEngineCc(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Category
              </label>
              <select
                value={photoPreset}
                onChange={(e) => setPhotoPreset(e.target.value as BikePreset)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {BIKE_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Current Odometer
              </label>
              <input
                type="number"
                min={0}
                max={999999}
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitSystem)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="km">km</option>
                <option value="mi">mi</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                VIN / Frame Number
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.vinMax}
                placeholder="Optional for PDF records"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular uppercase text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                License Plate
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.plateMax}
                placeholder="Optional"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono-tabular uppercase text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Setup &amp; Spec Notes
            </label>
            <textarea
              rows={2}
              maxLength={BLUEPRINT_LIMITS.bikeNotesMax}
              placeholder="Oil weight, tire PSI specs, suspension settings..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {!initialBike && (
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSchedules}
                onChange={(e) => setAutoSchedules(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-amber-500"
              />
              <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-slate-100 block">
                  Auto-create 5 factory maintenance intervals
                </strong>
                Sets up oil change, chain care, brake fluid, tire check, and valve inspection alerts automatically.
              </span>
            </label>
          )}

          {initialBike && onDelete && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[44px] inline-flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove motorcycle and its records
                </button>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-3">
                  <span className="text-xs text-rose-700 dark:text-rose-300">
                    Delete bike, schedules, and history permanently?
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        setSaving(true);
                        await onDelete(initialBike);
                        onClose();
                      }}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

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
              {saving ? 'Syncing...' : initialBike ? 'Save Changes' : 'Add Motorcycle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
