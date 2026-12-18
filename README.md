# Autofixer Garage

The start screen of a driver app for Autofixer: a personal digital garage that tells you, within a few seconds of opening the app, **whether your car needs anything, what to do next, and roughly what it will cost**.

Built with Expo (SDK 58), React Native and TypeScript. There is no backend; the data is a local JSON file.

## Run it

Requirements: Node 20+, Xcode with an iOS simulator, and Expo Go (installed automatically into the simulator on first run).

```bash
npm install
npx expo start
```

Then press `i` to open the app in the iOS simulator.

Everything runs in Expo Go; no custom native build is needed. The app is designed and verified on iOS. Android should run (`a`), but it was not tested.

Checks:

```bash
npm test            # domain unit tests (scheduling, forecast, reducer, tips)
npm run typecheck   # tsc --noEmit
```

## What's on the screen, and why

The home screen is built around the driver's own car, not around a dashboard. It answers three questions in order:

1. **Does the car need attention?** The odometer and a one-line status.
2. **What's next?** One clear next step, with the part cost and the full service cost (parts plus labour) shown separately.
3. **What's coming?** A quiet plan and a forecast (3 or 12 months). Under the car, a thin "road ahead" line places upcoming replacements by distance.

Costs support the decision but never lead it, which keeps the screen useful every day rather than only when you are shopping. That is also where Autofixer's catalogue fits in naturally.

The app only shows what it can actually know:

- Oil, filters and fluids are scheduled from manufacturer intervals, by km or time (whichever comes first), with mileage turned into dates using your average monthly distance.
- Wear parts such as brake pads never get a fake wear bar. The app asks you to check them, and your answer becomes the data.

Tapping any item opens a decision card with:

- where the part sits on your car,
- price tiers for the parts alone,
- labour shown on a separate line,
- a mechanic's tip that changes every time the card opens,
- the action that updates the schedule.

Tapping the odometer updates the mileage. Every due date, the forecast and the road line recalculate, and the number counts up to the new value. The input is validated: the new reading can't be lower than the last one, and an implausible jump is rejected.

State is saved on the device (`expo-sqlite` key-value store), so marked replacements survive a restart. **Long-press the plate** to restore the sample data, which is handy before recording a demo.

## How it's built

```
src/
  domain/      pure TypeScript business rules (no React): schedule, forecast, reducer, tips — unit-tested
  data/        seed JSON + typed loader
  state/       useGarage: wires the domain to React, memoised selectors
  components/  presentational home-screen pieces
  features/service-sheet/  the drawer: part locator, price tiers, tip, actions
  theme/       design tokens, spring presets, haptics vocabulary
```

- **Data is kept apart from the view.** Components receive plain props; all rules live in `src/domain` and are covered by 30 tests. These include the edge cases: an overdue item, a time-only interval, zero average mileage, everything OK, a flagged inspection, a single-tip pool, and invalid odometer input.
- **Motion** uses Reanimated springs from shared presets:
  - the car rolls in, then the content staggers in,
  - the sheet glides open without overshoot and can be swiped closed,
  - the sheet content staggers in and the price bars grow,
  - the next step crossfades after you mark a part as replaced,
  - list rows reflow smoothly,
  - pressed items scale slightly,
  - the odometer counts up and the forecast toggle's thumb slides.
  
  Reduce Motion is respected.
- **Haptics** go through one module (`theme/haptics.ts`):
  - medium when the sheet opens,
  - light when it closes (by gesture or backdrop),
  - success when you mark a part as replaced or checked, or save the mileage,
  - a selection tick when you switch the forecast horizon.
- **Libraries:** `@gorhom/bottom-sheet`, `react-native-reanimated`, `react-native-gesture-handler`, `expo-haptics`, `react-native-svg` (for the car), `expo-sqlite` (persistence), and Montserrat as the brand typeface.
- **Brand:** Autofixer's navy and orange are the starting point, not a rigid system. Orange appears only as an accent.

## AI workflow

The whole project was built in one Claude Code session (desktop app). The exported session is attached separately.

- **Discovery.** I started with a structured brainstorming session; the agent was told not to make product decisions without me. It read Autofixer's website through the Chrome MCP to understand the business: a parts shop with VIN matching and fast delivery. It proposed three product concepts and then three static mockups of the chosen visual direction. I chose "My garage". I steered it towards a service-first framing over a budget-first one and asked for several changes:
  - separate inspection items from replacements, so we never claim to know brake-pad wear,
  - split part cost from full service cost,
  - make the forecast take mileage into account,
  - use a premium, car-centric direction inspired by OEM apps instead of a dashboard.
- **Planning.** I had the agent pull in and review three external skills (`writing-plans`, Expo's `expo-native-ui`, `verification-before-completion`) and asked it to adapt them to a 2-hour scope rather than follow them blindly. The plan went to me for approval before any code was written.
- **Implementation.**
  - The domain was written test-first.
  - The UI was checked in the iOS simulator after every task through the simulator tool: screenshots, taps, swipes and accessibility-tree reads.
  - Every feature was committed separately.
- **What I checked and corrected:** the product decisions above, the information hierarchy, and the visual direction, chosen from the mockups.
- **What the agent caught and fixed during verification:**
  - a misplaced part marker,
  - a half-width button,
  - CSS gradients that don't work in Expo Go,
  - a third-party Reanimated warning traced to the bottom-sheet library.

## Code conventions

- **One React component per file**, and the file is named after it in PascalCase (`CarHero.tsx`). Small helpers live next to their parent (`features/service-sheet/TierBar.tsx`).
- Non-component modules (domain logic, hooks, utils, data) are kebab-case `.ts` (`garage-reducer.ts`, `use-garage.ts`). Feature folders are kebab-case too.
- Routes in `src/app` follow Expo Router naming (`(tabs)/history.tsx`), since file names there are URLs.
- Both rules are enforced by `npx expo lint`: `react/no-multi-comp` and a small local `file-naming` rule in `eslint.config.js`.

## What I'd do next

- **Real car imagery** matched to the selected model, plus product photos from the catalogue in the decision card.
- **"Buy this part" from the decision card**, linked to the Autofixer catalogue with VIN-verified fitment.
- **Several cars** in the garage, with a swipe between them.
- **Service history** for each part: what was replaced, when, and at what mileage.
- **Learning the average monthly distance** from odometer updates instead of storing a fixed value.
