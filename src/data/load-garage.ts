import type { FleetState } from '@/domain/types';

import seed from './garage.json';

/** Local sample data. Typed at the boundary so the rest of the app never sees raw JSON. */
export function loadFleet(): FleetState {
  return structuredClone(seed) as FleetState;
}
