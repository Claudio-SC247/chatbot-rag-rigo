/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

type FeedbackValue = 'useful' | 'not_useful' | null;

/**
 * Barra discreta de retroalimentación 👍/👎 para mensajes del asistente RIGO.
 * El estado se maneja localmente por instancia (por mensaje).
 */
export const MessageFeedback: React.FC = () => {
  const [feedback, setFeedback] = useState<FeedbackValue>(null);
  const [showThanks, setShowThanks] = useState(false);

  const handleFeedback = (value: 'useful' | 'not_useful') => {
    if (feedback !== null) return;
    setFeedback(value);
    setShowThanks(true);
    window.setTimeout(() => setShowThanks(false), 2500);
  };

  return (
    <div className="flex items-center gap-2 px-1 pt-0.5">
      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-0.5"
        role="group"
        aria-label="Calificar respuesta"
      >
        <button
          type="button"
          id="btn-feedback-useful"
          disabled={feedback !== null}
          onClick={() => handleFeedback('useful')}
          title="Útil"
          aria-pressed={feedback === 'useful'}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${
            feedback === 'useful'
              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
              : feedback !== null
              ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer border border-transparent'
          }`}
        >
          <ThumbsUp className="w-3 h-3" />
          <span>Útil</span>
        </button>
        <button
          type="button"
          id="btn-feedback-not-useful"
          disabled={feedback !== null}
          onClick={() => handleFeedback('not_useful')}
          title="No ayudó"
          aria-pressed={feedback === 'not_useful'}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${
            feedback === 'not_useful'
              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30'
              : feedback !== null
              ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer border border-transparent'
          }`}
        >
          <ThumbsDown className="w-3 h-3" />
          <span>No ayudó</span>
        </button>
      </div>

      {showThanks && (
        <span
          className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 animate-in fade-in duration-200"
          role="status"
        >
          ¡Gracias por tu retroalimentación!
        </span>
      )}
    </div>
  );
};
