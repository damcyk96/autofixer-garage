import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';

import { loadGarage } from '@/data/load-garage';
import { toIsoDate } from '@/domain/dates';
import { getForecast } from '@/domain/forecast';
import { garageReducer } from '@/domain/garage-reducer';
import { getAttentionCount, getNextStep, getSchedules } from '@/domain/schedule';
import { getTimeline } from '@/domain/timeline';
import type { ForecastHorizon } from '@/domain/types';

import { clearGarage, readGarage, writeGarage } from './garage-storage';

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function initialState() {
  return readGarage() ?? loadGarage();
}

/** Wires the pure domain to React. All derived values are memoised selectors. */
export function useGarage(horizon: ForecastHorizon) {
  const [state, dispatch] = useReducer(garageReducer, undefined, initialState);
  const today = useMemo(startOfToday, []);

  // Persist every change after the first render.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    writeGarage(state);
  }, [state]);

  const schedules = useMemo(() => getSchedules(state, today), [state, today]);
  const nextStep = useMemo(() => getNextStep(schedules), [schedules]);
  const attentionCount = useMemo(() => getAttentionCount(schedules), [schedules]);
  const forecast = useMemo(() => getForecast(state, today, horizon), [state, today, horizon]);
  const timeline = useMemo(
    () => getTimeline(schedules, state.vehicle, today, horizon),
    [schedules, state.vehicle, today, horizon],
  );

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
  const resetDemo = useCallback(() => {
    clearGarage();
    dispatch({ type: 'reset', state: loadGarage() });
  }, []);

  return {
    vehicle: state.vehicle,
    today,
    schedules,
    nextStep,
    attentionCount,
    forecast,
    timeline,
    markReplaced,
    markInspected,
    updateOdometer,
    resetDemo,
  };
}
