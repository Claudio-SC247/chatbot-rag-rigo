/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { InventoryItem } from '../types';

/** Inventario mock del catálogo físico (libros + tesis) — Panel de Administración */
export const MOCK_INVENTORY: InventoryItem[] = [
  {
    code: '750.01',
    title: 'Tratado de la Pintura y del Paisaje',
    author: 'Leonardo Da Vinci',
    year: 1978,
    location: 'Pasillo 1 - Estante 2',
    quantity: '01',
    availability: 'available'
  },
  {
    code: '750.02',
    title: 'Temas Varios: Técnicas Mixtas',
    author: 'José María Parramón',
    year: 1985,
    location: 'Pasillo 1 - Estante 2',
    quantity: '01',
    availability: 'available'
  },
  {
    code: '750.03',
    title: 'El Color en la Pintura',
    author: 'José María Parramón',
    year: 1990,
    location: 'Pasillo 1 - Estante 3',
    quantity: '02',
    availability: 'loan'
  },
  {
    code: '750.04',
    title: 'Dibujo Artístico: Anatomía y Figura',
    author: 'Andrew Loomis',
    year: 1982,
    location: 'Pasillo 1 - Estante 1',
    quantity: '01',
    availability: 'available'
  },
  {
    code: 'BIOG. 01',
    title: 'Forma y Color. Giotto los Frescos de Asís',
    author: 'Sadea Ed.',
    year: 1975,
    location: 'Pasillo 2 - Estante A',
    quantity: '01',
    availability: 'available'
  },
  {
    code: 'BIOG. 02',
    title: 'Leonardo da Vinci: Vida y Obra',
    author: 'Kenneth Clark',
    year: 1988,
    location: 'Pasillo 2 - Estante A',
    quantity: '01',
    availability: 'available'
  },
  {
    code: 'BIOG. 03',
    title: 'Miguel Angel',
    author: 'Salvatore Quasimodo',
    year: 1964,
    location: 'Pasillo 2 - Estante B',
    quantity: '01',
    availability: 'loan'
  },
  {
    code: 'BIOG. 05',
    title: 'Rembrandt: El Maestro de la Luz',
    author: 'Bob Haak',
    year: 1992,
    location: 'Pasillo 2 - Estante B',
    quantity: '01',
    availability: 'available'
  },
  {
    code: 'TESIS-01',
    title: 'Rediseño de la identidad visual de la I.E. Salesiano',
    author: 'Gómez Siancas, Romina',
    year: 2022,
    location: 'Archivo de Tesis',
    quantity: '01',
    availability: 'available'
  },
  {
    code: 'TESIS-02',
    title: 'Nivel de expresión corporal en estudiantes de 4to de secundaria',
    author: 'Amaya Paiva, Bryam',
    year: 2021,
    location: 'Archivo de Tesis',
    quantity: '01',
    availability: 'available'
  },
  {
    code: 'TESIS-03',
    title: 'Aplicación del color en la didáctica de la pintura escolar',
    author: 'Ríos Farfán, Camila',
    year: 2023,
    location: 'Archivo de Tesis',
    quantity: '01',
    availability: 'loan'
  }
];
