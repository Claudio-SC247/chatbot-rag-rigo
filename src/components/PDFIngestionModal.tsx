/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  X, UploadCloud, RefreshCw, CheckCircle2, MapPin,
  AlertCircle, FileUp, FileCheck, Sparkles, Clock
} from 'lucide-react';

interface PDFIngestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (docData: { title: string; author: string; location: string; fileName: string }) => void;
}

export interface UploadedFileState {
  name: string;
  sizeFormatted: string;
  typeExt: string;
  rawFile?: File;
}

export const PDFIngestionModal: React.FC<PDFIngestionModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [selectedFile, setSelectedFile] = useState<UploadedFileState | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // Form Metadata
  const [pdfTitle, setPdfTitle] = useState<string>('');
  const [pdfAuthor, setPdfAuthor] = useState<string>('');
  const [pdfLocation, setPdfLocation] = useState<string>('Pasillo 3, Estante 2 (P3-E2)');

  // Pipeline Processing Simulation State
  const [indexingProgress, setIndexingProgress] = useState<number>(0);
  const [isProcessingPipeline, setIsProcessingPipeline] = useState<boolean>(false);
  const [pipelineStep, setPipelineStep] = useState<number>(0); // 0: None, 1: Splitter, 2: OCR, 3: Chunking, 4: Embedding, 5: Complete

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const cleanFileNameToTitle = (filename: string): string => {
    const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
    return nameWithoutExt
      .replace(/[_-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Run simulated OCR & Vectorization pipeline
  const triggerOcrPipeline = () => {
    setIsProcessingPipeline(true);
    setIndexingProgress(0);
    setPipelineStep(1);

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 12) + 6;
      if (currentProgress >= 100) {
        currentProgress = 100;
        setIndexingProgress(100);
        setPipelineStep(5);
        setIsProcessingPipeline(false);
        clearInterval(interval);
      } else {
        setIndexingProgress(currentProgress);
        if (currentProgress < 25) setPipelineStep(1);
        else if (currentProgress < 55) setPipelineStep(2);
        else if (currentProgress < 85) setPipelineStep(3);
        else setPipelineStep(4);
      }
    }, 280);
  };

  const processFile = (file: File) => {
    setFileError(null);
    const validExtensions = ['pdf', 'png', 'jpg', 'jpeg', 'tiff'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (!validExtensions.includes(ext)) {
      setFileError('Formato no válido. Por favor seleccione un archivo con extensión .pdf, .png, .jpg, .jpeg o .tiff');
      return;
    }

    const fileState: UploadedFileState = {
      name: file.name,
      sizeFormatted: formatFileSize(file.size),
      typeExt: ext.toUpperCase(),
      rawFile: file
    };

    setSelectedFile(fileState);

    // Auto-populate Metadata fields
    const autoTitle = cleanFileNameToTitle(file.name);
    setPdfTitle(autoTitle);
    if (!pdfAuthor) {
      setPdfAuthor('Dr. Ignacio Merino / UNA Piura');
    }

    // Start pipeline progress
    triggerOcrPipeline();
  };

  // Demo file launcher helper
  const handleLoadSampleFile = (sampleName: string, sampleAuthor: string, sizeText: string) => {
    setFileError(null);
    const fileState: UploadedFileState = {
      name: sampleName,
      sizeFormatted: sizeText,
      typeExt: 'PDF'
    };

    setSelectedFile(fileState);
    setPdfTitle(cleanFileNameToTitle(sampleName));
    setPdfAuthor(sampleAuthor);
    triggerOcrPipeline();
  };

  // Event Handlers for Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleReplaceFile = () => {
    setSelectedFile(null);
    setIndexingProgress(0);
    setPipelineStep(0);
    setIsProcessingPipeline(false);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveAndIndex = () => {
    if (!selectedFile) return;

    if (onSuccess) {
      onSuccess({
        title: pdfTitle || selectedFile.name,
        author: pdfAuthor || 'Biblioteca UNA Piura',
        location: pdfLocation,
        fileName: selectedFile.name
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh] transition-colors duration-200">
        
        {/* Modal Header */}
        <div className="bg-[#002147] text-white px-6 py-4 flex justify-between items-center border-b-2 border-[#B02A3E] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 shadow-inner">
              <FileUp size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                <span>Ingesta de Conocimiento & Procesamiento OCR</span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-400/30">
                  RAG PIPELINE
                </span>
              </h2>
              <p className="text-[10px] text-slate-300 uppercase tracking-wider mt-0.5">
                Vectorización e Indexación en ChromaDB • Biblioteca UNA Piura
              </p>
            </div>
          </div>
          <button 
            id="btn-close-pdf-modal"
            onClick={onClose}
            className="text-slate-300 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors cursor-pointer"
            title="Cerrar ventana"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
          
          {/* Error Banner */}
          {fileError && (
            <div className="bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs p-3.5 rounded-xl flex items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="text-rose-400 shrink-0" />
                <span>{fileError}</span>
              </div>
              <button 
                onClick={() => setFileError(null)}
                className="text-rose-400 hover:text-rose-200 text-xs font-bold"
              >
                Entendido
              </button>
            </div>
          )}

          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            accept=".pdf,.png,.jpg,.jpeg,.tiff" 
            className="hidden" 
            onChange={handleFileInputChange} 
          />

          {/* ========================================================================= */}
          {/* ESTADO 1: ESPERANDO ARCHIVO (Sin archivo seleccionado) */}
          {/* ========================================================================= */}
          {!selectedFile && (
            <div className="space-y-4">
              
              {/* Drag and Drop Dropzone */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center border-2 border-dashed relative group overflow-hidden ${
                  isDragging 
                    ? 'border-emerald-500 bg-emerald-950/30 shadow-[0_0_25px_rgba(16,185,129,0.15)] scale-[1.01]' 
                    : 'bg-white dark:bg-[#0b1329] border-slate-300 dark:border-slate-700 hover:border-emerald-500/70 hover:bg-emerald-50/40 dark:hover:bg-slate-900/80 shadow-inner'
                }`}
              >
                {/* Visual Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 group-hover:scale-110 group-hover:border-emerald-500/50 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-all shadow-md">
                  <UploadCloud size={32} />
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                  Arrastra aquí tu libro / documento escaneado o haz clic para examinar
                </h3>
                
                <p className="text-xs text-slate-400 max-w-md leading-relaxed mb-4">
                  Soporta OCR automático para manuscritos, libros antiguos y boletines de arte regional piurano.
                </p>

                <div className="inline-flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm">
                  <FileUp size={16} />
                  <span>Seleccionar PDF o Documento Escaneado</span>
                </div>

                {/* Formats Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 mt-5 text-[10px] font-mono text-slate-400">
                  <span className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 font-bold">.PDF</span>
                  <span className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 font-bold">.PNG</span>
                  <span className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 font-bold">.JPG</span>
                  <span className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 font-bold">.JPEG</span>
                  <span className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 font-bold">.TIFF</span>
                  <span className="text-slate-500 font-sans ml-1">(Máximo 100 MB)</span>
                </div>
              </div>

              {/* Sample Files Quick Select */}
              <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-400">
                  <Sparkles size={15} className="text-amber-400 shrink-0" />
                  <span>Archivos de prueba rápidos:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadSampleFile('Historia Visual del Arte Regional.pdf', 'Dr. Ignacio Merino / UNA Piura', '14.2 MB')}
                    className="bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 text-[11px] px-3 py-1.5 rounded-lg transition-all font-medium cursor-pointer"
                  >
                    📄 Historia Visual del Arte Regional.pdf
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadSampleFile('Catálogo Cerámica Chulucanas.pdf', 'Asoc. Ceramistas Morropón', '8.5 MB')}
                    className="bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 text-[11px] px-3 py-1.5 rounded-lg transition-all font-medium cursor-pointer"
                  >
                    📄 Catálogo Cerámica Chulucanas.pdf
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* ESTADO 2: ARCHIVO CARGADO / EN PROCESAMIENTO */}
          {/* ========================================================================= */}
          {selectedFile && (
            <div className="space-y-5 animate-fadeIn">
              
              {/* Compact File Info Bar */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-sm">
                    <FileCheck size={26} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">{selectedFile.name}</h4>
                      <span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-emerald-500/30">
                        {selectedFile.typeExt}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono mt-0.5">
                      <span>Tamaño: {selectedFile.sizeFormatted}</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-medium">
                        {isProcessingPipeline ? '⏳ Procesando OCR...' : '✅ Listo para vectorizar'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Secondary Button: Cambiar / Reemplazar archivo */}
                <button
                  type="button"
                  id="btn-replace-pdf-file"
                  onClick={handleReplaceFile}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
                >
                  <RefreshCw size={14} className="text-slate-400" />
                  <span>Cambiar / Reemplazar archivo</span>
                </button>
              </div>

              {/* Progress Bar & OCR Pipeline Steps */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    {isProcessingPipeline ? (
                      <RefreshCw size={14} className="animate-spin text-emerald-400" />
                    ) : (
                      <CheckCircle2 size={14} className="text-emerald-400" />
                    )}
                    <span>
                      {isProcessingPipeline ? 'Procesando en pipeline local:' : 'OCR y Extracción completados:'}{' '}
                      <strong className="text-emerald-400">{selectedFile.name}</strong>
                    </span>
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {indexingProgress}%
                  </span>
                </div>

                {/* Progress bar line */}
                <div className="w-full h-3 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-800 shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-[#002147] via-emerald-500 to-[#06b6d4] rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(16,185,129,0.4)]" 
                    style={{ width: `${indexingProgress}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>Procesados: {Math.round((indexingProgress / 100) * 310)} / 310 páginas</span>
                  <span>Velocidad: 4.2 págs/sec (Tesseract GPU)</span>
                </div>

                {/* Pipeline Steps Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs pt-1">
                  
                  {/* Step 1: PDF Splitter */}
                  <div className={`rounded-xl p-3 flex flex-col justify-between h-22 border transition-all ${
                    pipelineStep >= 1 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}>
                    <div className="flex items-center justify-between font-bold">
                      <span>1. PDF Splitter</span>
                      {pipelineStep > 1 ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : pipelineStep === 1 ? (
                        <RefreshCw size={14} className="animate-spin text-emerald-400" />
                      ) : (
                        <Clock size={14} className="text-slate-600" />
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {pipelineStep >= 1 ? 'Páginas extraídas: 310' : 'En espera'}
                    </span>
                  </div>

                  {/* Step 2: Tesseract OCR */}
                  <div className={`rounded-xl p-3 flex flex-col justify-between h-22 border transition-all ${
                    pipelineStep >= 2 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}>
                    <div className="flex items-center justify-between font-bold">
                      <span>2. Tesseract OCR</span>
                      {pipelineStep > 2 ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : pipelineStep === 2 ? (
                        <RefreshCw size={14} className="animate-spin text-emerald-400" />
                      ) : (
                        <Clock size={14} className="text-slate-600" />
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {pipelineStep >= 2 ? 'Reconocimiento text OK' : 'En espera'}
                    </span>
                  </div>

                  {/* Step 3: Text Chunking */}
                  <div className={`rounded-xl p-3 flex flex-col justify-between h-22 border transition-all ${
                    pipelineStep >= 3 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}>
                    <div className="flex items-center justify-between font-bold">
                      <span>3. Text Chunking</span>
                      {pipelineStep > 3 ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : pipelineStep === 3 ? (
                        <RefreshCw size={14} className="animate-spin text-emerald-400" />
                      ) : (
                        <Clock size={14} className="text-slate-600" />
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {pipelineStep >= 3 ? '800 chars / chunk' : 'En espera'}
                    </span>
                  </div>

                  {/* Step 4: Embedding */}
                  <div className={`rounded-xl p-3 flex flex-col justify-between h-22 border transition-all ${
                    pipelineStep >= 4 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}>
                    <div className="flex items-center justify-between font-bold">
                      <span>4. Embedding</span>
                      {pipelineStep >= 5 ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : pipelineStep === 4 ? (
                        <RefreshCw size={14} className="animate-spin text-amber-400" />
                      ) : (
                        <Clock size={14} className="text-slate-600" />
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {pipelineStep >= 4 ? 'nomic-embed-text' : 'En espera'}
                    </span>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* ASIGNACIÓN DE METADATOS DE BIBLIOTECA (Sección de metadatos) */}
          {/* ========================================================================= */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Asignación de Metadatos de Biblioteca</span>
              {selectedFile && (
                <span className="text-[10px] text-emerald-400 font-mono font-normal">
                  ✨ Autocompletado desde nombre de archivo
                </span>
              )}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              
              {/* Document Title */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">Título del Documento</label>
                <input 
                  type="text" 
                  id="input-pdf-title"
                  value={pdfTitle} 
                  onChange={(e) => setPdfTitle(e.target.value)}
                  placeholder="Ej: Historia Visual del Arte Regional"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-slate-100 font-medium focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all placeholder-slate-400 dark:placeholder-slate-600"
                />
              </div>

              {/* Author / Editorial */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">Autor / Editorial</label>
                <input 
                  type="text" 
                  id="input-pdf-author"
                  value={pdfAuthor} 
                  onChange={(e) => setPdfAuthor(e.target.value)}
                  placeholder="Ej: Dr. Ignacio Merino / UNA Piura"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-slate-100 font-medium focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all placeholder-slate-400 dark:placeholder-slate-600"
                />
              </div>

              {/* Physical Tag / Location */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#B02A3E]" />
                  <span>Ubicación Física en Biblioteca (Tag Físico)</span>
                </label>
                <input 
                  type="text" 
                  id="input-pdf-location"
                  value={pdfLocation} 
                  onChange={(e) => setPdfLocation(e.target.value)}
                  placeholder="Ej: Pasillo 3, Estante 2 (P3-E2)"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-slate-100 font-medium focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all placeholder-slate-400 dark:placeholder-slate-600"
                />
              </div>

            </div>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="bg-slate-50 dark:bg-slate-950 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0">
          <span className="text-[11px] text-slate-400 font-medium">
            {selectedFile 
              ? 'Estado ChromaDB: Listo para recibir embeddings vectoriales' 
              : 'Seleccione o arrastre un documento para habilitar la indexación'
            }
          </span>

          <div className="flex gap-3 w-full sm:w-auto justify-end">
            <button 
              type="button"
              id="btn-cancel-pdf-modal"
              onClick={onClose}
              className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-transparent text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            {/* Main Action Button: Disabled when no file selected */}
            <button 
              type="button"
              id="btn-save-index-chromadb"
              onClick={handleSaveAndIndex}
              disabled={!selectedFile || isProcessingPipeline}
              className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 ${
                !selectedFile || isProcessingPipeline
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-60'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow-emerald-950/50 active:scale-95'
              }`}
            >
              <UploadCloud size={16} />
              <span>Guardar e Indexar en ChromaDB</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
