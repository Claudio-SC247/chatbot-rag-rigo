/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookDoc } from '../types';

export const INITIAL_BOOKS: BookDoc[] = [
  {
    id: 'DOC-1042',
    title: 'Monografía Merino - Vol I: Obra Impresionista y Óleos',
    author: 'Dr. Ignacio Merino / UNA Piura',
    category: 'Pintura Piurana',
    year: 1984,
    location: {
      pasillo: 2,
      estante: 'Estante B',
      section: 'Arte Regional Piurano',
      tagCode: 'P2-EB'
    },
    page: 45,
    rigoSummary: 'Estudio exhaustivo sobre los lienzos restaurados del maestro Ignacio Merino en París y Piura. Incluye bocetos inéditos y análisis cromático.',
    matchScore: '98% Relevancia',
    status: 'available'
  },
  {
    id: 'DOC-2801',
    title: 'Técnicas Alfareras Tradicionales del Bajo Piura',
    author: 'Prof. Mario Nunura / Instituto de Folclore',
    category: 'Cerámica',
    year: 2005,
    location: {
      pasillo: 1,
      estante: 'Estante A',
      section: 'Artesanías y Folclore',
      tagCode: 'P1-EA'
    },
    page: 12,
    rigoSummary: 'Documentación técnica del ahumado reductivo con hoja de mango y paleteado utilitario en la cultura Tallán de Chulucanas y Simbilá.',
    matchScore: '95% Relevancia',
    status: 'in_use',
    returnTime: '15:30 hs'
  },
  {
    id: 'DOC-3120',
    title: 'Historia Visual del Arte Regional Piurano',
    author: 'Dra. María Elena Ipanaqué',
    category: 'Historia Regional',
    year: 2018,
    location: {
      pasillo: 3,
      estante: 'Estante 2',
      section: 'Colecciones Especiales',
      tagCode: 'P3-E2'
    },
    page: 88,
    rigoSummary: 'Compendio fotográfico en alta resolución de esculturas coloniales, templos virreinales y retablos en madera tallada con pan de oro.',
    matchScore: '89% Relevancia',
    status: 'available'
  },
  {
    id: 'DOC-1502',
    title: 'Retablos e Imaginería Religiosa del Siglo XVIII',
    author: 'Pbro. Justo Rivas / Archivo Histórico',
    category: 'Escultura',
    year: 1996,
    location: {
      pasillo: 3,
      estante: 'Estante A',
      section: 'Arte Virreinal',
      tagCode: 'P3-EA'
    },
    page: 114,
    rigoSummary: 'Análisis iconográfico de las esculturas de madera policromada en iglesias de Catacaos, Sechura y la Catedral de Piura.',
    matchScore: '92% Relevancia',
    status: 'reserved',
    returnTime: '16:00 hs'
  },
  {
    id: 'DOC-4011',
    title: 'Catálogo de Artesanías de Catacaos y Simbilá',
    author: 'Ministerio de Cultura / Filial Piura',
    category: 'Artesanías y Folclore',
    year: 2021,
    location: {
      pasillo: 1,
      estante: 'Estante B',
      section: 'Patrimonio Vivo',
      tagCode: 'P1-EB'
    },
    page: 34,
    rigoSummary: 'Inventario de técnicas de filigrana en plata y cerámica figurativa. Incluye mapas de talleres tradicionales.',
    matchScore: '87% Relevancia',
    status: 'available'
  },
  {
    id: 'DOC-2204',
    title: 'Pintura Peruana del Siglo XIX: Merino y Lasso',
    author: 'Museo Nacional de Arte / UNA',
    category: 'Pintura Piurana',
    year: 1999,
    location: {
      pasillo: 2,
      estante: 'Estante A',
      section: 'Grandes Maestros',
      tagCode: 'P2-EA'
    },
    page: 72,
    rigoSummary: 'Biografía crítica sobre la estancia de Ignacio Merino en la Escuela de Bellas Artes de París y su legado histórico.',
    matchScore: '91% Relevancia',
    status: 'in_use',
    returnTime: '17:00 hs'
  }
];
