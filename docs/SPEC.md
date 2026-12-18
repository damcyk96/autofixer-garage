# Autofixer Garage — product spec

Status: approved in discovery (2026-12-18).



**What it is.** The start screen of a standalone Autofixer app for drivers: a personal digital garage, not a mobile version of the shop.

**Goal.** Informed car management. Within a few seconds of opening the app, the driver knows:

1. whether the car needs any action,
2. what to do next,
3. roughly what it will cost.

Cost information supports decisions; it is not the headline.

**Principles**

- We only show what we actually know.
  - Replace items (oil, filters, brake fluid) are scheduled by the manufacturer's km/time interval, whichever comes first.
  - Inspect items (brake pads, discs, tyres) never show a wear level. The app says how long it has been since replacement and asks the driver to check; the driver's answer is the source of truth.
  - Inspect items are never counted as upcoming spend.
- Part cost and full service cost (parts plus labour) are always shown separately, as ranges marked "approx.".
- The forecast takes mileage into account: the average monthly km turns a km interval into a date.

**Visual direction: "Garage at night", variant A (Showroom)**

- Fully dark UI; Autofixer's navy and orange are the starting point, not a rigid system.
- The car is the hero of the screen.
- Montserrat, generous spacing, hierarchy made with type rather than cards, hairline dividers, almost no borders or decoration.
- Orange is used only as an accent: attention dot, recommended tier, tip marker.
- The drawer is one tone lighter than the screen, so the two read as one surface.

**Home screen hierarchy**

1. Plate and car name.
2. The car itself.
3. Odometer and a one-line status, such as "1 item needs attention".
4. Next step: what, when (km and an approximate date), part cost and service cost.
5. Plan: upcoming replacements and items due for inspection.
6. A quiet forecast line, for example "12 months · 3 replacements · parts approx. 640 zł".

**Drawer: the decision card for one item** (opened by tapping the next step or any plan row)

- Part image and part spec.
- Price tiers for the parts alone (economy, standard, premium) as horizontal bars, with standard recommended.
- Labour cost shown on its own line.
- A "Mechanic's tip", randomly picked on every open from that item's tip pool.
- Primary action: "Mark as replaced" for replace items, or "Checked: OK" / "Needs replacement" for inspect items.

**Interactions**

- Tap an item to open the drawer.
- Mark an item as replaced or checked. The next due date is recalculated, the screen updates, and a success haptic plays.
- Close the drawer with a swipe down or a backdrop tap.

**Language.** Code, names and docs are in English. UI copy is in Polish, since the product targets the Polish market.

