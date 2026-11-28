import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeSwitchProps {
  darkMode: boolean;
  onToggle: () => void;
  id?: string;
}

export const ThemeSwitch: React.FC<ThemeSwitchProps> = ({ darkMode, onToggle, id }) => {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={darkMode}
      aria-label={`Dark theme ${darkMode ? 'ON' : 'OFF'}`}
      onClick={onToggle}
      className="cursor-pointer min-h-[44px] inline-flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 hover:border-amber-500/70 transition-colors shrink-0"
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
        {darkMode ? (
          <Moon className="w-3.5 h-3.5 text-amber-400" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-600" />
        )}
        <span className="font-mono-tabular">{darkMode ? 'ON' : 'OFF'}</span>
      </span>

      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
          darkMode ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            darkMode ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
};
