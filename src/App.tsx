/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Database, Activity, Server, MessageSquare, Zap, FolderUp, Search,
  FileText, Cpu, X, MapPin, ShieldCheck, Layers, Monitor, RefreshCw,
  ChevronRight, AlertCircle, Play, Lock, User, KeyRound, Send, BookOpen,
  Sparkles, LogIn, LogOut, Laptop, Smartphone, Compass
} from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';

import { BookDoc, BookCategory, SearchFilters, ChatMessage } from './types';
import { INITIAL_BOOKS } from './data/mockBooks';
import { getDemoResponse } from './data/demoResponses';
import { AdvancedSearchFilters } from './components/AdvancedSearchFilters';
import { QRModal } from './components/QRModal';
import { LibraryMap2D } from './components/LibraryMap2D';
import { PDFIngestionModal } from './components/PDFIngestionModal';
import { BookStatusBadge } from './components/BookStatusBadge';
import { ThemeToggle } from './components/ThemeToggle';
import { MessageFeedback } from './components/MessageFeedback';
import { InventoryCatalog } from './components/InventoryCatalog';

const API_BASE_URL = (import.meta.env.VITE_RIGO_API_URL || '/api').replace(/\/$/, '');
const DEFAULT_PDF_URL = '/RIGO_Sistema_de_Asistencia_Virtual_de_Biblioteca.pdf';

interface RigoApiSource {
  id: string;
  title: string;
  author: string;
  category: string;
  year: number;
  location: {
    pasillo: number;
    estante: string;
    section: string;
    tag_code: string;
  };
  page: number;
  status: 'available' | 'in_use' | 'reserved';
  return_time?: string | null;
  excerpt: string;
  score: number;
}

interface RigoApiResponse {
  answer: string;
  sources: RigoApiSource[];
  model: string;
}

const toBookDoc = (source: RigoApiSource): BookDoc => ({
  id: source.id,
  title: source.title,
  author: source.author,
  category: source.category as BookCategory,
  year: source.year,
  location: {
    pasillo: source.location.pasillo,
    estante: source.location.estante,
    section: source.location.section,
    tagCode: source.location.tag_code,
  },
  page: source.page,
  rigoSummary: source.excerpt,
  matchScore: `${Math.max(0, Math.round(source.score * 100))}% relevancia`,
  status: source.status,
  returnTime: source.return_time || undefined,
});

export default function App() {
  // Main view state: 'kiosk' (Student View) or 'admin' (Admin Dashboard)
  const [viewMode, setViewMode] = useState<'kiosk' | 'admin'>('kiosk');

  // Admin Login Modal State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('••••••••');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);

  // Admin Dashboard State
  type AdminTab = 'dashboard' | 'pdfs' | 'insights' | 'hardware' | 'inventario';
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [activeModal, setActiveModal] = useState<null | 'rag-insights' | 'pdf-management' | 'cuda-monitor' | 'kiosks-status'>(null);

  // RAG Insights State
  const [searchQuery, setSearchQuery] = useState('¿Dónde está el Tratado de la Pintura y del Paisaje?');
  const [selectedChunkId, setSelectedChunkId] = useState<number>(1042);
  const [isSearching, setIsSearching] = useState(false);

  // CUDA / LLM Monitor State
  const [activeModel, setActiveModel] = useState('Qwen 2.5 (3B-Instruct GGUF Q4_K_M)');
  const [gpuLayers, setGpuLayers] = useState(28);
  const [vramUsage, setVramUsage] = useState(3.1);

  // Feature 1: Advanced Search Filters State
  const [filters, setFilters] = useState<SearchFilters>({
    category: 'Todas',
    yearStart: 1950,
    yearEnd: 2026,
    pasillo: 'Todos'
  });
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState<boolean>(false);

  const activeFilterCount = [
    filters.category !== 'Todas',
    filters.pasillo !== 'Todos',
    filters.yearStart > 1950 || filters.yearEnd < 2026
  ].filter(Boolean).length;

  // Feature 2: QR Code Modal State
  const [selectedQRBook, setSelectedQRBook] = useState<BookDoc | null>(null);
  const [isQRModalOpen, setIsQRModalOpen] = useState<boolean>(false);

  const [selectedPdfUrl, setSelectedPdfUrl] = useState<string | null>(null);

const openPdfViewer = (url: string) => {
  setSelectedPdfUrl(url);
};

const closePdfViewer = () => {
  setSelectedPdfUrl(null);
};

  // Feature 3: Interactive 2D Library Map State
  const [highlightPasillo, setHighlightPasillo] = useState<number | null>(2);
  const [highlightEstante, setHighlightEstante] = useState<string | null>('Estante B');
  const [selectedShelfTag, setSelectedShelfTag] = useState<string | null>('P2-EB');
  type StudentViewMode = 'chat' | 'map' | 'split';
  const [studentLayoutView, setStudentLayoutView] = useState<StudentViewMode>('chat'); // Vista predeterminada: Solo Chat RIGO

  // Student Chat Kiosk State
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'rigo',
      text: 'Hola, soy RIGO. Haré una búsqueda local en el catálogo y responderé usando únicamente los documentos recuperados.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Handle Login Action
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setLoginError(null);

    setTimeout(() => {
      setIsAuthenticating(false);
      if (username.trim() === 'admin' && password.trim().length > 0) {
        setIsLoginModalOpen(false);
        setViewMode('admin');
      } else {
        setLoginError('Credenciales incorrectas. Pruebe con usuario: "admin"');
      }
    }, 600);
  };

  // Quick Prompt Trigger
  const handleQuickPrompt = (promptText: string) => {
    setChatInput(promptText);
  };

  // Send a question to the local FastAPI + ChromaDB + Ollama service.
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now(),
      sender: 'user',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const currentPrompt = chatInput;
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentPrompt,
          filters: {
            category: filters.category,
            year_start: filters.yearStart,
            year_end: filters.yearEnd,
            pasillo: filters.pasillo,
          },
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.detail || `El backend devolvió el estado ${response.status}.`);
      }

      const rigoResponse = payload as RigoApiResponse;
      const matchedBooks = rigoResponse.sources.map(toBookDoc);
      const topBook = matchedBooks[0];

      if (topBook) {
        setHighlightPasillo(topBook.location.pasillo);
        setHighlightEstante(topBook.location.estante);
        setSelectedShelfTag(topBook.location.tagCode);
      }

      const rigoReply: ChatMessage = {
        id: Date.now() + 1,
        sender: 'rigo',
        text: rigoResponse.answer,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: matchedBooks,
        excerpt: topBook?.rigoSummary,
        highlightedPasillo: topBook?.location.pasillo,
        highlightedEstante: topBook?.location.estante,
      };
      setChatMessages((prev) => [...prev, rigoReply]);
    } catch (error) {
      console.warn('[RIGO MVP] Backend offline. Usando respuestas simuladas para demostración.');
      const demoResponse = getDemoResponse(currentPrompt, filters);
      const topBook = demoResponse.books[0];
      if (topBook) {
        setHighlightPasillo(topBook.location.pasillo);
        setHighlightEstante(topBook.location.estante);
        setSelectedShelfTag(topBook.location.tagCode);
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'rigo',
          text: demoResponse.answer,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: demoResponse.books,
          excerpt: topBook?.rigoSummary,
          highlightedPasillo: topBook?.location.pasillo,
          highlightedEstante: topBook?.location.estante,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Handle clicking on a shelf in the 2D Library Map
  const handleSelectShelfFromMap = (pasillo: number, estante: string, category: string) => {
    setHighlightPasillo(pasillo);
    setHighlightEstante(estante);
    const tag = `P${pasillo}-${estante.replace(/[^a-zA-Z0-9]/g, '').slice(-2).toUpperCase()}`;
    setSelectedShelfTag(tag);

    // Auto-update location filter to match clicked pasillo
    setFilters(prev => ({
      ...prev,
      pasillo: `Pasillo ${pasillo}`
    }));

    const shelfBooks = INITIAL_BOOKS.filter(b => b.location.pasillo === pasillo);

    const userMsg: ChatMessage = {
      id: Date.now(),
      sender: 'user',
      text: `🔍 [Plano 2D] Búsqueda automática para Pasillo ${pasillo}, ${estante} (${category})`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const rigoReply: ChatMessage = {
      id: Date.now() + 1,
      sender: 'rigo',
      text: `📍 Selección realizada en el Mapa 2D de la Sala de Lectura. Se han recuperado los siguientes volúmenes físicos en el Pasillo ${pasillo}, ${estante}:`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: shelfBooks,
      excerpt: `Estantería correspondiente al área temática de ${category}. Genera tu código QR para llevar la ficha a tu smartphone.`,
      highlightedPasillo: pasillo,
      highlightedEstante: estante
    };

    setChatMessages((prev) => [...prev, userMsg, rigoReply]);
  };

  // Open QR Modal
  const handleOpenQRModal = (book: BookDoc) => {
    setSelectedQRBook(book);
    setIsQRModalOpen(true);
  };

  // Tab click for Admin
  const handleTabClick = (tab: AdminTab) => {
    setActiveTab(tab);
    if (tab === 'insights') {
      setActiveModal('rag-insights');
    } else if (tab === 'pdfs') {
      setActiveModal('pdf-management');
    } else if (tab === 'hardware') {
      setActiveModal('cuda-monitor');
    } else {
      setActiveModal(null);
    }
  };

  const formatBookLocation = (book: BookDoc) =>
    book.location.display ||
    (book.location.pasillo > 0
      ? `Pasillo ${book.location.pasillo}, ${book.location.estante}`
      : book.location.estante);

  const runVectorSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
    }, 600);
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col overflow-hidden relative selection:bg-[#B02A3E] selection:text-white">
      
      {/* ========================================================================= */}
      {/* HEADER SECTION (Common Top Header) */}
      {/* ========================================================================= */}
      <header className="bg-[#002147] text-white px-6 sm:px-8 py-3.5 flex flex-col sm:flex-row justify-between items-center border-b-4 border-[#B02A3E] gap-4 z-30 shadow-xl">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <img
            src="/logo-una-piura.png"
            alt="Universidad Nacional de Arte Ignacio Merino"
            className="w-11 h-11 rounded-full object-cover shrink-0 shadow-md border-2 border-white/80 bg-white"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight">
                {viewMode === 'admin' ? 'RIGO — Panel de Administración y Control RAG' : 'RIGO — Asistente de Consulta Bibliográfica'}
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-400/30">
                {viewMode === 'admin' ? 'v2.4 ADMIN' : 'KIOSKO LAN K1'}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 uppercase tracking-widest mt-0.5">
              Universidad Nacional de Arte Ignacio Merino - Piura
            </p>
          </div>
        </div>

        {/* Header Right Action Area */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Theme Selector Toggle Button */}
          <ThemeToggle />

          <span className="hidden md:flex bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-3 py-1.5 rounded-full border border-emerald-500/30 items-center gap-1.5">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> SYSTEM OK
          </span>

          {viewMode === 'kiosk' ? (
            <button 
              id="btn-[#B02A3E]-login"
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-[#B02A3E] hover:bg-[#922031] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 cursor-pointer border border-white/20 transition-all active:scale-95"
            >
              <Lock size={14} className="text-white" />
              <span>Acceder Panel Admin</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                id="btn-switch-kiosk"
                onClick={() => setViewMode('kiosk')}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors border border-slate-700"
              >
                <Laptop size={14} />
                <span>Vista Kiosco Estudiante</span>
              </button>
              <button 
                id="btn-logout-admin"
                onClick={() => { setViewMode('kiosk'); setIsLoginModalOpen(true); }}
                className="bg-[#B02A3E] hover:bg-[#922031] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut size={14} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* VIEW 1: STUDENT KIOSK VIEW (RIGO Assistant for Library Students) */}
      {/* ========================================================================= */}
      {viewMode === 'kiosk' && (
        <div className="flex-1 flex flex-col overflow-hidden relative bg-slate-100 dark:bg-slate-950 transition-colors duration-200">
          
          {/* Layout Toggle Toolbar */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">Terminal Kiosco RIGO • Sala de Lectura UNA Piura</span>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-300 dark:border-slate-800 shadow-inner">
              <button
                id="btn-view-chat"
                onClick={() => setStudentLayoutView('chat')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  studentLayoutView === 'chat'
                    ? 'bg-emerald-500 text-slate-950 shadow-md ring-1 ring-emerald-300/50'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>💬 Solo Chat</span>
              </button>

              <button
                id="btn-view-map"
                onClick={() => setStudentLayoutView('map')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  studentLayoutView === 'map'
                    ? 'bg-emerald-500 text-slate-950 shadow-md ring-1 ring-emerald-300/50'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>🗺️ Solo Croquis</span>
              </button>

              <button
                id="btn-view-split"
                onClick={() => setStudentLayoutView('split')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  studentLayoutView === 'split'
                    ? 'bg-emerald-500 text-slate-950 shadow-md ring-1 ring-emerald-300/50'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-900'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>📱 Vista Dividida</span>
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
            
            {/* LEFT COLUMN: Chat Interface */}
            <main 
              className={`flex flex-col bg-slate-50 dark:bg-slate-950 overflow-hidden border-r border-slate-200 dark:border-slate-800/80 transition-colors duration-200 ${
                studentLayoutView === 'chat' 
                  ? 'md:col-span-12' 
                  : studentLayoutView === 'map' 
                  ? 'hidden' 
                  : 'md:col-span-7 lg:col-span-6'
              }`}
            >
              {/* Filter Component Header Bar */}
              <div className="p-4 bg-white dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 space-y-2">
                <AdvancedSearchFilters
                  isOpen={isFilterPanelOpen}
                  onToggle={() => setIsFilterPanelOpen(prev => !prev)}
                  filters={filters}
                  onFilterChange={(updated) => setFilters(prev => ({ ...prev, ...updated }))}
                  onReset={() => setFilters({ category: 'Todas', yearStart: 1950, yearEnd: 2026, pasillo: 'Todos' })}
                  activeCount={activeFilterCount}
                />
              </div>

              {/* Chat Messages Timeline */}
              <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex gap-3 max-w-3xl ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs shadow-md ${
                      msg.sender === 'user' 
                        ? 'bg-slate-800 text-slate-100 border border-slate-700' 
                        : 'bg-[#002147] text-white border-2 border-[#B02A3E]'
                    }`}>
                      {msg.sender === 'user' ? 'EST' : 'RIGO'}
                    </div>

                    <div className={`space-y-3 flex-1 ${msg.sender === 'user' ? 'items-end text-right' : ''}`}>
                      <div className={`p-4 rounded-2xl shadow-md text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#002147] text-white rounded-tr-none border border-blue-900/40 inline-block text-left'
                          : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-tl-none'
                      }`}>
                        <p>{msg.text}</p>
                      </div>

                      {/* RIGO RAG Response Cards */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl space-y-3 text-xs text-left">
                          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                              <BookOpen size={13} className="text-emerald-600 dark:text-emerald-400" />
                              Documentos Coincidentes · Catálogo Local
                            </span>
                            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold border border-emerald-500/20">
                              Fichas disponibles
                            </span>
                          </div>

                          {/* Compact 2-column grid without repetitive individual QR buttons */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {msg.sources.map((src) => (
                              <div 
                                key={src.id} 
                                onClick={() => handleOpenQRModal(src)}
                                className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-2 hover:border-emerald-500/50 transition-all cursor-pointer group shadow-sm"
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-1 mb-1">
                                    <span className="font-bold text-slate-900 dark:text-slate-100 text-xs line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">{src.title}</span>
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono shrink-0 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">{src.id}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium mb-1.5">{src.author}</p>
                                  
                                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                                      <MapPin className="w-3 h-3 text-rose-500 dark:text-rose-400 shrink-0" />
                                      <span>{formatBookLocation(src)}</span>
                                    </div>
                                    <BookStatusBadge status={src.status} returnTime={src.returnTime} size="sm" />
                                  </div>
                                </div>

                                <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2 italic bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800/80">
                                  "{src.rigoSummary}"
                                </p>
                              <div className="mt-2 flex items-center justify-between gap-3">
                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 group-hover:underline">
                                  Ver ficha y ubicación 2D →
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openPdfViewer(src.pdfUrl ?? DEFAULT_PDF_URL);
                                  }}
                                  className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors group-hover:underline"
                                >
                                  📄 Visualizar PDF
                                </button>
                              </div>
                              </div>
                            ))}
                          </div>

                          {msg.excerpt && (
                            <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl text-slate-700 dark:text-slate-300 italic text-xs border border-slate-200 dark:border-slate-800/80">
                              "{msg.excerpt}"
                            </div>
                          )}

                          {/* SINGLE GLOBAL QR BUTTON AT THE FOOT OF RIGO'S MESSAGE */}
                          <div className="pt-2 flex items-center justify-start border-t border-slate-200 dark:border-slate-800/80">
                            <button
                              type="button"
                              id={`btn-global-qr-${msg.id}`}
                              onClick={() => handleOpenQRModal(msg.sources![0])}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-500 hover:bg-emerald-400 text-slate-950 border border-emerald-300/40 shadow-lg shadow-emerald-950/20 transition-all transform active:scale-95 cursor-pointer"
                            >
                              <Smartphone className="w-4 h-4 text-slate-950" />
                              <span>📱 Generar Ficha QR</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {msg.sender === 'rigo' && <MessageFeedback />}

                      <span className="text-[10px] text-slate-500 block px-1">
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                
                {/* Suggested Prompts */}
                <div className="flex flex-wrap items-center gap-1.5 mb-3 text-[11px]">
                  <span className="text-slate-500 font-medium">Sugerencias:</span>
                  <button 
                    onClick={() => handleQuickPrompt('Tratado de la pintura y del paisaje')}
                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-800 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Talleres 750.xx
                  </button>
                  <button 
                    onClick={() => handleQuickPrompt('Biografía de Giotto y Miguel Angel')}
                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-800 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Biografías BIOG.
                  </button>
                  <button 
                    onClick={() => handleQuickPrompt('Tesis de identidad visual Salesiano')}
                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-800 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Tesis estudiantes
                  </button>
                </div>

                <form onSubmit={handleSendChat} className="flex gap-3">
                  <input 
                    type="text"
                    id="input-rigo-chat"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isChatLoading}
                    placeholder="Escriba su consulta bibliográfica o tema de arte..."
                    className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button 
                    type="submit"
                    id="btn-send-rigo-chat"
                    disabled={isChatLoading}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-950/20 cursor-pointer shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>{isChatLoading ? 'Consultando...' : 'Consultar RIGO'}</span>
                    {isChatLoading ? <RefreshCw size={15} className="animate-spin" /> : <Send size={15} />}
                  </button>
                </form>
              </div>
            </main>

            {/* RIGHT COLUMN: Interactive 2D Library Map */}
            <aside 
              className={`p-4 md:p-6 bg-slate-50 dark:bg-slate-950 overflow-y-auto transition-colors duration-200 ${
                studentLayoutView === 'map' 
                  ? 'md:col-span-12' 
                  : studentLayoutView === 'chat' 
                  ? 'hidden' 
                  : 'md:col-span-5 lg:col-span-6'
              }`}
            >
              <LibraryMap2D
                highlightPasillo={highlightPasillo}
                highlightEstante={highlightEstante}
                selectedShelfTag={selectedShelfTag}
                onSelectShelf={handleSelectShelfFromMap}
              />
            </aside>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 2 MODAL: QR CODE GENERATOR & CARD PREVIEW MODAL */}
      {/* ========================================================================= */}
      {(() => {
        const lastRigoMsg = [...chatMessages].reverse().find(m => m.sender === 'rigo');
        const lastRigoText = lastRigoMsg?.text || lastRigoMsg?.excerpt || '';
        return (
          <QRModal
            book={selectedQRBook}
            isOpen={isQRModalOpen}
            onClose={() => setIsQRModalOpen(false)}
            lastRigoSummary={lastRigoText}
          />
        );
      })()}
      {selectedPdfUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Visualizador PDF</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Ver documento sin salir de la aplicación</p>
              </div>
              <button
                type="button"
                onClick={closePdfViewer}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                Cerrar
              </button>
            </div>

            <iframe
              src={selectedPdfUrl}
              title="Visor PDF RIGO"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* FLOATING OVERLAY MODAL: ADMIN ACCESS LOGIN MODAL */}
      {/* ========================================================================= */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden transform transition-all scale-100 text-slate-900 dark:text-slate-100 transition-colors duration-200">
            
            {/* Modal Header */}
            <div className="bg-[#002147] text-white px-6 py-5 border-b-4 border-[#B02A3E] relative">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#B02A3E] flex items-center justify-center text-white shadow-md">
                  <Lock size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">Acceso Administrativo</h2>
                  <p className="text-[11px] text-slate-300 uppercase tracking-wider">RIGO Control RAG & Telemetría CUDA</p>
                </div>
              </div>
              
              <button 
                id="btn-close-admin-login-modal"
                onClick={() => setIsLoginModalOpen(false)}
                className="absolute right-4 top-4 text-slate-300 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                title="Cerrar modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleLoginSubmit} className="p-6 space-y-5 bg-white dark:bg-slate-900">
              
              {loginError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs p-3 rounded-xl flex items-center gap-2">
                  <AlertCircle size={16} className="text-rose-500 dark:text-rose-400 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Username Input Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block flex items-center gap-1.5">
                    <User size={14} className="text-emerald-600 dark:text-emerald-400" />
                    <span>Usuario</span>
                  </label>
                  <div className="relative">
                    <input 
                      type="text" 
                      id="input-admin-username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all shadow-inner"
                      placeholder="Ingrese usuario administrativo"
                    />
                  </div>
                </div>

                {/* Password Input Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block flex items-center gap-1.5">
                    <KeyRound size={14} className="text-emerald-600 dark:text-emerald-400" />
                    <span>Contraseña</span>
                  </label>
                  <div className="relative">
                    <input 
                      type="password" 
                      id="input-admin-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all shadow-inner tracking-widest"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              {/* Login Button */}
              <div className="pt-2 flex flex-col gap-2">
                <button 
                  type="submit"
                  id="btn-submit-admin-login"
                  disabled={isAuthenticating}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/50"
                >
                  {isAuthenticating ? (
                    <RefreshCw size={16} className="animate-spin text-slate-950" />
                  ) : (
                    <LogIn size={16} />
                  )}
                  <span>Iniciar Sesión Panel Admin</span>
                </button>

                <button 
                  type="button"
                  id="btn-cancel-admin-login"
                  onClick={() => setIsLoginModalOpen(false)}
                  className="w-full text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 py-2 transition-colors cursor-pointer text-center"
                >
                  Cancelar y continuar como estudiante
                </button>
              </div>

            </form>

            {/* Modal Footer Info */}
            <div className="bg-slate-50 dark:bg-slate-950 px-6 py-2.5 border-t border-slate-200 dark:border-slate-800 text-center text-[10px] text-slate-500 font-medium">
              UNA Piura • Servidor RAG Local 192.168.1.50
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: ADMIN DASHBOARD VIEW (Full Control Dashboard) */}
      {/* ========================================================================= */}
      {viewMode === 'admin' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
          
          {/* Navigation Tabs */}
          <nav className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-8 flex gap-8 overflow-x-auto shrink-0 z-20 shadow-sm">
            <button 
              onClick={() => handleTabClick('dashboard')}
              className={`py-3 px-1 border-b-2 font-semibold text-sm shrink-0 whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'dashboard' ? 'border-[#B02A3E] text-[#B02A3E] dark:text-white' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Dashboard General
            </button>
            <button 
              onClick={() => handleTabClick('inventario')}
              className={`py-3 px-1 border-b-2 font-semibold text-sm shrink-0 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'inventario' ? 'border-[#B02A3E] text-[#B02A3E] dark:text-white' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen size={15} />
              <span>Inventario de Libros y Tesis</span>
            </button>
            <button 
              onClick={() => handleTabClick('pdfs')}
              className={`py-3 px-1 border-b-2 font-semibold text-sm shrink-0 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'pdfs' ? 'border-[#B02A3E] text-[#B02A3E] dark:text-white' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <FileText size={15} />
              <span>Gestión de PDFs</span>
            </button>
            <button 
              onClick={() => handleTabClick('insights')}
              className={`py-3 px-1 border-b-2 font-semibold text-sm shrink-0 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'insights' ? 'border-[#B02A3E] text-[#B02A3E] dark:text-white' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Search size={15} />
              <span>RAG Insights</span>
            </button>
            <button 
              onClick={() => handleTabClick('hardware')}
              className={`py-3 px-1 border-b-2 font-semibold text-sm shrink-0 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'hardware' ? 'border-[#B02A3E] text-[#B02A3E] dark:text-white' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Cpu size={15} />
              <span>Configuración Hardware</span>
            </button>
          </nav>

          {activeTab === 'inventario' ? (
            <InventoryCatalog />
          ) : (
          <main className="flex-1 p-6 grid grid-cols-1 md:grid-cols-12 md:grid-rows-6 gap-4 overflow-y-auto">
            
            {/* Hardware Telemetry */}
            <div 
              onClick={() => setActiveModal('cuda-monitor')}
              className="md:col-span-3 md:row-span-2 bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between min-h-[180px] hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-emerald-400 transition-colors">Hardware Telemetry</h3>
                <span className="text-[10px] bg-emerald-50 dark:bg-slate-900 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-400 font-mono font-medium border border-emerald-200 dark:border-slate-800">CUDA ACTIVE</span>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400">GPU VRAM (GTX 1650)</span>
                    <span className="text-rose-400 font-bold">{vramUsage.toFixed(1)} / 4.0 GB</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${(vramUsage / 4) * 100}%` }}></div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400">System RAM</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">6.2 / 16 GB</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[38%]"></div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400">CPU Load</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">18%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-600 w-[18%]"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Usage Metrics */}
            <div 
              onClick={() => setActiveModal('rag-insights')}
              className="md:col-span-3 md:row-span-1 bg-[#002147] rounded-2xl shadow-lg p-5 flex items-center gap-5 text-white hover:bg-[#001938] border border-blue-900/50 transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 shrink-0 bg-white/10 rounded-xl flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
                <MessageSquare size={24} className="text-white opacity-90" />
              </div>
              <div>
                <p className="text-[10px] text-white/60 uppercase font-bold tracking-wide">Consultas Hoy</p>
                <p className="text-3xl font-bold italic mt-0.5">142</p>
              </div>
            </div>

            <div className="md:col-span-3 md:row-span-1 bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-5 hover:border-slate-300 dark:hover:border-slate-700 transition-all">
              <div className="w-12 h-12 shrink-0 bg-[#B02A3E]/20 rounded-xl flex items-center justify-center text-[#B02A3E]">
                <Zap size={24} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">Respuesta Promedio</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">3.2s</p>
              </div>
            </div>

            {/* Art Topics Chart */}
            <div className="md:col-span-6 md:row-span-3 bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-6 flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Temas de Arte más Consultados</h3>
                <button 
                  onClick={() => setActiveModal('rag-insights')}
                  className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>Ver Reporte Detallado</span>
                  <ChevronRight size={12} />
                </button>
              </div>
              <div className="space-y-7 flex-1 flex flex-col justify-center">
                <div className="space-y-2.5">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Talleres y Plástica (750.xx)</span>
                    <span className="text-xs font-bold text-emerald-400">40%</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 dark:bg-slate-900 rounded-md overflow-hidden flex border border-slate-200 dark:border-slate-800">
                    <div className="h-full bg-emerald-500" style={{ width: '40%' }}></div>
                  </div>
                </div>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Biografías (BIOG.)</span>
                    <span className="text-xs font-bold text-rose-400">35%</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 dark:bg-slate-900 rounded-md overflow-hidden flex border border-slate-200 dark:border-slate-800">
                    <div className="h-full bg-rose-500" style={{ width: '35%' }}></div>
                  </div>
                </div>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tesis de Estudiantes (TESIS-xx)</span>
                    <span className="text-xs font-bold text-slate-400">25%</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 dark:bg-slate-900 rounded-md overflow-hidden flex border border-slate-200 dark:border-slate-800">
                    <div className="h-full bg-slate-600" style={{ width: '25%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* RAG / LLM Info */}
            <div 
              onClick={() => setActiveModal('pdf-management')}
              className="md:col-span-3 md:row-span-2 bg-white dark:bg-slate-950 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-center items-center text-center hover:bg-slate-50 dark:hover:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-700 transition-all cursor-pointer group min-h-[180px]"
            >
              <div className="w-14 h-14 bg-emerald-50 dark:bg-slate-900 shadow-sm rounded-full flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform border border-emerald-200 dark:border-slate-800">
                <FolderUp size={28} />
              </div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Ingesta de Conocimiento</h4>
              <p className="text-[10px] text-slate-400 mt-1.5 px-2 leading-relaxed">Arrastre nuevos libros PDF para indexar en ChromaDB</p>
              <button className="mt-5 bg-emerald-500 text-slate-950 text-[10px] px-5 py-2.5 rounded-xl font-bold uppercase hover:bg-emerald-400 transition-colors cursor-pointer shadow-md">
                Subir Archivo
              </button>
            </div>

            {/* Recent Indexed Docs */}
            <div className="md:col-span-6 md:row-span-3 bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[220px]">
              <div className="bg-slate-50 dark:bg-slate-900 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documentos Recientes en ChromaDB</span>
                <button 
                  onClick={() => setActiveModal('pdf-management')}
                  className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline font-bold"
                >
                  45,210 Chunks
                </button>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left min-w-[500px]">
                  <thead className="bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase sticky top-0 border-b border-slate-200 dark:border-slate-800 z-10">
                    <tr>
                      <th className="px-5 py-4">Título del Documento</th>
                      <th className="px-5 py-4">Págs</th>
                      <th className="px-5 py-4">Estado RAG</th>
                      <th className="px-5 py-4">Ubicación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    <tr 
                      onClick={() => { setSelectedChunkId(1042); setActiveModal('rag-insights'); }}
                      className="text-xs hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">750.01 — Tratado de la Pintura y del Paisaje</td>
                      <td className="px-5 py-3.5 text-slate-400">182</td>
                      <td className="px-5 py-3.5"><span className="text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-md text-[11px]">✅ Vectorizado</span></td>
                      <td className="px-5 py-3.5 text-slate-400 font-mono text-[11px]">750.01</td>
                    </tr>
                    <tr 
                      onClick={() => { setSelectedChunkId(2801); setActiveModal('rag-insights'); }}
                      className="text-xs hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">BIOG. 01 — Forma y Color. Giotto</td>
                      <td className="px-5 py-3.5 text-slate-400">45</td>
                      <td className="px-5 py-3.5"><span className="text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-md text-[11px]">✅ Vectorizado</span></td>
                      <td className="px-5 py-3.5 text-slate-400 font-mono text-[11px]">BIOG. 01</td>
                    </tr>
                    <tr 
                      onClick={() => { setActiveModal('pdf-management'); }}
                      className="text-xs hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400">TESIS-01 — Identidad visual Salesiano</td>
                      <td className="px-5 py-3.5 text-slate-400">98</td>
                      <td className="px-5 py-3.5"><span className="text-amber-400 font-semibold italic bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-md text-[11px]">⏳ Procesando OCR</span></td>
                      <td className="px-5 py-3.5 text-slate-400 font-mono text-[11px]">TESIS-01</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* LLM Configuration Summary */}
            <div 
              onClick={() => setActiveModal('cuda-monitor')}
              className="md:col-span-3 md:row-span-2 bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-5 flex flex-col hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
            >
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-5 group-hover:text-emerald-400 transition-colors">LLM Engine Status</h3>
              <div className="flex-1 space-y-3.5 flex flex-col justify-center">
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <p className="text-[9px] text-slate-400 uppercase font-bold mb-1 tracking-wide">Modelo Activo</p>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{activeModel}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <p className="text-[9px] text-slate-400 uppercase font-bold mb-1 tracking-wide">Embedding Model</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">nomic-embed-text (768d)</p>
                </div>
                <div className="flex justify-between items-center text-xs px-1.5 pt-1">
                  <span className="text-slate-400 font-medium">Temperatura</span>
                  <span className="font-bold text-rose-400">0.1 (Strict)</span>
                </div>
                <div className="flex justify-between items-center text-xs px-1.5 pb-1">
                  <span className="text-slate-400 font-medium">GPU Layers</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{gpuLayers}/28 (Full)</span>
                </div>
              </div>
            </div>

            {/* Network Kiosks */}
            <div 
              onClick={() => setActiveModal('kiosks-status')}
              className="md:col-span-3 md:row-span-1 bg-white dark:bg-slate-950 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
            >
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide group-hover:text-emerald-400 transition-colors">Terminales LAN</p>
                <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">3 Activas</p>
              </div>
              <div className="flex -space-x-3">
                <div className="w-10 h-10 rounded-full bg-[#002147] border-2 border-white dark:border-slate-950 flex items-center justify-center text-[10px] text-white font-bold z-30 shadow-sm">K1</div>
                <div className="w-10 h-10 rounded-full bg-[#B02A3E] border-2 border-white dark:border-slate-950 flex items-center justify-center text-[10px] text-white font-bold z-20 shadow-sm">K2</div>
                <div className="w-10 h-10 rounded-full bg-slate-700 border-2 border-white dark:border-slate-950 flex items-center justify-center text-[10px] text-white font-bold z-10 shadow-sm">K3</div>
              </div>
            </div>

          </main>
          )}
        </div>
      )}

      {/* Footer Status Bar for Admin */}
      {viewMode === 'admin' && (
        <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 px-8 py-3 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-medium gap-3 shrink-0 z-20">
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            <span className="flex items-center gap-2"><Server size={14} className="text-slate-500"/> IP Servidor: 192.168.1.50</span>
            <span className="flex items-center gap-2"><Database size={14} className="text-slate-500"/> DB: ChromaDB (Local)</span>
            <span className="flex items-center gap-2"><Activity size={14} className="text-slate-500"/> Puerto: 8000</span>
          </div>
          <button 
            onClick={() => setActiveModal('kiosks-status')}
            className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors"
          >
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
            SINCRONIZADO CON BIBLIOTECA FÍSICA (TERMINALES LAN)
          </button>
        </footer>
      )}

      {/* ========================================================================= */}
      {/* ADMIN DASHBOARD MODAL 1: RAG INSIGHTS */}
      {/* ========================================================================= */}
      {activeModal === 'rag-insights' && viewMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-[#002147] text-white px-6 py-4 flex justify-between items-center border-b-2 border-[#B02A3E]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-amber-400">
                  <Search size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">🔎 Inspector de Búsqueda Vectorial & Similarity Test</h2>
                  <p className="text-[10px] text-slate-300 uppercase tracking-wider">ChromaDB Vector Engine v2.4 | Distance Metric: Cosine</p>
                </div>
              </div>
              <button 
                onClick={() => { setActiveModal(null); setActiveTab('dashboard'); }}
                className="text-slate-300 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-950">
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-300 shadow-2xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-400 shrink-0" />
                  <span className="font-semibold">Hallucination Guardrail Active:</span>
                  <span className="text-emerald-300">Temperature 0.1 | Context Injected: <strong className="text-emerald-400">TRUE</strong></span>
                </div>
                <div className="flex items-center gap-2 bg-emerald-500/20 px-2.5 py-1 rounded font-mono text-[10px] text-emerald-300 font-bold border border-emerald-500/30">
                  <span>Strict RAG Filter Mode</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Simulador de Consulta de Estudiante (Vector Query)
                </label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3 text-slate-500" size={18} />
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && runVectorSearch()}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
                      placeholder="Ingrese consulta temática..."
                    />
                  </div>
                  <button 
                    onClick={runVectorSearch}
                    disabled={isSearching}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shrink-0 shadow-md"
                  >
                    {isSearching ? <RefreshCw size={16} className="animate-spin text-slate-950" /> : <Play size={16} />}
                    <span>Ejecutar Similarity Test</span>
                  </button>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-950 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Top 3 ChromaDB Vector Chunks (Embedding: nomic-embed-text)</span>
                  <span className="text-[10px] text-slate-500 font-mono">Distance Threshold: &gt; 0.60</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-3">Chunk ID</th>
                        <th className="px-4 py-3">Documento Fuente</th>
                        <th className="px-4 py-3">Pág</th>
                        <th className="px-4 py-3">Cosine Similarity</th>
                        <th className="px-4 py-3">Ubicación Física</th>
                        <th className="px-4 py-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                      <tr 
                        onClick={() => setSelectedChunkId(1042)}
                        className={`hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer ${selectedChunkId === 1042 ? 'bg-emerald-500/10 font-medium' : ''}`}
                      >
                        <td className="px-4 py-3 font-mono text-slate-500">750.01</td>
                        <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">Tratado de la Pintura y del Paisaje</td>
                        <td className="px-4 py-3 text-slate-400">12</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-bold text-[11px]">
                            Score: 0.89 - High Match
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-mono text-[10px] px-2 py-0.5 rounded font-bold border border-slate-200 dark:border-slate-800">
                            📍 Pasillo 1 - Estante 2
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-emerald-400 hover:underline text-[11px] font-bold">Ver Extracto</button>
                        </td>
                      </tr>

                      <tr 
                        onClick={() => setSelectedChunkId(2801)}
                        className={`hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer ${selectedChunkId === 2801 ? 'bg-emerald-500/10 font-medium' : ''}`}
                      >
                        <td className="px-4 py-3 font-mono text-slate-500">BIOG. 01</td>
                        <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">Forma y Color. Giotto los Frescos de Asís</td>
                        <td className="px-4 py-3 text-slate-400">15</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded font-bold text-[11px]">
                            Score: 0.76 - Moderate Match
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-mono text-[10px] px-2 py-0.5 rounded font-bold border border-slate-200 dark:border-slate-800">
                            📍 Pasillo 2 - Estante A
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-emerald-400 hover:underline text-[11px] font-bold">Ver Extracto</button>
                        </td>
                      </tr>

                      <tr 
                        onClick={() => setSelectedChunkId(412)}
                        className={`hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer ${selectedChunkId === 412 ? 'bg-emerald-500/10 font-medium' : ''}`}
                      >
                        <td className="px-4 py-3 font-mono text-slate-500">TESIS-01</td>
                        <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">Rediseño de la identidad visual de la I.E. Salesiano</td>
                        <td className="px-4 py-3 text-slate-400">1</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-bold text-[11px]">
                            Score: 0.62 - Low Match
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-mono text-[10px] px-2 py-0.5 rounded font-bold border border-slate-200 dark:border-slate-800">
                            📍 Archivo de Tesis
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-emerald-400 hover:underline text-[11px] font-bold">Ver Extracto</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-[#B02A3E]" />
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {selectedChunkId === 1042 && "750.01 — Tratado de la Pintura y del Paisaje (Pág 12)"}
                      {selectedChunkId === 2801 && "BIOG. 01 — Forma y Color. Giotto (Pág 15)"}
                      {selectedChunkId === 412 && "TESIS-01 — Identidad visual Salesiano"}
                    </span>
                  </div>
                  <span className="bg-[#B02A3E]/20 text-[#B02A3E] text-xs font-bold px-3 py-1 rounded-full border border-[#B02A3E]/40 flex items-center gap-1.5">
                    <MapPin size={12} />
                    {selectedChunkId === 1042 && "📍 Pasillo 1 - Estante 2"}
                    {selectedChunkId === 2801 && "📍 Pasillo 2 - Estante A"}
                    {selectedChunkId === 412 && "📍 Archivo de Tesis"}
                  </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 rounded-lg p-4 font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed border border-slate-200 dark:border-slate-800">
                  {selectedChunkId === 1042 && (
                    <p>
                      "...Tratado clásico sobre composición, perspectiva y técnicas del paisaje. Referencia fundamental para talleres de pintura de la Universidad Nacional de Arte «Ignacio Merino» - Piura. Código de catálogo: 750.01..."
                    </p>
                  )}
                  {selectedChunkId === 2801 && (
                    <p>
                      "...Análisis biográfico y visual de los frescos de Giotto en Asís, con énfasis en forma, color y narrativa pictórica. Código de catálogo: BIOG. 01 — sección Biograf��as de Artistas..."
                    </p>
                  )}
                  {selectedChunkId === 412 && (
                    <p>
                      "...Propuesta de rediseño de identidad visual institucional para la I.E. Salesiano, con manual de marca y aplicaciones gráficas. Tesis de estudiante: Gómez Siancas, Romina. Código: TESIS-01..."
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                  <span>Tokens en chunk: 248 / 800</span>
                  <span className="font-semibold text-emerald-400">Inyectado en Prompt de Qwen 2.5</span>
                </div>
              </div>

            </div>

            <div className="bg-slate-50 dark:bg-slate-950 px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button 
                onClick={() => { setActiveModal(null); setActiveTab('dashboard'); }}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Cerrar Inspector
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADMIN DASHBOARD MODAL 2: GESTIÓN DE PDFs */}
      {/* ========================================================================= */}
      <PDFIngestionModal 
        isOpen={activeModal === 'pdf-management' && viewMode === 'admin'}
        onClose={() => { setActiveModal(null); setActiveTab('dashboard'); }}
        onSuccess={() => {
          setActiveModal(null);
          setActiveTab('dashboard');
        }}
      />

      {/* ========================================================================= */}
      {/* ADMIN DASHBOARD MODAL 3: MONITOR CUDA & LLM ENGINE */}
      {/* ========================================================================= */}
      {activeModal === 'cuda-monitor' && viewMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-[#002147] text-white px-6 py-4 flex justify-between items-center border-b-2 border-[#B02A3E]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#B02A3E] flex items-center justify-center text-white shadow-md">
                  <Cpu size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">⚡ Monitor CUDA & Control de Modelo LLM</h2>
                  <p className="text-[10px] text-slate-300 uppercase tracking-wider">Servidor Local GTX 1650 (4GB VRAM) | Llama.cpp Engine</p>
                </div>
              </div>
              <button 
                onClick={() => { setActiveModal(null); setActiveTab('dashboard'); }}
                className="text-slate-300 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-950">
              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">NVIDIA GeForce GTX 1650</span>
                    <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded">CUDA v12.2 ACTIVE</span>
                  </div>
                  <span className="text-xs font-bold text-[#B02A3E] font-mono">{vramUsage.toFixed(1)} GB / 4.0 GB (77%)</span>
                </div>

                <div className="w-full h-3 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                  <div className="h-full bg-[#B02A3E] transition-all duration-300" style={{ width: `${(vramUsage / 4) * 100}%` }}></div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                  <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-bold">VRAM Libre</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">0.9 GB</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-bold">Temperatura GPU</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">58°C</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-bold">Power Draw</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">42W / 75W</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">GPU Layer Offloading Control</h3>
                  <span className="text-xs font-bold text-emerald-400 font-mono">{gpuLayers} / 28 Layers</span>
                </div>

                <input 
                  type="range" 
                  min="0" 
                  max="28" 
                  value={gpuLayers}
                  onChange={(e) => {
                    const layers = parseInt(e.target.value);
                    setGpuLayers(layers);
                    setVramUsage(1.2 + (layers / 28) * 1.9);
                  }}
                  className="w-full accent-emerald-500 cursor-pointer"
                />

                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>0 (Solo CPU)</span>
                  <span>14 (Híbrido RAM/VRAM)</span>
                  <span className="font-bold text-[#B02A3E]">28 (Full CUDA Offload)</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Selector de Modelo LLM Local (GGUF Quantized)
                </label>
                <select 
                  value={activeModel}
                  onChange={(e) => setActiveModel(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Qwen 2.5 (3B-Instruct GGUF Q4_K_M)">Qwen 2.5 (3B-Instruct GGUF Q4_K_M) — Recomendado (Bajo VRAM)</option>
                  <option value="Llama 3.2 (3B-Instruct Q4_K_S)">Llama 3.2 (3B-Instruct Q4_K_S) — Modo Alternativo</option>
                  <option value="Phi-3.5 Mini (3.8B Q4_0)">Phi-3.5 Mini (3.8B Q4_0) — Razonamiento Lógico</option>
                </select>
              </div>

            </div>

            <div className="bg-slate-50 dark:bg-slate-950 px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button 
                onClick={() => { setActiveModal(null); setActiveTab('dashboard'); }}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Aplicar Configuración
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADMIN DASHBOARD MODAL 4: ESTADO DE KIOSCOS EN SALA */}
      {/* ========================================================================= */}
      {activeModal === 'kiosks-status' && viewMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-[#002147] text-white px-6 py-4 flex justify-between items-center border-b-2 border-[#B02A3E]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
                  <Monitor size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">📡 Estado de Kioscos en Sala (LAN Piura)</h2>
                  <p className="text-[10px] text-slate-300 uppercase tracking-wider">Red Interna Biblioteca UNA Piura (192.168.1.x)</p>
                </div>
              </div>
              <button 
                onClick={() => { setActiveModal(null); setActiveTab('dashboard'); }}
                className="text-slate-300 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-950">
              
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-2xs">
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-[#002147] text-white font-bold text-xs flex items-center justify-center">K1</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Terminal K1 — Mesa de Lectura 1</h4>
                      <p className="text-[10px] text-slate-400 font-mono">IP: 192.168.1.51 • Latencia: 2ms</p>
                    </div>
                  </div>
                  <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded">En uso (Estudiante)</span>
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg font-mono border border-slate-200 dark:border-slate-800">
                  Última consulta: "¿Dónde está el Tratado de la Pintura?" (hace 1 min)
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-2xs">
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-[#B02A3E] text-white font-bold text-xs flex items-center justify-center">K2</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Terminal K2 — Mesa de Lectura 2</h4>
                      <p className="text-[10px] text-slate-400 font-mono">IP: 192.168.1.52 • Latencia: 3ms</p>
                    </div>
                  </div>
                  <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded">En uso (Estudiante)</span>
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg font-mono border border-slate-200 dark:border-slate-800">
                  Última consulta: "Obras del pintor Ignacio Merino" (hace 4 mins)
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-2xs">
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-slate-700 text-white font-bold text-xs flex items-center justify-center">K3</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Terminal K3 — Mesa de Consulta 3</h4>
                      <p className="text-[10px] text-slate-400 font-mono">IP: 192.168.1.53 • Latencia: 1ms</p>
                    </div>
                  </div>
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded">Inactivo (En espera)</span>
                </div>
                <div className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg font-mono italic border border-slate-200 dark:border-slate-800">
                  Esperando entrada de usuario...
                </div>
              </div>

            </div>

            <div className="bg-slate-50 dark:bg-slate-950 px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button 
                onClick={() => { setActiveModal(null); setActiveTab('dashboard'); }}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Cerrar Monitor LAN
              </button>
            </div>

          </div>
        </div>
      )}

      <SpeedInsights />
    </div>
  );
}
