/** Price range in PLN. */
export type PriceRange = { min: number; max: number };

export type PriceTiers = {
  economy: PriceRange;
  standard: PriceRange;
  premium: PriceRange;
};

export type TierKey = keyof PriceTiers;

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  engine: string;
  year: number;
  plate: string;
  odometerKm: number;
  /** Average distance driven per month; turns km intervals into dates. */
  avgMonthlyKm: number;
};

/**
 * `replace` items follow a manufacturer interval (km and/or months).
 * `inspect` items have no known wear: we only ask the driver to check them.
 */
export type ServiceKind = 'replace' | 'inspect';

export type ServiceItem = {
  id: string;
  name: string;
  kind: ServiceKind;
  partSpec: string;
  image: string;
  tips: string[];
  priceTiers: PriceTiers;
  laborCost: PriceRange;
  lastReplacedKm: number;
  /** ISO date, YYYY-MM-DD. */
  lastReplacedDate: string;
  // replace
  intervalKm?: number;
  intervalMonths?: number;
  // inspect
  typicalLifeKm?: PriceRange;
  checkEveryKm?: number;
  lastCheckedKm?: number;
  lastCheckedDate?: string;
  /** Set when a driver's inspection found the part needs replacing. */
  replacementFlagged?: boolean;
};

export type ItemStatus = 'overdue' | 'flagged' | 'soon' | 'checkDue' | 'ok';

export type ItemSchedule = {
  item: ServiceItem;
  status: ItemStatus;
  /** Replace items only: the earlier of the km-based and time-based due dates. */
  dueDate: Date | null;
  /** Km until the next replacement (replace) or the next check (inspect); negative when passed. */
  kmLeft: number | null;
  trigger: 'km' | 'time' | null;
  kmSinceReplaced: number;
};

export type Forecast = {
  replacements: number;
  parts: PriceRange;
  service: PriceRange;
};

export type ForecastHorizon = 3 | 12;

export type GarageState = {
  vehicle: Vehicle;
  items: ServiceItem[];
};

export type GarageAction =
  | { type: 'markReplaced'; itemId: string; today: string }
  | { type: 'markInspected'; itemId: string; result: 'ok' | 'needsReplacement'; today: string }
  | { type: 'updateOdometer'; km: number }
  | { type: 'reset'; state: GarageState };
