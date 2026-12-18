# Autofixer Garage

**A service-first digital garage for Autofixer drivers: open the app and know in seconds whether your car needs anything, what to do next and what it will cost.**

[![CI](https://github.com/damcyk96/autofixer-garage/actions/workflows/ci.yml/badge.svg)](https://github.com/damcyk96/autofixer-garage/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-62%20passing-brightgreen)

<p align="center"><img src="docs/media/demo.gif" alt="Demo: decision card, mark as replaced, undo, switch car, costs and history" width="300"></p>

<p align="center"><b><a href="docs/media/demo.mp4">▶ Full demo video (51 s, Polish captions)</a></b></p>

## Product overview

**"Mój garaż"** is the start screen of a driver app for [Autofixer](https://pl.autofixer.com/), an online car-parts shop. It is built around the driver's own car rather than a dashboard, and it answers three questions in order:

1. **Does the car need attention?** The odometer and a one-line status.
2. **What's next?** One clear next step, with the part cost and the full service cost (parts plus labour) shown separately.
3. **What's coming?** The plan, a "road ahead" line showing replacements by distance, and a 3- or 12-month cost forecast.

Each item opens a decision card: where the part is on the car, price tiers, a matching OE part number, a "Buy at Autofixer" button and a DIY guide. That is where the app connects to Autofixer's business: the parts the driver needs, at the moment they need them.

The UI is in Polish, because the target market is Poland. The code and docs are in English.

## Screenshots

| Garage | Decision card | History | Costs |
|:-:|:-:|:-:|:-:|
| <img src="docs/media/garage.png" width="200"> | <img src="docs/media/decision-card.png" width="200"> | <img src="docs/media/history.png" width="200"> | <img src="docs/media/costs.png" width="200"> |

| Appearance | Quick actions (iOS) | Speed dial (Android) |
|:-:|:-:|:-:|
| <img src="docs/media/appearance.png" width="200"> | <img src="docs/media/quick-actions-ios.png" width="200"> | <img src="docs/media/speed-dial-android.png" width="200"> |

## Quick start

**You need:**
- Node 20 or newer.
- An iOS simulator (Xcode) or an Android emulator. Expo Go installs itself on first run.
- Or the Expo Go app on a phone.

```bash
npm install
npx expo start
```

Then press `i` for iOS or `a` for Android. Everything runs in Expo Go; you don't need a custom native build.

```bash
npm test            # Jest, domain unit tests
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint, including the file-naming rules
```

**Demo reset:** long-press the active licence plate to restore the sample data, for example before recording.

## Features

**Garage (home tab)**
- **Car hero:** an SVG car in your paint colour and body style.
- **Road-ahead line:** upcoming replacements placed by distance.
- **Odometer:** status line plus an editable reading.
- **Next step:** the most urgent item, with the parts cost and the service cost shown separately.
- **Quiet plan list** of everything else.

**Odometer update**
- Every due date, the forecast and the timeline recalculate.
- Validated: an implausible jump is rejected, and a typo can be corrected down to the last recorded service.

**Decision card** (bottom sheet, swipe to close)
- Part locator on the car.
- Price tiers for the part alone: economy, standard (recommended) and premium.
- Labour shown on its own line, with the full service total next to it.
- A rotating mechanic's tip.
- **OE fitment** for the car, plus a **"Kup w Autofixer"** (Buy at Autofixer) button.
- **DIY guide:** difficulty, time, tools and steps.

**Inspections and replacements**
- Wear parts such as brake pads are **checked, not predicted**. Your check result ("OK" or "needs replacing") becomes the data.

**Undo**
- Every "replaced" or "checked" action shows a 7-second toast with **Cofnij** (Undo), which restores the exact previous state.

**History tab**
- Every service grouped by year, with date and mileage.
- Filter chips per part.

**Costs tab**
- 3- or 12-month forecast: totals for parts only and with service.
- A per-item breakdown with how often each falls due and when.

**More cars**
- Several cars, switched by tapping the licence plates.

**Custom tasks**
- Your own routine, e.g. "washer fluid every month", by km and/or months, with an optional cost.

**Appearance**
- Tap the car to choose the body style (liftback, estate, hatchback, SUV) and the paint (6 colours).

**Quick actions, native to each platform**
- **iOS:** a "+" button that opens the system action sheet.
- **Android:** a Material speed-dial FAB. The hardware Back button closes it.
- **Actions:** update mileage, log a completed service, add a custom task.

**Navigation**
- Native tab bar through Expo Router: Liquid Glass on iOS, Material on Android.

**Feel**
- Reanimated springs everywhere, with no overshoot on sheets.
- Haptics: open/close, success, selection.
- Reduce Motion is respected.

**Persistence**
- State is saved on the device and is there after a restart.

**Splash screen and app icon**
- One mark for both: the car from the app on its "road ahead" line, with the orange "today" dot, on the app's dark background.
- The splash stays up until the fonts are loaded, then fades out, so the first frame is the finished garage.

## Product decisions

- **Service-first.** Of three concepts explored, this one was chosen over a budget-first concept and a parts-catalogue concept. The screen should be useful every day, not only when the driver is shopping. Costs support the decision but don't lead it.
- **Never pretend to know wear.** The app can't know how worn your brake pads are, so it shows no "% wear" bar. Wear items are inspection prompts, and the driver's answer becomes the data.
- **Part cost and service cost are always separate.** The driver decides between doing the job themselves and going to a garage.
- **The car is the hero; orange is an accent.** The premium, dark "garage in the evening" direction takes after OEM car apps. Orange appears only where action is needed.
- **Platform-native quick actions.** A FAB follows Material Design, so only Android gets one. iOS uses an action sheet, as Apple's Human Interface Guidelines suggest.

## Technical decisions

- **Expo Router with native tabs** (`expo-router/native-tabs`): routes live in `src/app`, screens in `src/screens`.
- **Domain logic stays apart from the UI.** `src/domain` is plain TypeScript with no React. It covers scheduling, the forecast, the timeline, odometer rules, custom-task parsing and the reducers, and it is unit-tested.
- **Fleet reducer.** `FleetState` holds several cars. Garage actions are delegated to the active car, and an action that changes nothing returns the same object.
- **History events store a snapshot.** Each event keeps the item's previous state, so undo restores it exactly. Undo is allowed only for the latest event of an item that still exists.
- **Persistence:** the `expo-sqlite` key-value store.
  - It is read synchronously on start, so there is no flash of sample data.
  - Stored data is checked on load, and invalid data falls back to the seed.
- **Sheets:** `@gorhom/bottom-sheet`, with a sticky footer for the actions.
- **Motion:** Reanimated 4, with shared spring presets. Sheets use critical damping, so they don't overshoot.
- **The car is SVG** (`react-native-svg`). It has 4 body shapes in one viewBox, and the wheels sit in the same place on all of them, so part markers line up on every body.
- **One component per file, and component files are PascalCase.** ESLint enforces this with `react/no-multi-comp` and a small local `file-naming` rule.
- **No backend.** A JSON seed (`src/data/garage.json`) with two cars, their service items and history.

## AI workflow

Built in pair-programming sessions with Claude Code, with every product decision kept for me.

- **Discovery:** a brainstorming skill, one question at a time. It produced three concepts and static mockups before any code.
- **Planning:** I had the agent read each skill before installing it and use it critically: `writing-plans`, `expo-native-ui` / `building-native-ui` and `verification-before-completion`.
- **Building:** domain logic was written test-first. The UI was checked in the iOS simulator and the Android emulator after each step, through simulator tooling.
- **Review:** [`ponytail-audit`](https://www.ui-skills.com/skills/dietrichgebert/ponytail-audit) ran as a read-only code review.

The full process, from discovery to the iterations, is in **[docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md)**. The shot list for the demo recording is in [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md). The full AI session (prompts, replies and tool calls) is in **[docs/AI_SESSION_EXPORT.md](docs/AI_SESSION_EXPORT.md)**.

## Human review

Places where I overruled or steered the AI:

- **No "% wear" for parts.** An early concept showed brake-pad wear. I rejected it because the app can't know wear, and inspection items came out of that decision.
- **Less bounce.** The bottom sheet's spring overshoot felt excessive, so it now runs with critical damping.
- **File conventions.** I asked for PascalCase component files and one component per file. The result was a refactor of 31 files, 10 extracted components and a lint rule so it stays that way.
- **Scope.** The AI recommended three extra features. I chose all six: history, fitment, multiple cars, DIY guides, undo and custom tasks.
- **Audit triage.** From the audit, I chose to fix only the must-fix (a mistyped odometer reading couldn't be corrected) and to leave the rest as documented limitations.
- **Process rules.** The agent had to analyse skills before installing them and couldn't use paid actions (e.g. Figma AI credits) without permission. It also had to discuss product and technical decisions with me first.

## Verification

| Check | Result |
|---|---|
| Jest (domain) | **62 tests, 8 suites, all passing** |
| `tsc --noEmit` | clean |
| `expo lint` | clean, including the naming and one-component rules |
| iOS | checked manually in the simulator (iPhone 17 Pro Max, Expo Go) |
| Android | checked manually in the emulator (Pixel 8, Expo Go) |

The tests cover scheduling (overdue, time-only intervals, zero mileage, flagged inspections), the forecast, the km timeline, the reducers (history, undo rules, custom items, appearance), the fleet reducer, odometer validation and custom-task parsing.

CI ([`ci.yml`](.github/workflows/ci.yml)) runs the typecheck, lint and tests on every push.

## What we deliberately left out

Each cut keeps the demo focused on one question: *what should I do with my car next, and what will it cost?*

| Cut | Why | What it would take |
|---|---|---|
| **Adding or removing cars** | Two seeded cars (Octavia, Yaris) show the multi-car logic. An "add car" flow needs make/model/engine lookup to be honest, and that is a product of its own. | VIN or registration lookup, a vehicle catalogue, and service plans per engine. |
| **Backend, accounts and sync** | The task asks for local data. Everything is local JSON plus on-device storage, so the app works offline and starts instantly. | An API for fleet state, sign-in, and conflict handling between devices. |
| **Real Autofixer catalogue, prices and cart** | There is no public API, so prices, intervals and OE numbers are illustrative. "Kup w Autofixer" opens the homepage. | Catalogue/price API, deep links to a part, fitment check by VIN. |
| **Wear estimation (% left)** | The app can't measure brake pads. Inspection prompts are honest; a fake percentage isn't. | Real data: workshop inspection results or sensor readings. |
| **Reminders and push notifications** | A good reminder needs a learned mileage rate and a server to schedule against. A naive one would nag. | Mileage learning from odometer updates, plus scheduled or remote notifications. |
| **Editing or deleting past history entries** | The most recent action can be undone with "Cofnij", which covers the common mistake. Full history editing adds UI without changing the main flow. | Edit/delete on a history row, with the plan recalculated from the remaining events. |
| **Light theme and English UI** | One premium dark look and Polish copy (the target market) instead of two half-finished variants. | Semantic colour tokens per scheme and an i18n layer. |
| **Data migrations** | The storage key is versioned; a new version starts from seed data. Fine for a demo, not for real users. | Versioned migrations of the stored fleet state. |

## Known limitations

These are rough edges inside the scope above:

- Due dates for mileage-based items come from a fixed **average monthly mileage**; the app doesn't learn it from your updates.
- "Today" is set when the app launches, so an app left open past midnight keeps the previous day until restart.
- Adding months at the end of a month can roll into the next one (31 Aug + 6 months → 3 Mar).
- Haptics can't be verified in the simulator.
- Expo Go shows its own loading screen instead of the app's splash; the splash (`expo-splash-screen` config plugin) appears in development and production builds. `.npmrc` sets `legacy-peer-deps`, because expo-router's `react-dom` peer pins a newer React than SDK 58 ships.

## Project structure

```
src/
  app/            Expo Router routes: root layout + (tabs) garage / history / costs
  screens/        HomeScreen, HistoryScreen, CostsScreen
  components/     shared UI (CarHero, CarIllustration, PlanList, SpeedDial, UndoToast, …)
  features/       bottom sheets with their own parts: service-sheet, odometer-sheet,
                  custom-item-sheet, item-picker-sheet, appearance-sheet
  domain/         pure TypeScript rules + __tests__ (schedule, forecast, timeline, reducers, odometer)
  state/          GarageProvider, useGarage, storage (expo-sqlite kv-store)
  data/           garage.json seed + loader
  theme/          design tokens, spring presets, haptics
  utils/          formatting, layout helpers
```

## Code conventions

- **One React component per file**, and the file is named after it in PascalCase (`CarHero.tsx`). Small helpers live next to their parent (`features/service-sheet/TierBar.tsx`).
- Non-component modules (domain logic, hooks, utils, data) are kebab-case `.ts` (`garage-reducer.ts`, `use-garage.ts`). Feature folders are kebab-case too.
- Routes in `src/app` follow Expo Router naming (`(tabs)/history.tsx`), since file names there are URLs.
- `npx expo lint` enforces both rules, through `react/no-multi-comp` and a small local `file-naming` rule in `eslint.config.js`.
