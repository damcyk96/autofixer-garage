# AI workflow — how this app was built

This document describes how **Autofixer Garage** was built in a single working session with an AI coding agent. It covers what we did, who decided what, and what we learned. Everything below comes from the session transcript and the git history. Nothing here is a template.

## 1. Summary

| | |
|---|---|
| **Agent** | Claude Code in the Claude desktop app (Code tab), model Claude Opus 5.5 |
| **Tooling the agent used** | shell and git, a Chrome browser to research pl.autofixer.com, an iOS Simulator controller (iPhone 17 Pro Max), and `adb` for the Android emulator (Pixel 8) |
| **Damian's role** | Product owner and reviewer. He set the goals and constraints, chose between options, and rejected or redirected proposals. |
| **AI's role** | Discovery partner (it asked questions and challenged assumptions), implementer (domain logic, UI, tests) and verifier (`tsc`, lint, Jest, and running the app on both platforms) |
| **Time budget** | 2 hours for the whole task, with 10–15 minutes planned for discovery. After the core app shipped, Damian extended the session: *„Mamy czas jeszcze”* ("we still have time"). |
| **Language rule** | Conversation in Polish. Code, identifiers and docs in English. The UI is in Polish. |

The working style was set in the very first message. Damian asked the agent to ask *one question at a time* and to *question his assumptions*. He also asked that no major product or technical decision be made without discussing it with him.

## 2. Discovery

1. **Requirements extraction.** Damian pasted the full recruiter correspondence and asked for no code yet. The agent sorted the content into seven groups:
   - functional requirements,
   - technical requirements,
   - non-functional requirements,
   - acceptance criteria,
   - deliverables,
   - areas left open to us,
   - ambiguities.

   The key requirements were:
   - Expo, React Native and TypeScript, running in an emulator;
   - local JSON data, no backend;
   - one start screen with real, data-driven logic;
   - a drawer with random text, an image and a chart;
   - spring motion, gesture close and haptics;
   - deliverables: a README, a decisions write-up, a 30–60 s recording, and a mandatory AI session export.
2. **Brainstorming skill.** Damian asked the agent to download the `brainstorming` skill (obra/superpowers) and use it. The agent read the skill and skipped its local mockup server: it would have had to review that code first, and we did not need it.
3. **Research.** The agent browsed pl.autofixer.com. Autofixer is an online car-parts shop with VIN-based part matching and fast delivery.
4. **Three concepts**, each with the user problem, the value delivered, and how it fits on one screen:
   - **A „Mój garaż”** (My garage): the state of the car, and what is due next.
   - **B „Zamówienie w drodze”** (Order on its way): delivery and fitting tracker. Its weakness: the screen is empty on most days.
   - **C** A shop tailored to your car. Its weakness: it is just the website moved into an app.

   A comparison table recommended A. Damian chose A.
5. **Damian's challenge.** He accepted A but questioned a key assumption. Mileage works for filters and oil, *„ale co np. z klockami hamulcowymi? Nie możemy sugerować, że znamy ich rzeczywisty stan”* ("but what about brake pads? We can't suggest we know their real condition"). From this came a lasting rule: **inspection items are checks, never a wear percentage.** Damian also added the financial angle: part prices and upcoming expenses, which ties the app to Autofixer's core business.

## 3. Brainstorming & UX

Damian answered the agent's questions about the user's goal, the main action on the screen and the drawer's value. Then he set the direction:

- **Service-first.** The finance view supports decisions; it is not the product itself. Within seconds the user should know three things: does the car need action, what to do next, and roughly what it costs.
- **The drawer is a decision card** for one part, comparing price tiers (economy, standard, premium).
- **Rules he added:**
  - marking a part as replaced moves its next due date;
  - the cost of buying the part is always shown separately from the cost of the full service;
  - the 3–12-month forecast must take mileage into account;
  - an inspection is not a replacement.
- **Visual direction.** Damian chose concept 1 „Garaż wieczorem” ("garage in the evening"), then layout **variant A** from static mockups the agent rendered. His brief:
  - treat Autofixer's visual identity as a starting point, not a design system, because this is a separate product, not a mobile shop;
  - premium, in the spirit of the BMW and Porsche apps;
  - the car as the hero, with lots of space;
  - few cards and borders;
  - orange as an accent only;
  - subtle motion.

## 4. Planning

- **Spec and technical plan before any code.** At Damian's request the agent wrote [`SPEC.md`](./SPEC.md) and [`PLAN.md`](./PLAN.md). They cover:
  - libraries, with reasons;
  - app structure and who owns what;
  - the data model and how due dates and costs are calculated;
  - motion, gestures and haptics;
  - where the car graphics come from;
  - how correctness is verified;
  - the order of work, split into must-have and nice-to-have.

  Damian's preferences: TypeScript, business logic separated from the UI, and popular libraries. He approved the plan with *„Zatwierdzam, zaczynaj”* ("approved, go").
- **Skills analysed before installing.** Damian asked for `writing-plans`, `building-native-ui` (expo/skills) and `verification-before-completion`, with one condition: *„Nie chcę, żeby sam proces generował więcej pracy niż implementacja produktu. Przed instalacją przeanalizuj zawartość skilli.”* ("I don't want the process to generate more work than the product itself. Analyse the skills before installing.") The agent read all three and reported what it would take from each and what it would skip:
  - **writing-plans:** kept the plan headers, explicit files per task, and the TDD loop for domain logic. Dropped the commit per step and the separate review agents per task, because of the time budget.
  - **expo-native-ui / building-native-ui:** applied for styling rules (`borderCurve: 'continuous'`, `boxShadow`, `process.env.EXPO_OS`, `React.use`), Expo Go first, and native tabs.
  - **verification-before-completion:** no claim of "done" without fresh output from `tsc`, lint and Jest, plus a look at the running app.

## 5. Implementation timeline

Domain logic is pure TypeScript with no React imports:
- schedules, forecast, timeline;
- the garage and fleet reducers;
- odometer and custom-item parsing.

It was written test-first with Jest. The UI reads it through one hook (`use-garage.ts`) and, after the tabs change, through a context provider.

| Iteration | Commits | What changed |
|---|---|---|
| Scaffold + domain | `14dba4a`, `a3e7260` | Expo app, theme tokens, schedule/forecast/reducer with tests |
| MVP screen + drawer | `8d97fd3`, `45a9483`, `e3bc5fb`, `ace377d` | Garage home driven by seed JSON, decision sheet (part locator, price tiers, mechanic tip, actions), motion, README |
| Feedback: "the bounce is annoying" | `efb3b91` | Sheet overshoot removed, content springs critically damped |
| Remaining nice-to-haves | `da0a194`, `8e98bbd`, `307ca5b` | Odometer update with validation, 3/12-month forecast toggle, persistence (expo-sqlite kv-store), km timeline, Android fixes |
| Six extra features | `a4a37ec` | Service history, undo, multiple cars, custom tasks, DIY guides, part fitment (OE numbers + "Kup w Autofixer") |
| Navigation | `3cb17cc` | Expo Router native tabs (Garaż / Historia / Koszty), speed dial on Android, system action sheet on iOS |
| Car appearance | `a902270` | Paint colour and body style (liftback, estate, hatchback, SUV) |
| Conventions refactor | `39f3381` | One component per file, PascalCase component files, both enforced by ESLint |
| Audit must-fix | `6e4874e` | A mistyped odometer reading can be corrected down to the last recorded service (TDD) |
| Publishing | — | Public GitHub repo created. A professional README, CI and this document were being written by parallel subagents when this was written. |

The ponytail-audit skill was not installed, because its install command pulls a third-party repository. The agent read its instructions and ran it by hand as a read-only review. It produced one must-fix (odometer typo cannot be undone), one should-fix (`today` is computed only once, at launch), two nice-to-haves, and a "lean" list (unused dependencies, a dead prop, a duplicated constant).

## 6. Human feedback & decisions

| AI proposed | Damian decided | Outcome |
|---|---|---|
| Drawer with a part-wear indicator (concept A draft) | The app cannot know real wear | Inspection items are "worth checking", with no wear %. They enter the forecast only when flagged. |
| Recruiter-style "random text, image, chart" in the drawer | Give it real value: a decision card | Random mechanic tip, car with a part marker, price-tier bars |
| Generate the car image with Figma AI (paid credits) | No paid actions without permission | Hand-drawn SVG car, later with 4 body styles |
| Default spring sheet | *„bouncing na bottom sheet jest irytujący, jest to przesadne”* ("the bounce is annoying, overdone") | `overshootClamping`, critically damped springs |
| Three of the six extra features | *„Wszystkie sześć”* ("all six") | All six shipped in one iteration |
| Tabs + speed dial on both platforms (Damian's initial idea) | Accepted the agent's counter-proposal | FAB only on Android (Material); "+" with the system action sheet on iOS (HIG) |
| Keep kebab-case file names (the Expo convention; the agent pushed back) | *„PascalCase + 1 komponent”* | Component files in PascalCase, one component per file, enforced by lint; logic files stay kebab-case |
| Fix must-fix and should-fix from the audit | *„Napraw tylko must fix”* ("fix only the must-fix") | Odometer correction shipped; the other findings are documented as known limitations |
| — | Analyse every skill before installing it | Skills summarised (what we take, what we skip) before use |

## 7. Verification loop

Every iteration ended with the same gate: `npx tsc --noEmit`, `npx expo lint` and `npx jest`, then a look at the running app.

- **Test count over time** (the counts noted in the session): **53** after the six features → **57** after car appearance → **62** after the odometer fix. All passing, with `tsc` and lint clean at each commit.
- **Platforms.** iOS in Expo Go on the iPhone 17 Pro Max simulator, driven by taps and screenshots. Android in Expo Go on a Pixel 8 emulator via `adb` (`input tap`, `screencap`).

Bugs found by looking at the running app, not by tests:

| Symptom | Cause | Fix |
|---|---|---|
| The custom-task sheet stayed open after a successful save | A focused text input blocked the sheet's dismiss | `Keyboard.dismiss()` before `dismiss()`; verified by adding "Wymiana opon" |
| The top-right "+" was hidden under Expo Go's gear button | Expo Go dev overlay | Open with `exp://…?__expo_disable_fab=1` |
| Android showed empty icons; the plates sat under the status bar | SF Symbols are iOS-only; the top inset was missing | Glyph fallbacks in `Icon`, an explicit top inset |
| Undo "didn't work" | The agent's taps arrived after the toast had expired, or while the sheet was still closing | Toast lengthened to 7 s; undo re-verified while visible |
| "25–25 zł" in Costs | Flat price range | Single amount when min equals max |
| SUV mirror floating below the window line | Shared geometry across body styles | Per-body mirror offset |

Haptics are wired up but could not be verified, because the simulator has no haptics engine.

## 8. What worked / what didn't

**Worked**
- One question at a time during discovery. It surfaced the brake-pad wear issue before any code existed.
- A pure, test-first domain. Features like undo, multiple cars and the odometer floor were mostly reducer changes plus tests, and the UI followed.
- Small commits per iteration, each gated by `tsc`, lint and Jest.
- Checking on a real device runtime. Several bugs (the keyboard blocking the dismiss, the Android icons) never showed up in tests.
- Reading skills critically. Their useful parts were kept, and the heavy process parts (a commit per step, review agents per task) were dropped.

**Didn't work as well**
- Simulator automation is timing-sensitive. Taps sent before a sheet or action sheet settled were lost, and this once looked like an app bug.
- Discovery and planning took about 30 minutes instead of the planned 10–15, because the visual mockups added a round.
- Bumping the persistence key during development wiped local test data. Acceptable for a demo, but noted as a limitation.
- Long sessions overflowed the agent's context twice and were continued from summaries. Decisions had to be restated in those summaries so they would not be lost.

## 9. Reproducing / evidence

- **Session export:** the full AI session is provided separately with the submission (Claude Code `/export`), as the task requires.
- **History:** `git log --oneline` matches the timeline above.
- **Plans:** [`docs/SPEC.md`](./SPEC.md) and [`docs/PLAN.md`](./PLAN.md) are the documents approved before implementation.
- **Checks:** `npm run typecheck`, `npm run lint`, `npm test`.
