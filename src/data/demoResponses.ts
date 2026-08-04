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
    label: 'Cerámica de Chulucanas',
    matches: ['cerámica', 'chulucanas', 'alfarería', 'simbilá'],
    ids: ['DOC-2801', 'DOC-4011'],
    response: (count) => `He localizado ${count} documento(s) sobre cerámica de Chulucanas. La técnica principal descrita es el paleteado y el ahumado reductor con hojas de mango. Selecciona una ficha para ver su ubicación en el croquis 2D.`
  },
  {
    label: 'Ignacio Merino y pintura piurana',
    matches: ['ignacio merino', 'merino', 'pintura', 'óleos', 'oleos'],
    ids: ['DOC-1042', 'DOC-2204'],
    response: (count) => `Encontré ${count} documento(s) para tu consulta sobre Ignacio Merino. La colección está referenciada en el Pasillo 2; abre una ficha para identificar el estante y visualizarlo en el croquis.`
  },
  {
    label: 'Retablos e imaginería colonial',
    matches: ['retablo', 'imaginería', 'imagineria', 'escultura', 'colonial', 'virreinal'],
    ids: ['DOC-1502', 'DOC-3120'],
    response: (count) => `He reunido ${count} documento(s) sobre retablos e imaginería colonial. La colección se consulta en el Pasillo 3; haz clic en cada resultado para abrir su ficha bibliográfica y ubicación.`
  },
  {
    label: 'Historia regional y patrimonio',
    matches: ['historia', 'regional', 'patrimonio', 'catacaos'],
    ids: ['DOC-3120', 'DOC-4011'],
    response: (count) => `Se encontraron ${count} documento(s) relacionados con historia regional y patrimonio piurano. Cada tarjeta incluye una síntesis y enlaza a su ficha de ubicación.`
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
      : `He localizado ${books.length} documento(s) del catálogo de demostración. Selecciona una ficha para revisar el resumen y la ubicación física en el croquis 2D.`,
    books
  };
};
