/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookDoc } from '../types';

/**
 * Catálogo físico UNA Piura — códigos reales:
 * - Talleres y Plástica (Pintura): 750.01, 750.02…
 * - Biografías: BIOG. 01, BIOG. 02…
 * - Tesis de Estudiantes: TESIS-01, TESIS-02…
 */
export const INITIAL_BOOKS: BookDoc[] = [
  {
    id: '750.01',
    title: 'Tratado de la Pintura y del Paisaje',
    author: 'Leonardo Da Vinci',
    category: 'Talleres y Plástica',
    year: 1978,
    location: {
      pasillo: 1,
      estante: 'Estante 2',
      section: 'Talleres y Plástica — Pintura',
      tagCode: 'P1-E2',
      display: 'Pasillo 1 - Estante 2'
    },
    page: 12,
    rigoSummary: 'Tratado clásico sobre composición, perspectiva y técnicas del paisaje. Referencia fundamental para talleres de pintura.',
    matchScore: '98% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: '750.02',
    title: 'Temas Varios: Técnicas Mixtas',
    author: 'José María Parramón',
    category: 'Talleres y Plástica',
    year: 1985,
    location: {
      pasillo: 1,
      estante: 'Estante 2',
      section: 'Talleres y Plástica — Pintura',
      tagCode: 'P1-E2',
      display: 'Pasillo 1 - Estante 2'
    },
    page: 8,
    rigoSummary: 'Manual práctico de técnicas mixtas: acuarela, óleo, collage y procedimientos combinados para el taller de plástica.',
    matchScore: '95% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: '750.03',
    title: 'El Color en la Pintura',
    author: 'José María Parramón',
    category: 'Talleres y Plástica',
    year: 1990,
    location: {
      pasillo: 1,
      estante: 'Estante 3',
      section: 'Talleres y Plástica — Pintura',
      tagCode: 'P1-E3',
      display: 'Pasillo 1 - Estante 3'
    },
    page: 24,
    rigoSummary: 'Estudio del color, armonías cromáticas y su aplicación en pintura de caballete y mural.',
    matchScore: '91% Relevancia',
    status: 'in_use',
    returnTime: '16:00 hs',
    quantity: '02'
  },
  {
    id: '750.04',
    title: 'Dibujo Artístico: Anatomía y Figura',
    author: 'Andrew Loomis',
    category: 'Talleres y Plástica',
    year: 1982,
    location: {
      pasillo: 1,
      estante: 'Estante 1',
      section: 'Talleres y Plástica — Dibujo',
      tagCode: 'P1-E1',
      display: 'Pasillo 1 - Estante 1'
    },
    page: 40,
    rigoSummary: 'Guía de anatomía artística y proporción humana para estudiantes de dibujo y pintura.',
    matchScore: '89% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: 'BIOG. 01',
    title: 'Forma y Color. Giotto los Frescos de Asís',
    author: 'Sadea Ed.',
    category: 'Biografías',
    year: 1975,
    location: {
      pasillo: 2,
      estante: 'Estante A',
      section: 'Biografías de Artistas',
      tagCode: 'P2-EA',
      display: 'Pasillo 2 - Estante A'
    },
    page: 15,
    rigoSummary: 'Análisis biográfico y visual de los frescos de Giotto en Asís, con énfasis en forma, color y narrativa pictórica.',
    matchScore: '96% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: 'BIOG. 02',
    title: 'Leonardo da Vinci: Vida y Obra',
    author: 'Kenneth Clark',
    category: 'Biografías',
    year: 1988,
    location: {
      pasillo: 2,
      estante: 'Estante A',
      section: 'Biografías de Artistas',
      tagCode: 'P2-EA',
      display: 'Pasillo 2 - Estante A'
    },
    page: 22,
    rigoSummary: 'Biografía crítica del maestro renacentista, su producción pictórica y legado técnico.',
    matchScore: '93% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: 'BIOG. 03',
    title: 'Miguel Angel',
    author: 'Salvatore Quasimodo',
    category: 'Biografías',
    year: 1964,
    location: {
      pasillo: 2,
      estante: 'Estante B',
      section: 'Biografías de Artistas',
      tagCode: 'P2-EB',
      display: 'Pasillo 2 - Estante B'
    },
    page: 10,
    rigoSummary: 'Perfil literario y artístico de Miguel Ángel: escultura, fresco y arquitectura del Renacimiento.',
    matchScore: '94% Relevancia',
    status: 'in_use',
    returnTime: '15:30 hs',
    quantity: '01'
  },
  {
    id: 'BIOG. 05',
    title: 'Rembrandt: El Maestro de la Luz',
    author: 'Bob Haak',
    category: 'Biografías',
    year: 1992,
    location: {
      pasillo: 2,
      estante: 'Estante B',
      section: 'Biografías de Artistas',
      tagCode: 'P2-EB',
      display: 'Pasillo 2 - Estante B'
    },
    page: 56,
    rigoSummary: 'Biografía ilustrada de Rembrandt centrada en el claroscuro y la pintura holandesa del siglo XVII.',
    matchScore: '88% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: 'TESIS-01',
    title: 'Rediseño de la identidad visual de la I.E. Salesiano',
    author: 'Gómez Siancas, Romina',
    category: 'Tesis',
    year: 2022,
    location: {
      pasillo: 0,
      estante: 'Archivo de Tesis',
      section: 'Tesis de Estudiantes',
      tagCode: 'ARCH-TESIS',
      display: 'Archivo de Tesis'
    },
    page: 1,
    rigoSummary: 'Propuesta de rediseño de identidad visual institucional para la I.E. Salesiano, con manual de marca y aplicaciones gráficas.',
    matchScore: '97% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: 'TESIS-02',
    title: 'Nivel de expresión corporal en estudiantes de 4to de secundaria',
    author: 'Amaya Paiva, Bryam',
    category: 'Tesis',
    year: 2021,
    location: {
      pasillo: 0,
      estante: 'Archivo de Tesis',
      section: 'Tesis de Estudiantes',
      tagCode: 'ARCH-TESIS',
      display: 'Archivo de Tesis'
    },
    page: 1,
    rigoSummary: 'Investigación sobre el nivel de expresión corporal en estudiantes de cuarto de secundaria y su relación con el aprendizaje artístico.',
    matchScore: '92% Relevancia',
    status: 'available',
    quantity: '01'
  },
  {
    id: 'TESIS-03',
    title: 'Aplicación del color en la didáctica de la pintura escolar',
    author: 'Ríos Farfán, Camila',
    category: 'Tesis',
    year: 2023,
    location: {
      pasillo: 0,
      estante: 'Archivo de Tesis',
      section: 'Tesis de Estudiantes',
      tagCode: 'ARCH-TESIS',
      display: 'Archivo de Tesis'
    },
    page: 1,
    rigoSummary: 'Tesis sobre estrategias didácticas del color en la enseñanza de pintura en educación básica regular.',
    matchScore: '90% Relevancia',
    status: 'reserved',
    returnTime: 'Consulta en sala',
    quantity: '01'
  }
];
