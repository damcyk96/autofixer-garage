import { useCallback, useMemo, useReducer } from 'react';

import { loadGarage } from '@/data/load-garage';
import { toIsoDate } from '@/domain/dates';
import { getForecast } from '@/domain/forecast';
import { garageReducer } from '@/domain/garage-reducer';
import { getAttentionCount, getNextStep, getSchedules } from '@/domain/schedule';
import type { ForecastHorizon } from '@/domain/types';

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Wires the pure domain to React. All derived values are memoised selectors. */
export function useGarage(horizon: ForecastHorizon = 12) {
  const [state, dispatch] = useReducer(garageReducer, undefined, loadGarage);
  const today = useMemo(startOfToday, []);

  const schedules = useMemo(() => getSchedules(state, today), [state, today]);
  const nextStep = useMemo(() => getNextStep(schedules), [schedules]);
  const attentionCount = useMemo(() => getAttentionCount(schedules), [schedules]);
  const forecast = useMemo(() => getForecast(state, today, horizon), [state, today, horizon]);

  const markReplaced = useCallback(
    (itemId: string) => dispatch({ type: 'markReplaced', itemId, today: toIsoDate(today) }),
    [today],
  );
  const markInspected = useCallback(
    (itemId: string, result: 'ok' | 'needsReplacement') =>
      dispatch({ type: 'markInspected', itemId, result, today: toIsoDate(today) }),
    [today],
  );
  const updateOdometer = useCallback((km: number) => dispatch({ type: 'updateOdometer', km }), []);

  return {
    vehicle: state.vehicle,
    today,
    schedules,
    nextStep,
    attentionCount,
    forecast,
    markReplaced,
    markInspected,
    updateOdometer,
  };
}
