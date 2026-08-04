/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LibraryCroquisViewer, ShelfDef, SHELVES_DATA } from './LibraryCroquisViewer';

interface LibraryMap2DProps {
  highlightPasillo?: number | null;
  highlightEstante?: string | null;
  onSelectShelf: (pasillo: number, estante: string, category: string) => void;
  selectedShelfTag?: string | null;
}

export const SHELVES = SHELVES_DATA;
export type { ShelfDef };

export const LibraryMap2D: React.FC<LibraryMap2DProps> = (props) => {
  return <LibraryCroquisViewer {...props} />;
};
