import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';

import { loadFleet } from '@/data/load-garage';
import { type CustomItemInput, parseCustomItem } from '@/domain/custom-item';
import { toIsoDate } from '@/domain/dates';
import { activeCar, fleetReducer } from '@/domain/fleet-reducer';
import { getForecast, getForecastItems } from '@/domain/forecast';
import { canUndo as canUndoEvent } from '@/domain/garage-reducer';
import { odometerFloor } from '@/domain/odometer';
import { getAttentionCount, getNextStep, getSchedules } from '@/domain/schedule';
import { getTimeline } from '@/domain/timeline';
import type { CarBody, ForecastHorizon } from '@/domain/types';

import { clearFleet, readFleet, writeFleet } from './garage-storage';

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function initialState() {
  return readFleet() ?? loadFleet();
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Wires the pure domain to React. All derived values are memoised selectors over the active car. */
export function useGarage(horizon: ForecastHorizon) {
  const [fleet, dispatch] = useReducer(fleetReducer, undefined, initialState);
  const today = useMemo(() => startOfToday(), []);
  const todayIso = toIsoDate(today);
  const state = activeCar(fleet);

  // Persist every change after the first render.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    writeFleet(fleet);
  }, [fleet]);

  const schedules = useMemo(() => getSchedules(state, today), [state, today]);
  const nextStep = useMemo(() => getNextStep(schedules), [schedules]);
  const attentionCount = useMemo(() => getAttentionCount(schedules), [schedules]);
  const forecast = useMemo(() => getForecast(state, today, horizon), [state, today, horizon]);
  const forecastItems = useMemo(() => getForecastItems(state, today, horizon), [state, today, horizon]);
  const timeline = useMemo(
    () => getTimeline(schedules, state.vehicle, today, horizon),
    [schedules, state.vehicle, today, horizon],
  );
  const history = useMemo(() => [...state.history].reverse(), [state.history]);
  const odometerFloorKm = useMemo(() => odometerFloor(state), [state]);

  /** Each returns the new history event id, so the UI can offer an undo. */
  const markReplaced = useCallback(
    (itemId: string) => {
      const eventId = newId('ev');
      dispatch({ type: 'markReplaced', itemId, today: todayIso, eventId });
      return eventId;
    },
    [todayIso],
  );
  const markInspected = useCallback(
    (itemId: string, result: 'ok' | 'needsReplacement') => {
      const eventId = newId('ev');
      dispatch({ type: 'markInspected', itemId, result, today: todayIso, eventId });
      return eventId;
    },
    [todayIso],
  );
  const undo = useCallback((eventId: string) => dispatch({ type: 'undoEvent', eventId }), []);
  const canUndo = useCallback((eventId: string) => canUndoEvent(state, eventId), [state]);
  const updateOdometer = useCallback((km: number) => dispatch({ type: 'updateOdometer', km }), []);
  const addCustomItem = useCallback(
    (input: CustomItemInput) => {
      const result = parseCustomItem(input, state.vehicle, todayIso, newId('custom'));
      if (result.ok) dispatch({ type: 'addItem', item: result.item });
      return result;
    },
    [state.vehicle, todayIso],
  );
  const updateAppearance = useCallback(
    (change: { paint?: string; body?: CarBody }) => dispatch({ type: 'updateAppearance', ...change }),
    [],
  );
  const removeItem = useCallback((itemId: string) => dispatch({ type: 'removeItem', itemId }), []);
  const selectCar = useCallback((carId: string) => dispatch({ type: 'selectCar', carId }), []);
  const resetDemo = useCallback(() => {
    clearFleet();
    dispatch({ type: 'reset', state: loadFleet() });
  }, []);

  return {
    cars: fleet.cars.map((c) => c.vehicle),
    vehicle: state.vehicle,
    odometerFloorKm,
    today,
    schedules,
    nextStep,
    attentionCount,
    forecast,
    forecastItems,
    timeline,
    history,
    markReplaced,
    markInspected,
    undo,
    canUndo,
    updateOdometer,
    addCustomItem,
    updateAppearance,
    removeItem,
    selectCar,
    resetDemo,
  };
}
