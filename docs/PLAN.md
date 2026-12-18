# Autofixer Garage — implementation plan

**Goal:** One polished start screen ("digital garage", variant A) with a service decision sheet, built from local data, running in the iOS simulator.

**Architecture:** Pure TypeScript domain (scheduling, forecast, reducer) with no React imports, unit-tested. A single `useGarage` hook wires it to React. Components are presentational. Motion and haptics go through small shared modules (`theme/motion.ts`, `theme/haptics.ts`).

**Tech stack:** Expo (latest SDK, `blank-typescript`), Reanimated, Gesture Handler, `@gorhom/bottom-sheet`, `expo-haptics`, `expo-image`, `expo-linear-gradient`, `@expo-google-fonts/montserrat`, `react-native-safe-area-context`, `jest-expo`.

**Spec:** [`docs/SPEC.md`](./SPEC.md)

**Execution:** native, in this session, task by task. No subagent reviews (time budget).

## Global constraints

- Code, identifiers and docs are in English. UI copy is in Polish (`pl-PL` formats: `1 200 km`, `180–260 zł`).
- File names in kebab-case. Imports use the path alias `@/` → `src/`.
- Run in Expo Go first. No custom native build unless a library forces it.
- Target iOS. Haptics are called only when `process.env.EXPO_OS === 'ios'`.
- Static colors only (dark brand palette): no `PlatformColor`, since the values also feed Reanimated.
- Orange `#EA580C` is an accent only. Background `#11151C`, sheet `#1A2029`, text `#F2F3F5`. Font: Montserrat 300/400/500/600.
- Prices are always ranges, and part cost and service cost (parts + labour) are always shown separately.
- Inspect items never show a wear level and never enter the cost forecast.
- Rounded corners use `borderCurve: 'continuous'`. Number displays use `fontVariant: ['tabular-nums']`.

## Review focus

Failure modes the spec implies; each one is pinned by a test in Task 2:

1. Overdue item (km already passed): shows "overdue by X km", ranks first, no negative "in -300 km".
2. Item with only a time interval (brake fluid) or `avgMonthlyKm = 0`: the date comes from time, with no division by zero.
3. Everything OK: status reads "All good", the next step block shows a calm empty state, no crash on `null`.
4. Inspect item flagged "needs replacement": it becomes actionable, uses its price data, and enters the forecast.
5. Tip pool of length 1: `pickTip` returns 0 and does not loop forever.

---

### Task 1: Scaffold and theme

**Files:**
- Create: the project via `npx create-expo-app@latest . --template blank-typescript`
- Create: `src/theme/tokens.ts`, `src/theme/motion.ts`, `src/theme/haptics.ts`
- Modify: `App.tsx`, `tsconfig.json` (alias `@/*`), `babel.config.js` (if the Reanimated plugin is required by the SDK)

**Interfaces (produces):**
- `colors`, `space`, `radius`, `type` exported from `tokens.ts`
- `springs.sheet`, `springs.gentle`, `stagger(index): number` exported from `motion.ts`
- `haptics.sheetOpen()`, `haptics.sheetClose()`, `haptics.success()`, `haptics.select()` exported from `haptics.ts`

- [ ] Install the dependencies with `npx expo install …` so versions match the SDK.
- [ ] Run `git init` and make the first commit.
- [ ] In `App.tsx`, load the fonts and wrap the app in `GestureHandlerRootView`, `SafeAreaProvider` and `BottomSheetModalProvider`, with a dark background.
- [ ] Verify:
  - `npx tsc --noEmit` exits with code 0,
  - the app opens in the iOS simulator through Expo Go and shows a dark screen in Montserrat.
- [ ] Commit `chore: scaffold expo app with theme tokens`.

### Task 2: Domain and seed data (TDD)

**Files:**
- Create: `src/domain/types.ts`, `schedule.ts`, `forecast.ts`, `garage-reducer.ts`, `tips.ts`
- Create: `src/domain/__tests__/schedule.test.ts`, `forecast.test.ts`, `garage-reducer.test.ts`, `tips.test.ts`
- Create: `src/data/garage.json`, `src/data/load-garage.ts`

**Interfaces (produces):**

```ts
type PriceRange = { min: number; max: number };
type PriceTiers = { economy: PriceRange; standard: PriceRange; premium: PriceRange };
type Vehicle = {
  id: string; make: string; model: string; engine: string; year: number;
  plate: string; odometerKm: number; avgMonthlyKm: number;
};
type ServiceItem = {
  id: string; name: string; kind: 'replace' | 'inspect'; partSpec: string;
  image: string; tips: string[]; priceTiers: PriceTiers; laborCost: PriceRange;
  lastReplacedKm: number; lastReplacedDate: string;
  intervalKm?: number; intervalMonths?: number;                  // replace
  typicalLifeKm?: PriceRange; checkEveryKm?: number;              // inspect
  lastCheckedKm?: number; lastCheckedDate?: string; replacementFlagged?: boolean;
};
type ItemStatus = 'overdue' | 'soon' | 'checkDue' | 'ok';
type ItemSchedule = {
  item: ServiceItem; status: ItemStatus;
  dueDate: Date | null; kmLeft: number | null; trigger: 'km' | 'time' | null;
  kmSinceReplaced: number;
};
type Forecast = { replacements: number; parts: PriceRange; service: PriceRange };
type GarageState = { vehicle: Vehicle; items: ServiceItem[] };
type GarageAction =
  | { type: 'markReplaced'; itemId: string; today: string }
  | { type: 'markInspected'; itemId: string; result: 'ok' | 'needsReplacement'; today: string }
  | { type: 'updateOdometer'; km: number };

getSchedule(item: ServiceItem, vehicle: Vehicle, today: Date): ItemSchedule
getSchedules(state: GarageState, today: Date): ItemSchedule[]        // sorted by urgency
getNextStep(schedules: ItemSchedule[]): ItemSchedule | null
getAttentionCount(schedules: ItemSchedule[]): number
getForecast(state: GarageState, today: Date, horizonMonths: 3 | 12): Forecast
garageReducer(state: GarageState, action: GarageAction): GarageState
pickTip(tips: string[], previousIndex: number | null, random?: () => number): number
```

**Rules:**
- `soon` means within 30 days or 1,500 km.
- Urgency order is overdue, then flagged, then soon, then checkDue, then ok; ties go to the earlier `dueDate`.
- The forecast uses the standard tier; service = parts + labour.
- Occurrences are stepped by the interval until the horizon ends.

**Seed data** (`today` fixed to `2026-12-18` in the tests):
- Vehicle: Skoda Octavia 1.5 TSI, 2019, `WX 4821K`, 141 800 km, 1 400 km a month.
- Items:
  - oil and filter: 15 000 km / 12 months, last replaced at 128 000 km on 2026-06-01,
  - air filter,
  - cabin filter: 12 months,
  - brake fluid: 24 months only, last replaced 2025-03-01,
  - spark plugs,
  - front brake pads (inspect): typical life 30–60k km, check every 15 000 km, last replaced at 104 000 km.

- [ ] Write the failing tests:
  - `oil is due by km`: `kmLeft === 1200`, `trigger === 'km'`, `status === 'soon'`
  - `brake fluid is due by time`: `dueDate` is `2027-03-01`, `trigger === 'time'`, `status === 'ok'`
  - `zero avg monthly km falls back to time`: `trigger === 'time'`, no `NaN`
  - `passed interval is overdue`: odometer 144 000 gives `status === 'overdue'` and `kmLeft === -1000`
  - `pads need a check, not a replacement`: `status === 'checkDue'`, `dueDate === null`
  - `pads checked ok are ok`: after `markInspected ok`, `status === 'ok'`
  - `flagged pads become actionable and enter the forecast`
  - `forecast excludes unflagged inspect items`
  - `oil occurs twice in 12 months`: count 2 for oil, and `parts.min` equals the sum of the standard minimums
  - `markReplaced resets the interval`: `lastReplacedKm === odometerKm`, new `kmLeft === 15000`
  - `odometer cannot go backwards`: the state is returned unchanged
  - `all items ok yields null next step`
  - `pickTip never repeats` (100 runs), and `pickTip with one tip returns 0`
- [ ] Run `npx jest src/domain`. Expected: FAIL (modules missing).
- [ ] Implement the domain files and the typed `load-garage.ts`.
- [ ] Run `npx jest src/domain`. Expected: all pass. Run `npx tsc --noEmit`. Expected: exit code 0.
- [ ] Commit `feat(domain): service scheduling, forecast and garage reducer`.

### Task 3: Home screen

**Files:**
- Create: `src/state/use-garage.ts`, `src/utils/format.ts`
- Create: `src/components/` `plate.tsx`, `car-hero.tsx`, `odometer-status.tsx`, `next-step.tsx`, `plan-list.tsx`, `forecast-line.tsx`
- Create: `src/screens/home-screen.tsx`, `assets/car.png`, `assets/parts/*.png`

**Interfaces:**
- Consumes the Task 2 API.
- Produces `useGarage(): { vehicle, schedules, nextStep, attentionCount, forecast, dispatch }`.
- Produces `formatKm(n)`, `formatPriceRange(r)`, `formatDueLabel(s: ItemSchedule)`.
- Each component takes plain props and an `onPress(itemId)` callback.

- [ ] Get the images:
  - car: a generated side-profile PNG with a transparent background and no badges (time-box 10 min; fallback: an SVG silhouette as in the mockup),
  - parts: generated or free-licence images (fallback: an icon tile).
- [ ] Build the layout according to the variant A mockup: `ScrollView` with `contentInsetAdjustmentBehavior="automatic"`, hierarchy made by typography, hairline dividers, no cards.
- [ ] Verify in the simulator with a screenshot: plate, car, odometer, the status "1 rzecz wymaga uwagi", the next step with both costs, a plan with a "kontrola" tag on the pads, and the 12-month forecast line.
- [ ] Commit `feat(home): garage screen driven by seed data`.

### Task 4: Service sheet

**Files:**
- Create: `src/features/service-sheet/` `service-sheet.tsx`, `price-tiers.tsx`, `mechanic-tip.tsx`

**Interfaces:**
- `ServiceSheet` takes `{ schedule: ItemSchedule | null; onReplaced(id); onInspected(id, result); onDismiss() }`.
- It uses `pickTip` and keeps the previous tip index per item in a ref.

**Contents:**
- part image and spec,
- three tier bars, with standard marked "polecana",
- a labour line, kept separate from parts,
- the tip,
- primary action: "Oznacz jako wymienione" for replace items, or "Sprawdziłem: OK" / "Do wymiany" for inspect items.

- [ ] Use `BottomSheetModal` with a backdrop and pan-to-close, dynamic sizing, and `#1A2029` as the background.
- [ ] Verify in the simulator:
  - tapping the next step opens the sheet,
  - a swipe closes it,
  - reopening it shows a different tip,
  - marking an item as replaced makes the next step change and the forecast recalculate.
- [ ] Commit `feat(sheet): service decision sheet with price tiers and actions`.

### Task 5: Motion and haptics

**Files:**
- Modify: the components from Tasks 3 and 4.

**Motion:**
- The car enters from the right with a spring and fade.
- The odometer, status and next step follow with `FadeInDown` and `stagger(i)` (60 ms).
- The sheet content is re-keyed on every open and appears in a stagger.
- Tier bars grow from width 0.
- Plan rows reflow with `LinearTransition`.
- Pressables scale to 0.97.
- `ReduceMotion.System` is respected everywhere.

**Haptics:**

| Moment | Feedback |
|---|---|
| Sheet opens | `sheetOpen` (Medium) |
| Sheet closes | `sheetClose` (Light) |
| Replaced / checked | `success` |

- [ ] Verify on the simulator by recording a short clip: the motion is smooth, with no jump on close. Haptics are checked on the call sites, since the simulator has no haptics.
- [ ] Commit `feat(motion): entry choreography, sheet stagger and haptics`.

### Task 6: Verification and README

- [ ] Verification gate (fresh runs, outputs read):
  - `npx jest` reports 0 failures,
  - `npx tsc --noEmit` exits with code 0,
  - a cold start in the simulator shows no red screen and no warnings in the Metro log,
  - the spec is checked line by line.
- [ ] README:
  - how to run in the simulator,
  - the decisions (3–5 sentences),
  - the AI workflow,
  - next steps (the nice-to-haves that weren't built).
- [ ] Commit `docs: readme`.

## Nice to have

In order; drop from the bottom if time runs out:

1. Odometer update by tapping the number: a sheet with a numeric input, then `updateOdometer`, a success haptic and a rolling-digit animation. Tests already cover the reducer.
2. A 3 / 12-month toggle on the forecast line, with a `select` haptic.
3. A spotlight and floor shadow under the car (`expo-linear-gradient`; CSS gradients need a dev build, not Expo Go).
4. Persisting state with `expo-sqlite/kv-store` or AsyncStorage.
5. The km timeline under the car (variant C).
6. A check on the Android emulator.
