import { BookDoc, SearchFilters } from '../types';
import { INITIAL_BOOKS } from './mockBooks';

type Topic = {
  label: string;
  matches: string[];
  ids: string[];
  response: (count: number) => string;
};

const TOPICS: Topic[] = [
  {
    label: 'Talleres y Plástica (Pintura)',
    matches: ['pintura', 'paisaje', 'técnicas mixtas', 'tecnicas mixtas', 'taller', 'plástica', 'plastica', 'color', 'dibujo', 'parramón', 'parramon'],
    ids: ['750.01', '750.02', '750.03', '750.04'],
    response: (count) => `He localizado ${count} documento(s) del catálogo de Talleres y Plástica (códigos 750.xx). Selecciona una ficha para ver su ubicación física en el croquis 2D.`
  },
  {
    label: 'Biografías de artistas',
    matches: ['biografía', 'biografia', 'giotto', 'miguel angel', 'miguelángel', 'miguelangelo', 'rembrandt', 'leonardo', 'da vinci'],
    ids: ['BIOG. 01', 'BIOG. 02', 'BIOG. 03', 'BIOG. 05'],
    response: (count) => `Encontré ${count} biografía(s) en el catálogo (códigos BIOG. xx). Abre una ficha para identificar el estante y generar el código QR.`
  },
  {
    label: 'Tesis de estudiantes',
    matches: ['tesis', 'identidad visual', 'salesiano', 'expresión corporal', 'expresion corporal', 'didáctica', 'didactica'],
    ids: ['TESIS-01', 'TESIS-02', 'TESIS-03'],
    response: (count) => `Se recuperaron ${count} tesis de estudiantes (códigos TESIS-xx) en el Archivo de Tesis. Consulta cada ficha para ver autor, año y disponibilidad.`
  },
  {
    label: 'Ignacio Merino y pintura',
    matches: ['ignacio merino', 'merino', 'óleos', 'oleos'],
    ids: ['750.01', '750.02', 'BIOG. 02'],
    response: (count) => `Encontré ${count} documento(s) relacionados con pintura y maestros del arte. Revisa las fichas del catálogo físico para ubicarlos en sala.`
  }
];

export interface DemoResponse {
  topic: string;
  answer: string;
  books: BookDoc[];
}

export const getDemoResponse = (query: string, filters: SearchFilters): DemoResponse => {
  const normalizedQuery = query.toLocaleLowerCase('es-PE');
  const topic = TOPICS.find(({ matches }) => matches.some((term) => normalizedQuery.includes(term)));
  let books = topic
    ? INITIAL_BOOKS.filter((book) => topic.ids.includes(book.id))
    : INITIAL_BOOKS;

  if (filters.category !== 'Todas') books = books.filter((book) => book.category === filters.category);
  if (filters.pasillo !== 'Todos') {
    const pasillo = Number(filters.pasillo.replace(/\D/g, ''));
    books = books.filter((book) => book.location.pasillo === pasillo);
  }
  books = books.filter((book) => book.year >= filters.yearStart && book.year <= filters.yearEnd);

  if (books.length === 0) {
    return {
      topic: topic?.label || 'Catálogo general',
      answer: 'No encontré resultados con los filtros actuales. Puedes limpiarlos para consultar el catálogo general de demostración.',
      books: []
    };
  }

  return {
    topic: topic?.label || 'Catálogo general de arte y patrimonio',
    answer: topic
      ? topic.response(books.length)
      : `He localizado ${books.length} documento(s) del catálogo físico (códigos 750.xx / BIOG. xx / TESIS-xx). Selecciona una ficha para revisar el resumen y la ubicación.`,
    books
  };
};
