# Demo recording script (≤ 60 s)

On-screen captions, no voice-over. iOS simulator (iPhone 17 Pro Max) in Expo Go, portrait.

## Before recording

- Reset the demo: long-press the active plate (WX 4821K) so Octavia is active with seed data.
- Costs tab on **12 mies.**, Expo Go opened with `?__expo_disable_fab=1` (no gear button).
- Record: `xcrun simctl io booted recordVideo --codec=h264 demo.mp4`, stop with Ctrl+C.
- Captions: bottom third, white on 70% black, Montserrat or system font, 2–3 s each, max ~6 words.

## Shot list

| # | Time | On screen | Action | Caption |
|---|------|-----------|--------|---------|
| 1 | 0–5 s | Garage: Octavia rolls in, mileage counts up | Cold start of the app | **Your car, at a glance** |
| 2 | 5–12 s | "2 rzeczy wymagają uwagi", next step with part and service cost | Hold, then slow scroll to the plan | **What's next — and what it costs** |
| 3 | 12–24 s | Decision card: part locator, price tiers chart, mechanic tip, OE fitment, DIY | Tap the next step; let the sheet spring up, scroll once | **One decision card per part** |
| 4 | 24–29 s | Sheet closes | Swipe the sheet down | **Spring motion · swipe to close · haptics** |
| 5 | 29–35 s | Undo toast | Open the same item, tap "Oznacz jako wymienione", then "Cofnij" | **Mis-tap? Undo in one tap** |
| 6 | 35–41 s | Yaris: different paint, mileage, overdue air filter | Tap plate KR 7Y203 | **Several cars, each with its own plan** |
| 7 | 41–48 s | Koszty, then Historia | Tap Koszty, toggle 3 / 12 mies., tap Historia | **Costs ahead · service history** |
| 8 | 48–55 s | Appearance sheet: estate, red | Back to Garaż, tap the car, pick Kombi and red | **Make it look like yours** |
| 9 | 55–60 s | Garage with the red estate | Hold | **Autofixer Garage — Expo · React Native · TypeScript** |

## Notes

- Haptics can't be seen on video, hence the caption in shot 4.
- Keep taps deliberate: wait for each sheet to settle before the next tap.
- If it runs long, cut shot 8 first; shots 1–5 cover the task's core requirements (home screen logic, drawer with text, image and chart, spring animation, gesture close, haptics).
