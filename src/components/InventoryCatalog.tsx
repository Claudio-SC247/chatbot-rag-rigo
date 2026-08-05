/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Library } from 'lucide-react';
import { MOCK_INVENTORY } from '../data/mockInventory';
import { InventoryItem } from '../types';

const AvailabilityBadge: React.FC<{ availability: InventoryItem['availability'] }> = ({ availability }) => {
  if (availability === 'available') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
        </span>
        Disponible
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 whitespace-nowrap">
      <span className="inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
      En Consulta / Préstamo
    </span>
  );
};

/**
 * MVP: Inventario de Libros y Tesis — tabla filtrable para el panel de administración.
 */
export const InventoryCatalog: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('es-PE');
    if (!q) return MOCK_INVENTORY;
    return MOCK_INVENTORY.filter(
      (item) =>
        item.code.toLocaleLowerCase('es-PE').includes(q) ||
        item.title.toLocaleLowerCase('es-PE').includes(q) ||
        item.author.toLocaleLowerCase('es-PE').includes(q)
    );
  }, [query]);

  const stats = useMemo(() => {
    const available = MOCK_INVENTORY.filter((i) => i.availability === 'available').length;
    const loan = MOCK_INVENTORY.length - available;
    return { total: MOCK_INVENTORY.length, available, loan };
  }, []);

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#002147] text-white flex items-center justify-center shrink-0 border-2 border-[#B02A3E]">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Inventario de Libros y Tesis
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Catálogo físico UNA Piura — Talleres (750.xx), Biografías (BIOG.) y Tesis (TESIS-xx)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              {stats.total} registros
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-semibold">
              {stats.available} disponibles
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 font-semibold">
              {stats.loan} en consulta
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="search"
            id="input-inventory-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título, autor o código (ej. 750.01, BIOG. 01, TESIS-01)…"
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-sm"
          />
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead className="bg-slate-50 dark:bg-slate-900/80 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Código</th>
                  <th className="px-5 py-3.5">Título</th>
                  <th className="px-5 py-3.5">Autor</th>
                  <th className="px-5 py-3.5">Año</th>
                  <th className="px-5 py-3.5">Ubicación</th>
                  <th className="px-5 py-3.5 text-center">Cantidad</th>
                  <th className="px-5 py-3.5">Disponibilidad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">
                      <BookOpen className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                      No se encontraron registros para &ldquo;{query}&rdquo;
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr
                      key={item.code}
                      className="text-xs hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                          {item.code}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200 max-w-xs">
                        {item.title}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">{item.author}</td>
                      <td className="px-5 py-3.5 text-slate-500 font-mono">{item.year}</td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {item.location}
                      </td>
                      <td className="px-5 py-3.5 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {item.quantity}
                      </td>
                      <td className="px-5 py-3.5">
                        <AvailabilityBadge availability={item.availability} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 flex justify-between items-center">
            <span>
              Mostrando {filtered.length} de {MOCK_INVENTORY.length} registros
            </span>
            <span className="font-medium">MVP · Datos de demostración locales</span>
          </div>
        </div>
      </div>
    </div>
  );
};
