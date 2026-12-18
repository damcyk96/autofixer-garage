import type { CarBody } from '@/domain/types';

/**
 * Side-profile outlines in a shared 400×150 viewBox. Wheels stay at x=88 and x=318 for every body,
 * so part markers (engine bay, front brake) line up regardless of the style.
 */
export type BodyShape = {
  label: string;
  body: string;
  glass: string;
  /** Vertical pillars between windows: [x, top y, height]. */
  pillars: [number, number, number][];
  sill: string;
  shoulder: string;
  headlight: string;
  taillight: string;
  /** Plastic arch and sill trim (SUV). */
  cladding?: boolean;
  roofRail?: string;
  /** Vertical shift of the side mirror for taller bodies. */
  mirrorOffsetY?: number;
};

const FRONT_HEADLIGHT = 'M17 92 C22 89 34 88 44 89 L42 94 C32 95 22 95 17 95 Z';

export const CAR_BODIES: Record<CarBody, BodyShape> = {
  liftback: {
    label: 'Liftback',
    body: 'M14 104 C14 94 20 88 34 86 L98 78 C122 60 152 48 198 45 L254 45 C292 46 320 58 348 74 L380 80 C390 82 394 90 394 100 L394 110 C394 114 391 116 387 116 L20 116 C16 116 14 114 14 110 Z',
    glass: 'M112 78 C132 62 158 52 198 50 L252 50 C284 51 308 61 334 76 Z',
    pillars: [[219, 50, 28]],
    sill: 'M18 106 L392 104 L392 112 C392 114 390 116 387 116 L20 116 C17 116 16 114 16 112 Z',
    shoulder: 'M40 90 C140 84 260 82 382 88',
    headlight: FRONT_HEADLIGHT,
    taillight: 'M374 84 L392 88 L392 95 L376 93 Z',
  },
  estate: {
    label: 'Kombi',
    body: 'M14 104 C14 94 20 88 34 86 L98 78 C122 60 152 48 198 45 L332 44 C350 44 362 50 372 60 L386 76 C391 82 394 90 394 100 L394 110 C394 114 391 116 387 116 L20 116 C16 116 14 114 14 110 Z',
    glass: 'M112 78 C132 62 158 52 198 50 L328 49 C342 49 352 55 360 64 L368 77 Z',
    pillars: [
      [219, 50, 28],
      [298, 49, 29],
    ],
    sill: 'M18 106 L392 104 L392 112 C392 114 390 116 387 116 L20 116 C17 116 16 114 16 112 Z',
    shoulder: 'M40 90 C140 84 260 82 384 86',
    headlight: FRONT_HEADLIGHT,
    taillight: 'M380 78 L392 84 L392 96 L382 94 Z',
    roofRail: 'M200 43 L330 42',
  },
  hatchback: {
    label: 'Hatchback',
    body: 'M14 104 C14 94 20 88 34 86 L98 78 C122 58 150 44 196 41 L290 41 C316 42 334 50 350 64 L364 76 C370 82 372 90 372 100 L372 110 C372 114 369 116 365 116 L20 116 C16 116 14 114 14 110 Z',
    glass: 'M112 78 C132 60 156 47 198 46 L286 46 C308 47 326 56 344 75 Z',
    pillars: [[219, 46, 32]],
    sill: 'M18 106 L370 104 L370 112 C370 114 368 116 365 116 L20 116 C17 116 16 114 16 112 Z',
    shoulder: 'M40 90 C140 84 250 82 362 86',
    headlight: FRONT_HEADLIGHT,
    taillight: 'M356 74 L370 80 L370 94 L358 92 Z',
  },
  suv: {
    label: 'SUV',
    body: 'M14 100 C14 88 22 80 38 78 L100 70 C120 50 146 36 196 34 L322 34 C344 34 356 40 366 54 L386 72 C392 78 394 88 394 98 L394 108 C394 113 391 116 387 116 L20 116 C16 116 14 114 14 110 Z',
    glass: 'M114 70 C134 52 156 40 198 39 L318 39 C336 39 348 46 358 58 L368 70 Z',
    pillars: [
      [219, 39, 31],
      [300, 39, 31],
    ],
    sill: 'M16 102 L392 100 L392 112 C392 114 390 116 387 116 L20 116 C17 116 16 114 16 112 Z',
    shoulder: 'M42 84 C140 78 260 76 384 80',
    headlight: 'M17 88 C24 84 36 82 48 83 L46 89 C34 90 24 90 17 91 Z',
    taillight: 'M378 70 L392 78 L392 92 L380 90 Z',
    cladding: true,
    mirrorOffsetY: -8,
    roofRail: 'M198 32 L322 32',
  },
};

export const CAR_BODY_ORDER: CarBody[] = ['liftback', 'estate', 'hatchback', 'suv'];

/** Paint choices for the illustration. */
export const CAR_PAINTS: { name: string; hex: string }[] = [
  { name: 'Srebrny', hex: '#C3C8D0' },
  { name: 'Biały', hex: '#E6E9ED' },
  { name: 'Grafitowy', hex: '#5A616B' },
  { name: 'Czarny', hex: '#2A2F37' },
  { name: 'Granatowy', hex: '#3B5878' },
  { name: 'Czerwony', hex: '#9E2F2A' },
];
