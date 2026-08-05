/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { X, QrCode, Copy, Download, Check, MapPin, BookOpen, User, Calendar, FileText, Smartphone, Map } from 'lucide-react';
import { BookDoc } from '../types';
import { BookStatusBadge } from './BookStatusBadge';

interface QRModalProps {
  book: BookDoc | null;
  isOpen: boolean;
  onClose: () => void;
  lastRigoSummary?: string;
}

export const QRModal: React.FC<QRModalProps> = ({ book, isOpen, onClose, lastRigoSummary }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  if (!isOpen || !book) return null;

  // Use dynamic last RIGO chat summary if available, fallback to book summary
  const cleanSummary = (lastRigoSummary && lastRigoSummary.trim().length > 0)
    ? lastRigoSummary.replace(/^(📍|📚|✨|🔍|\*)+/g, '').trim()
    : book.rigoSummary;

  const tagCode = book.location.tagCode || `P${book.location.pasillo}-E${book.location.estante.replace(/[^a-zA-Z0-9]/g, '').slice(-1).toUpperCase()}`;
  const locationLabel =
    book.location.display ||
    (book.location.pasillo > 0
      ? `Pasillo ${book.location.pasillo}, ${book.location.estante}`
      : book.location.estante);
  const croquisMarker = {
    1: { left: '6%', top: '42%' },
    2: { left: '50%', top: '8%' },
    3: { left: '90%', top: '42%' }
  }[book.location.pasillo] || { left: '50%', top: '50%' };

  // Exact template required for QR & Clipboard (Strict UTF-8 text)
  const encodedText = [
    `Universidad Nacional de Arte "Ignacio Merino" - Piura`,
    `----------------------------------------`,
    `Título: ${book.title}`,
    `Autor: ${book.author}`,
    `Categoría: ${book.category}`,
    `Año: ${book.year}`,
    `Ubicación: ${locationLabel} [${tagCode}]`,
    `Código: ${book.id}`,
    `SÍNTESIS RIGO: ${cleanSummary}`
  ].join('\n');

  const handleCopyCard = async () => {
    try {
      await navigator.clipboard.writeText(encodedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar al portapapeles:', err);
    }
  };

  const handleDownloadQR = () => {
    setDownloading(true);
    try {
      const canvas = qrCanvasRef.current;
      if (!canvas) {
        throw new Error('Canvas QR local no disponible');
      }
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `QR-Ficha-${book.id}-${book.title.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error al descargar QR local:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-900 dark:text-slate-100 transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Ficha Móvil & Código QR</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                  {book.id}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Escanea desde tu smartphone para llevar la ubicación física y resumen a la sala de lectura
              </p>
            </div>
          </div>
          <button
            id="btn-close-qr-modal"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            {/* QR Code Column — 100% local (qrcode.react), sin APIs externas */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
              {/* Pure white background wrapper MUST be preserved for QR scanners */}
              <div className="relative group p-3 bg-white rounded-xl shadow-lg border-2 border-slate-300 mb-3">
                <QRCodeCanvas
                  ref={qrCanvasRef}
                  value={encodedText}
                  size={176}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#002147"
                  marginSize={1}
                  title={`Código QR para ${book.title}`}
                  className="rounded bg-white"
                />
              </div>
              <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-center gap-1 font-semibold">
                <QrCode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Format: QR-Code ISO 18004 · Local</span>
              </p>
              <div className="mt-2 text-[10px] text-slate-500 dark:text-slate-500">
                Compatible con la App de Biblioteca UNA Piura
              </div>
            </div>

            {/* Encoded Card Preview Column */}
            <div className="md:col-span-7 space-y-3.5">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {book.title}
                  </h4>
                  <span className="shrink-0 px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 rounded">
                    {book.category}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <BookStatusBadge status={book.status} returnTime={book.returnTime} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span className="truncate">{book.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Año: {book.year}</span>
                  </div>
                </div>

                <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
                  <MapPin className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 animate-pulse" />
                  <div>
                    <span className="font-bold">Ubicación Física:</span> {locationLabel}
                    {book.location.section && ` (${book.location.section})`}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Síntesis Redactada por RIGO:</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800/60">
                    "{cleanSummary}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <Map className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Ubicación en croquis 2D:</span>
                  </div>
                  <div className="relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white">
                    <img src="/Croquis.png" alt="Croquis 2D de la Biblioteca RIGO" className="w-full h-auto block" />
                    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={croquisMarker}>
                      <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white border-2 border-white shadow-lg">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-60" />
                        <MapPin className="relative w-4 h-4 fill-current" />
                      </span>
                      <span className="absolute left-1/2 top-7 -translate-x-1/2 whitespace-nowrap rounded bg-rose-700 px-1.5 py-0.5 text-[9px] font-bold text-white shadow">{tagCode}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Biblioteca Central UNA Piura • Sala de Lectura</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-copy-card-info"
              onClick={handleCopyCard}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                copied
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md'
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>¡Ficha Copiada!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>Copiar Ficha</span>
                </>
              )}
            </button>

            <button
              id="btn-download-qr-image"
              onClick={handleDownloadQR}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-950/50"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? 'Descargando...' : 'Descargar QR'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
