/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  MapPin, Compass, ZoomIn, ZoomOut, RotateCcw, Maximize2, X, 
  Server, Shield, Cpu, Wifi, Info, Sparkles, Layers, BookOpen, CheckCircle2
} from 'lucide-react';

interface LibraryCroquisViewerProps {
  highlightPasillo?: number | null;
  highlightEstante?: string | null;
  onSelectShelf: (pasillo: number, estante: string, category: string) => void;
  selectedShelfTag?: string | null;
}

export interface ShelfDef {
  pasillo: number;
  estante: string;
  code: string;
  title: string;
  category: string;
  description: string;
  bookCount: number;
}

export const SHELVES_DATA: ShelfDef[] = [
  {
    pasillo: 2,
    estante: 'Estante A',
    code: 'P2-EA',
    title: 'P2-EA: Pintura Piurana S. XIX-XX',
    category: 'Pintura Piurana',
    description: 'Pintores Piuranos, bocetos y óleo del siglo XIX al XX',
    bookCount: 115
  },
  {
    pasillo: 2,
    estante: 'Estante B',
    code: 'P2-EB',
    title: 'P2-EB: Colección Ignacio Merino',
    category: 'Pintura Piurana',
    description: 'Colección Especial Ignacio Merino, grabados y bocetos restaurados',
    bookCount: 86
  },
  {
    pasillo: 1,
    estante: 'Estante A',
    code: 'P1-EA',
    title: 'P1-EA: Cerámica de Chulucanas',
    category: 'Artesanías y Folclore',
    description: 'Cerámica de Chulucanas, Simbilá y Alfarería de origen Tallán',
    bookCount: 142
  },
  {
    pasillo: 1,
    estante: 'Estante B',
    code: 'P1-EB',
    title: 'P1-EB: Filigrana & Sombreros Toquilla',
    category: 'Artesanías y Folclore',
    description: 'Filigrana de Catacaos, Tejidos de Paja Toquilla y folclore regional',
    bookCount: 98
  },
  {
    pasillo: 3,
    estante: 'Estante A',
    code: 'P3-EA',
    title: 'P3-EA: Escultura Virreinal & Retablos',
    category: 'Escultura Virreinal',
    description: 'Escultura Virreinal, Retablos barrocos y Tallados en madera',
    bookCount: 74
  },
  {
    pasillo: 3,
    estante: 'Estante B',
    code: 'P3-EB',
    title: 'P3-EB: Historia Regional & Archivo',
    category: 'Historia Regional',
    description: 'Historia Regional de Piura, manuscritos y Archivo Documental',
    bookCount: 130
  }
];

export const LibraryCroquisViewer: React.FC<LibraryCroquisViewerProps> = ({
  highlightPasillo,
  highlightEstante,
  onSelectShelf,
  selectedShelfTag
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeFilterPasillo, setActiveFilterPasillo] = useState<number | 'todos'>('todos');

  // Check if a specific shelf is highlighted by RIGO query
  const isShelfHighlighted = (pasillo: number, estante: string) => {
    if (!highlightPasillo) return false;
    if (highlightPasillo !== pasillo) return false;
    if (!highlightEstante) return true;
    const normH = highlightEstante.toLowerCase().trim();
    const normE = estante.toLowerCase().trim();
    return normE.includes(normH) || normH.includes(normE) || (normH.includes('2') && normE.includes('b'));
  };

  const activeShelfFound = SHELVES_DATA.find(s => isShelfHighlighted(s.pasillo, s.estante));

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 2.25));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* 1. HEADER BAR */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#002147] border border-[#B02A3E]/50 flex items-center justify-center text-emerald-400 shrink-0 shadow-md">
            <Compass className="w-5 h-5 animate-spin-slow text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                Plano Arquitectónico y Red LAN — Sala de Lectura UNA Piura
              </h3>
              <span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                CROQUIS OFICIAL 3D
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Servidor RIGO Local + 3 Equipos Clientes en Red Local LAN (Sin Internet)
            </p>
          </div>
        </div>

        {/* Toolbar Action Buttons */}
        <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-300 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={handleZoomOut}
              title="Disminuir Zoom"
              className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-900 cursor-pointer transition-colors"
            >
              <ZoomOut size={16} />
            </button>
            <span className="font-mono text-[11px] px-2 font-bold text-emerald-600 dark:text-emerald-400 min-w-[42px] text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              title="Aumentar Zoom"
              className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-900 cursor-pointer transition-colors"
            >
              <ZoomIn size={16} />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              title="Restablecer Zoom"
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-900 cursor-pointer transition-colors"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#002147] hover:bg-[#002b5c] text-white text-xs font-bold rounded-xl border border-blue-900/50 shadow-md transition-all cursor-pointer"
          >
            <Maximize2 size={14} className="text-emerald-400" />
            <span className="hidden sm:inline">Agrandar Croquis</span>
          </button>
        </div>
      </div>

      {/* 2. RIGO LOCATION HIGHLIGHT BANNER */}
      {activeShelfFound ? (
        <div className="bg-rose-950/80 border-2 border-rose-500 p-3.5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-rose-100 shadow-xl animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3.5 w-3.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
            </span>
            <div>
              <span className="font-bold text-white flex items-center gap-1.5 text-xs sm:text-sm">
                <MapPin size={16} className="text-rose-400 fill-rose-400 shrink-0" />
                <span>Ubicación Localizada en el Croquis:</span>
                <span className="bg-rose-500 text-slate-950 font-black font-mono px-2 py-0.5 rounded shadow-sm text-xs">
                  {activeShelfFound.code}
                </span>
              </span>
              <p className="text-rose-200 text-[11px] mt-0.5 font-medium">
                Pasillo {activeShelfFound.pasillo}, {activeShelfFound.estante} — {activeShelfFound.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectShelf(activeShelfFound.pasillo, activeShelfFound.estante, activeShelfFound.category)}
            className="w-full sm:w-auto bg-rose-500 hover:bg-rose-400 text-slate-950 font-black px-3.5 py-1.5 rounded-lg transition-all text-xs shrink-0 cursor-pointer shadow-md text-center"
          >
            Ver Libros Aquí ➔
          </button>
        </div>
      ) : (
        <div className="bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Selecciona un Pasillo o Estante en los accesos del Croquis para explorar los volúmenes físicos.</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 hidden md:inline">Plano Interactivo Activo</span>
        </div>
      )}

      {/* 3. PASILLO FILTER SELECTOR TABS */}
      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-300 dark:border-slate-800 text-xs overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveFilterPasillo('todos')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeFilterPasillo === 'todos'
              ? 'bg-emerald-500 text-slate-950 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
          }`}
        >
          Ver Todo
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveFilterPasillo(2);
            onSelectShelf(2, 'Estante B', 'Pintura Piurana');
          }}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilterPasillo === 2
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Pasillo 2 (Pintura Piurana)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveFilterPasillo(1);
            onSelectShelf(1, 'Estante A', 'Artesanías y Folclore');
          }}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilterPasillo === 1
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span>Pasillo 1 (Artesanías)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveFilterPasillo(3);
            onSelectShelf(3, 'Estante A', 'Escultura Virreinal');
          }}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilterPasillo === 3
              ? 'bg-purple-500 text-slate-950 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-purple-400" />
          <span>Pasillo 3 (Escultura)</span>
        </button>
      </div>

      {/* 4. MAIN CROQUIS 3D IMAGE CANVAS WITH INTERACTIVE OVERLAYS */}
      <div className="relative w-full bg-[#030712] rounded-2xl border-4 border-slate-800 p-2 sm:p-4 overflow-hidden min-h-[480px] shadow-inner flex items-center justify-center">
        
        {/* Scalable Container for 3D Image */}
        <div 
          className="relative transition-transform duration-300 ease-out w-full max-w-5xl"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
        >
          {/* Official Croquis 3D Image */}
          <div className="relative rounded-xl overflow-hidden shadow-2xl border border-slate-800 group">
            <img 
              src="/Croquis_2.png" 
              alt="Croquis de la Biblioteca - RIGO UNA Piura"
              className="w-full h-auto object-cover block rounded-xl min-h-[380px]"
              onError={(e) => {
                // Fallback to croquis_2.png or generated asset
                const target = e.currentTarget;
                if (!target.getAttribute('data-retried')) {
                  target.setAttribute('data-retried', 'true');
                  target.src = '/croquis_2.png';
                }
              }}
            />

            {/* OVERLAY HOTSPOT 1: PARED SUPERIOR - PASILLO 2 (Pintura Piurana) */}
            <div className="absolute top-[3%] left-[18%] right-[28%] flex justify-center pointer-events-auto">
              <button
                type="button"
                onClick={() => onSelectShelf(2, 'Estante B', 'Pintura Piurana')}
                className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black font-mono transition-all shadow-xl cursor-pointer border-2 flex items-center gap-1.5 ${
                  highlightPasillo === 2
                    ? 'bg-rose-600 text-white border-white ring-4 ring-rose-500/60 scale-105 animate-bounce'
                    : 'bg-amber-500/90 hover:bg-amber-400 text-slate-950 border-amber-300'
                }`}
              >
                <MapPin size={13} className="shrink-0" />
                <span>📍 PASILLO 2: Pintura Piurana & Ignacio Merino</span>
              </button>
            </div>

            {/* OVERLAY HOTSPOT 2: PARED IZQUIERDA - PASILLO 1 (Artesanías) */}
            <div className="absolute top-[35%] left-[2%] pointer-events-auto">
              <button
                type="button"
                onClick={() => onSelectShelf(1, 'Estante A', 'Artesanías y Folclore')}
                className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black font-mono transition-all shadow-xl cursor-pointer border-2 flex items-center gap-1 ${
                  highlightPasillo === 1
                    ? 'bg-rose-600 text-white border-white ring-4 ring-rose-500/60 scale-105 animate-bounce'
                    : 'bg-cyan-500/90 hover:bg-cyan-400 text-slate-950 border-cyan-300'
                }`}
              >
                <MapPin size={12} className="shrink-0" />
                <span>📍 PASILLO 1: Artesanías</span>
              </button>
            </div>

            {/* OVERLAY HOTSPOT 3: PARED DERECHA - PASILLO 3 (Escultura) */}
            <div className="absolute top-[35%] right-[22%] pointer-events-auto">
              <button
                type="button"
                onClick={() => onSelectShelf(3, 'Estante A', 'Escultura Virreinal')}
                className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black font-mono transition-all shadow-xl cursor-pointer border-2 flex items-center gap-1 ${
                  highlightPasillo === 3
                    ? 'bg-rose-600 text-white border-white ring-4 ring-rose-500/60 scale-105 animate-bounce'
                    : 'bg-purple-500/90 hover:bg-purple-400 text-slate-950 border-purple-300'
                }`}
              >
                <MapPin size={12} className="shrink-0" />
                <span>📍 PASILLO 3: Escultura</span>
              </button>
            </div>

            {/* OVERLAY HOTSPOT 4: SERVIDOR RIGO & SWITCH */}
            <div className="absolute top-[4%] right-[2%] pointer-events-none hidden sm:block">
              <div className="bg-slate-950/90 border border-emerald-500/80 text-emerald-300 text-[9px] font-mono font-bold px-2 py-1 rounded shadow-lg flex items-center gap-1">
                <Server size={11} className="text-emerald-400" />
                <span>SERVIDOR RIGO LAN</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* 5. QUICK INTERACTIVE SHELVES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {SHELVES_DATA.map((shelf) => {
          const isH = isShelfHighlighted(shelf.pasillo, shelf.estante);
          const isSel = selectedShelfTag === shelf.code;
          return (
            <div
              key={shelf.code}
              onClick={() => onSelectShelf(shelf.pasillo, shelf.estante, shelf.category)}
              className={`p-3 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                isH
                  ? 'bg-rose-950/90 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.5)] ring-2 ring-rose-500/40'
                  : isSel
                  ? 'bg-amber-950/80 border-amber-400'
                  : 'bg-slate-950 hover:bg-slate-800/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`font-mono font-extrabold text-xs ${
                  shelf.pasillo === 2 ? 'text-amber-400' : shelf.pasillo === 1 ? 'text-cyan-400' : 'text-purple-400'
                }`}>
                  {shelf.code}
                </span>
                <span className="text-[10px] bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded font-mono border border-slate-800">
                  {shelf.bookCount} docs
                </span>
              </div>
              <h5 className="text-xs font-bold text-slate-100 line-clamp-1">{shelf.title}</h5>
              <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{shelf.description}</p>
            </div>
          );
        })}
      </div>

      {/* 6. EXPANDED FULLSCREEN CROQUIS MODAL */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md p-4 flex flex-col animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <Compass className="w-6 h-6 text-emerald-400" />
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  Plano Arquitectónico y Red LAN — Sala de Lectura UNA Piura
                </h2>
                <p className="text-xs text-slate-400">Croquis oficial 3D en alta resolución</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer border border-slate-700 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <img 
              src="/Croquis_2.png" 
              alt="Croquis de la Biblioteca UNA Piura Ampliado"
              className="max-w-full max-h-[82vh] object-contain rounded-2xl border-2 border-slate-800 shadow-2xl"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.getAttribute('data-retried')) {
                  target.setAttribute('data-retried', 'true');
                  target.src = '/croquis_2.png';
                }
              }}
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Red Local LAN UTP Cat 6 • Servidor Local GTX 1650</span>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
            >
              Cerrar Vista Ampliada
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
