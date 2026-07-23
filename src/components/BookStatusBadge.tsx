/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookStatus } from '../types';
import { CheckCircle2, Clock, Bookmark, AlertCircle } from 'lucide-react';

interface BookStatusBadgeProps {
  status?: BookStatus;
  returnTime?: string;
  size?: 'sm' | 'md' | 'lg';
  showDetail?: boolean;
}

export const BookStatusBadge: React.FC<BookStatusBadgeProps> = ({
  status = 'available',
  returnTime,
  size = 'md',
  showDetail = true
}) => {
  switch (status) {
    case 'available':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-extrabold rounded-lg border transition-all ${
            size === 'sm'
              ? 'text-[10px] px-2 py-0.5'
              : size === 'lg'
              ? 'text-xs px-3.5 py-1.5'
              : 'text-[11px] px-2.5 py-1'
          } bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-sm`}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>🟢 Disponible en Estante</span>
        </span>
      );

    case 'in_use':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-extrabold rounded-lg border transition-all ${
            size === 'sm'
              ? 'text-[10px] px-2 py-0.5'
              : size === 'lg'
              ? 'text-xs px-3.5 py-1.5'
              : 'text-[11px] px-2.5 py-1'
          } bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-sm`}
        >
          <Clock className="w-3 h-3 text-amber-400 shrink-0" />
          <span>
            🟡 En Uso en Sala
            {showDetail && returnTime ? ` (Devolución: ${returnTime})` : ''}
          </span>
        </span>
      );

    case 'reserved':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-extrabold rounded-lg border transition-all ${
            size === 'sm'
              ? 'text-[10px] px-2 py-0.5'
              : size === 'lg'
              ? 'text-xs px-3.5 py-1.5'
              : 'text-[11px] px-2.5 py-1'
          } bg-rose-500/15 text-rose-300 border-rose-500/30 shadow-sm`}
        >
          <Bookmark className="w-3 h-3 text-rose-400 shrink-0" />
          <span>
            🔴 Reservado
            {showDetail && returnTime ? ` (${returnTime})` : ''}
          </span>
        </span>
      );

    default:
      return null;
  }
};
