import { createContext, type ReactNode, use, useState } from 'react';

import type { ForecastHorizon } from '@/domain/types';

import { useGarage } from './use-garage';

type GarageContextValue = ReturnType<typeof useGarage> & {
  horizon: ForecastHorizon;
  setHorizon: (h: ForecastHorizon) => void;
};

const GarageContext = createContext<GarageContextValue | null>(null);

/** One fleet reducer shared by every tab, so a change on one screen shows on all of them. */
export function GarageProvider({ children }: { children: ReactNode }) {
  const [horizon, setHorizon] = useState<ForecastHorizon>(12);
  const garage = useGarage(horizon);
  return <GarageContext value={{ ...garage, horizon, setHorizon }}>{children}</GarageContext>;
}

export function useGarageContext(): GarageContextValue {
  const value = use(GarageContext);
  if (!value) throw new Error('useGarageContext must be used inside <GarageProvider>');
  return value;
}
