/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sliders, X, RotateCcw, Filter } from 'lucide-react';
import { SearchFilters, BookCategory } from '../types';

interface AdvancedSearchFiltersProps {
  isOpen: boolean;
  onToggle: () => void;
  filters: SearchFilters;
  onFilterChange: (updated: Partial<SearchFilters>) => void;
  onReset: () => void;
  activeCount: number;
}

const CATEGORIES: BookCategory[] = [
  'Todas',
  'Talleres y Plástica',
  'Biografías',
  'Tesis',
  'Pintura Piurana',
  'Artesanías y Folclore',
  'Escultura',
  'Historia Regional',
  'Cerámica'
];

const PASILLOS = [
  'Todos',
  'Pasillo 1',
  'Pasillo 2',
  'Pasillo 3'
];

export const AdvancedSearchFilters: React.FC<AdvancedSearchFiltersProps> = ({
  isOpen,
  onToggle,
  filters,
  onFilterChange,
  onReset,
  activeCount
}) => {
  return (
    <div className="w-full">
      {/* Toggle Button & Active Badges Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
        <button
          type="button"
          id="btn-toggle-advanced-filters"
          onClick={onToggle}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
            isOpen || activeCount > 0
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/40 shadow-sm'
              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700/80'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Filtros Avanzados</span>
          {activeCount > 0 && (
            <span className="ml-1 bg-emerald-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {activeCount}
            </span>
          )}
        </button>

        {/* Active Filter Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.category !== 'Todas' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">Cat:</span> {filters.category}
              <button
                id="btn-remove-cat-filter"
                onClick={() => onFilterChange({ category: 'Todas' })}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.pasillo !== 'Todos' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">Ubicación:</span> {filters.pasillo}
              <button
                id="btn-remove-pasillo-filter"
                onClick={() => onFilterChange({ pasillo: 'Todos' })}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {(filters.yearStart > 1950 || filters.yearEnd < 2026) && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">Año:</span> {filters.yearStart} - {filters.yearEnd}
              <button
                id="btn-remove-year-filter"
                onClick={() => onFilterChange({ yearStart: 1950, yearEnd: 2026 })}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {activeCount > 0 && (
            <button
              id="btn-reset-all-filters"
              onClick={onReset}
              className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 ml-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Limpiar todos
            </button>
          )}
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {isOpen && (
        <div className="mt-3 p-4 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Parámetros de Búsqueda Vectorial (ChromaDB)
              </h4>
            </div>
            <button
              id="btn-close-filter-panel"
              onClick={onToggle}
              className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Categoría */}
            <div>
              <label htmlFor="filter-category" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Categoría Temática
              </label>
              <select
                id="filter-category"
                value={filters.category}
                onChange={(e) => onFilterChange({ category: e.target.value as BookCategory })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Ubicación / Pasillo */}
            <div>
              <label htmlFor="filter-pasillo" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Pasillo / Ubicación Física
              </label>
              <select
                id="filter-pasillo"
                value={filters.pasillo}
                onChange={(e) => onFilterChange({ pasillo: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              >
                {PASILLOS.map((pas) => (
                  <option key={pas} value={pas}>
                    {pas}
                  </option>
                ))}
              </select>
            </div>

            {/* Rango de Años */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Año de Publicación
                </label>
                <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {filters.yearStart} — {filters.yearEnd}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <input
                    type="number"
                    id="input-year-start"
                    min="1950"
                    max={filters.yearEnd}
                    value={filters.yearStart}
                    onChange={(e) => onFilterChange({ yearStart: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                    placeholder="Desde"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    id="input-year-end"
                    min={filters.yearStart}
                    max="2026"
                    value={filters.yearEnd}
                    onChange={(e) => onFilterChange({ yearEnd: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                    placeholder="Hasta"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
