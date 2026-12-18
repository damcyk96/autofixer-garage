/** Price range in PLN. */
export type PriceRange = { min: number; max: number };

export type PriceTiers = {
  economy: PriceRange;
  standard: PriceRange;
  premium: PriceRange;
};

export type TierKey = keyof PriceTiers;

/** Body style of the illustration; drawn, not a photo of the exact model. */
export type CarBody = 'liftback' | 'estate' | 'hatchback' | 'suv';

export type Vehicle = {
  id: string;
  /** Body colour for the illustration, #RRGGBB. */
  paint?: string;
  body?: CarBody;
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

/** How hard a job is to do yourself: 1 easy, 2 needs tools, 3 better left to a workshop. */
export type DiyDifficulty = 1 | 2 | 3;

export type DiyGuide = {
  difficulty: DiyDifficulty;
  minutes: number;
  tools: string[];
  steps: string[];
};

/** Which part fits this exact car. Sample data; a real app would resolve this from the VIN. */
export type PartFitment = { oeNumber: string };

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
  diy?: DiyGuide;
  fitment?: PartFitment;
  /** Added by the driver, e.g. washer fluid every month. Single cost, no price tiers. */
  custom?: boolean;
};

/** The fields an action changes on an item: enough to undo it. */
export type ItemProgress = Pick<
  ServiceItem,
  'lastReplacedKm' | 'lastReplacedDate' | 'lastCheckedKm' | 'lastCheckedDate' | 'replacementFlagged'
>;

export type ServiceEventType = 'replaced' | 'checkedOk' | 'checkedFlagged';

export type ServiceEvent = {
  id: string;
  itemId: string;
  /** Kept so history still reads well if the item is later removed. */
  itemName: string;
  type: ServiceEventType;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  km: number;
  /** Item state before this event. Absent for imported history, which cannot be undone. */
  previous?: ItemProgress;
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
  /** Oldest first. */
  history: ServiceEvent[];
};

export type GarageAction =
  | { type: 'markReplaced'; itemId: string; today: string; eventId: string }
  | { type: 'markInspected'; itemId: string; result: 'ok' | 'needsReplacement'; today: string; eventId: string }
  | { type: 'undoEvent'; eventId: string }
  | { type: 'updateOdometer'; km: number }
  | { type: 'updateAppearance'; paint?: string; body?: CarBody }
  | { type: 'addItem'; item: ServiceItem }
  | { type: 'removeItem'; itemId: string };

/** Several cars; every garage action applies to the active one. */
export type FleetState = {
  activeCarId: string;
  cars: GarageState[];
};

export type FleetAction =
  | GarageAction
  | { type: 'selectCar'; carId: string }
  | { type: 'reset'; state: FleetState };
