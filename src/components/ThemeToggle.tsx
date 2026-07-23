/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      id="btn-theme-toggle"
      onClick={toggleTheme}
      title={isDark ? 'Cambiar a Tema Claro' : 'Cambiar a Tema Oscuro'}
      aria-label={isDark ? 'Cambiar a Tema Claro' : 'Cambiar a Tema Oscuro'}
      className="relative flex items-center justify-center p-2 rounded-xl transition-all duration-300 cursor-pointer border shadow-sm group active:scale-95 bg-white/10 hover:bg-white/20 border-white/20 text-white"
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        {isDark ? (
          <Sun className="w-5 h-5 text-amber-300 transition-all duration-300 transform group-hover:rotate-45" />
        ) : (
          <Moon className="w-5 h-5 text-cyan-200 transition-all duration-300 transform group-hover:-rotate-12" />
        )}
      </div>
      <span className="sr-only">
        {isDark ? 'Cambiar a Tema Claro' : 'Cambiar a Tema Oscuro'}
      </span>
      
      {/* Tooltip on hover */}
      <span className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-xl whitespace-nowrap z-50 border border-slate-700 pointer-events-none">
        {isDark ? '☀️ Cambiar a Tema Claro' : '🌙 Cambiar a Tema Oscuro'}
      </span>
    </button>
  );
};
