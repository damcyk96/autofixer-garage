import type { GarageState } from '@/domain/types';

import seed from './garage.json';

/** Local sample data. Typed at the boundary so the rest of the app never sees raw JSON. */
export function loadGarage(): GarageState {
  return seed as GarageState;
}
