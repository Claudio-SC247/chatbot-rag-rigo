/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BookCategory = 
  | 'Todas'
  | 'Pintura Piurana' 
  | 'Artesanías y Folclore' 
  | 'Escultura' 
  | 'Historia Regional' 
  | 'Cerámica';

export interface LocationInfo {
  pasillo: number; // 1, 2, or 3
  estante: string; // e.g. "Estante A", "Estante B", "Estante 1", "Estante 2"
  section?: string;
  tagCode: string; // e.g. "P2-EB"
}

export type BookStatus = 'available' | 'in_use' | 'reserved';

export interface BookDoc {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  year: number;
  location: LocationInfo;
  page: number;
  rigoSummary: string;
  matchScore?: string;
  status: BookStatus;
  returnTime?: string;
}

export interface SearchFilters {
  category: BookCategory;
  yearStart: number;
  yearEnd: number;
  pasillo: string; // 'Todos' | 'Pasillo 1' | 'Pasillo 2' | 'Pasillo 3'
}

export interface ChatMessage {
  id: number;
  sender: 'user' | 'rigo';
  text: string;
  time: string;
  sources?: BookDoc[];
  excerpt?: string;
  highlightedPasillo?: number;
  highlightedEstante?: string;
}
