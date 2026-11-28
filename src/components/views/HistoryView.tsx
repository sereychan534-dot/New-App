import React, { useMemo, useState } from 'react';
import { FileDown, Plus, Search, Trash2 } from 'lucide-react';
import { FEATURE_ASSETS } from '../../lib/assets';
import { formatCurrency } from '../../lib/exportRecords';
import type { CurrencyCode, Motorcycle, ServiceRecord, ServiceType } from '../../types/moto';
import { FeatureImage } from '../FeatureImage';

interface HistoryViewProps {
  bikes: Motorcycle[];
  selectedBikeId: string | 'all';
  onSelectBikeFilter: (id: string | 'all') => void;
  records: ServiceRecord[];
  currency: CurrencyCode;
  onAddRecord: () => void;
  onDeleteRecord: (recordId: string) => Promise<void>;
  onGoToExport: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  bikes,
  selectedBikeId,
  onSelectBikeFilter,
  records,
  currency,
  onAddRecord,
  onDeleteRecord,
  onGoToExport,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ServiceType>('all');
  const repairAsset = FEATURE_ASSETS[1];

  const bikeMap = useMemo(() => new Map(bikes.map((b) => [b.id, b])), [bikes]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return records.filter((rec) => {
      if (selectedBikeId !== 'all' && rec.bikeId !== selectedBikeId) return false;
      if (typeFilter !== 'all' && rec.serviceType !== typeFilter) return false;
      if (!q) return true;
      const bike = bikeMap.get(rec.bikeId);
      const haystack = [
        rec.title,
        rec.category,
        rec.partsSummary,
        rec.providerName,
        rec.technician,
        rec.notes,
        bike?.make ?? '',
        bike?.model ?? '',
        bike?.nickname ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [records, selectedBikeId, typeFilter, searchTerm, bikeMap]);

  const totalFilteredCost = filtered.reduce((sum, r) => sum + (r.cost || 0), 0);

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Feature Visual Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              Cloud-Synced Repair Ledger
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              Repair &amp; Service History
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every shop invoice, parts replacement, and home garage service syncs instantly across your iPhone, Android, and desktop—ready to verify ownership or export.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onAddRecord}
              className="cursor-pointer min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold px-4 py-2.5 hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Log Repair / Service
            </button>
            <button
              type="button"
              onClick={onGoToExport}
              className="cursor-pointer min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Export Service Records
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[180px]">
          <FeatureImage
            src={repairAsset.image}
            alt={repairAsset.alt}
            fallbackTitle={repairAsset.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 flex flex-col justify-end">
            <p className="text-xs text-slate-300">Filtered Spend ({currency})</p>
            <p className="text-2xl font-bold font-mono-tabular text-white">
              {formatCurrency(totalFilteredCost, currency)}
            </p>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search parts, shops, oil weight, or repairs..."
            aria-label="Search service history"
            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141922] pl-10 pr-4 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | ServiceType)}
            aria-label="Filter by service type"
            className="cursor-pointer min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141922] px-3.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="all">All Service Types</option>
            <option value="Routine Maintenance">Routine Maintenance</option>
            <option value="Repair">Repair</option>
            <option value="Inspection">Inspection</option>
            <option value="Upgrade">Upgrade</option>
          </select>

          {bikes.length > 1 && (
            <select
              value={selectedBikeId}
              onChange={(e) => onSelectBikeFilter(e.target.value)}
              aria-label="Filter records by motorcycle"
              className="cursor-pointer min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141922] px-3.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Motorcycles</option>
              {bikes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nickname}
                </option>
              ))}
            </select>
          )}
        </div>
      </section>

      {/* Records List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-8 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No matching service records found.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Log a repair, tire change, or routine inspection to build your bike&apos;s verified service ledger.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rec) => {
            const bike = bikeMap.get(rec.bikeId);
            const unit = bike?.unit ?? 'km';
            return (
              <article
                key={rec.id}
                className="rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-200">
                        {rec.serviceDate}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {rec.odometerAtService.toLocaleString()} {unit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.serviceType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.category}</span>
                      {bike && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {bike.year} {bike.make} {bike.model}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {rec.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="text-base font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
                      {formatCurrency(rec.cost, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void onDeleteRecord(rec.id)}
                      className="cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      aria-label={`Delete service record ${rec.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {(rec.partsSummary || rec.providerName || rec.notes || rec.warrantyMonths > 0) && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    {rec.partsSummary && (
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 block">Parts &amp; Fluids</span>
                        <span>{rec.partsSummary}</span>
                      </div>
                    )}
                    {(rec.providerName || rec.technician) && (
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 block">Service Provider</span>
                        <span>
                          {rec.providerName || 'Owner DIY'}
                          {rec.technician ? ` · Tech: ${rec.technician}` : ''}
                          {rec.warrantyMonths > 0 ? ` · ${rec.warrantyMonths}mo warranty` : ''}
                        </span>
                      </div>
                    )}
                    {rec.notes && (
                      <div className="sm:col-span-2">
                        <span className="text-slate-400 dark:text-slate-500 block">Notes</span>
                        <span>{rec.notes}</span>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
