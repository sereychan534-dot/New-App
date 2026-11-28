import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { findCurrency, WORLD_CURRENCIES } from '../lib/currencies';

interface CurrencySelectorProps {
  value: string;
  onChange: (currencyCode: string) => void;
  compact?: boolean;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = findCurrency(value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_CURRENCIES;
    return WORLD_CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.countries.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`cursor-pointer min-h-[42px] w-full flex items-center justify-between gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-left text-xs font-medium text-slate-900 dark:text-slate-100 hover:border-amber-500 transition-colors ${
          compact ? '' : 'py-2'
        }`}
        aria-label="Select world currency"
      >
        <span className="truncate flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="font-mono-tabular font-semibold">{selected.code}</span>
          <span className="text-slate-500 dark:text-slate-400">({selected.symbol})</span>
          {!compact && (
            <span className="text-slate-600 dark:text-slate-300 truncate">
              · {selected.name}
            </span>
          )}
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Select Currency"
        >
          <div className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="pt-3 sm:pt-0">
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden" />
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Select World Currency
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {WORLD_CURRENCIES.length} currencies including Cambodian Riel (KHR)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close currency picker"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search country, currency, or code (e.g., Cambodia, Riel, KHR, USD)..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['KHR', 'USD', 'EUR', 'GBP', 'THB', 'VND', 'JPY', 'SGD'].map((quickCode) => {
                  const active = selected.code === quickCode;
                  return (
                    <button
                      key={quickCode}
                      type="button"
                      onClick={() => {
                        onChange(quickCode);
                        setOpen(false);
                      }}
                      className={`cursor-pointer min-h-[34px] px-3 rounded-lg text-xs font-mono-tabular font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {quickCode}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching currency found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item) => {
                  const isSelected = item.code === selected.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        onChange(item.code);
                        setOpen(false);
                      }}
                      className="cursor-pointer w-full min-h-[54px] px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-900/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-bold text-amber-600 dark:text-amber-400">
                            {item.code}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {item.name}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            ({item.symbol})
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.countries}
                        </p>
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
