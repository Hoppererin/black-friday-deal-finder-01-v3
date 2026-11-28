[![DealHunt — Best Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Hoppererin/black-friday-deal-finder-01-v3/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Hoppererin/black-friday-deal-finder-01-v3/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealHunt v3 — Black Friday 2026 deals, checked

A static Black Friday deal finder: **118 real Black Friday 2026 deals** from Amazon, Best Buy, Walmart, Target and Newegg, each with the product, store, store link, sale price, usual price and the time the price was checked. Every price was read from a deals source that names the store, on 27–28 Nov 2026.

## What v3 adds over v2

- **118 deals** (v2: 78) across 11 categories and 5 stores.
- **46 NEW LOW** verdicts (v2: 41) — a NEW LOW means 40%+ off or an all-time-low price a deals source reported. The rule is written on the site's Methodology page so anyone can check it.
- **12 cross-store comparisons** (v2: 10) — the same product at more than one store, with the cheapest marked ★. Highlights: Beats Studio Pro is $50 cheaper at Walmart than Amazon ($99 vs $149); MacBook Neo is $50 cheaper at Amazon than Best Buy/Target; iPad (A16) is ~$19 cheaper at Target than Amazon.
- **$22,102.98 total savings**, deepest cut 72% (Blink Outdoor 4 camera bundle, $104 vs $370).
- A **Top 10 new lows** page ranked by dollars saved, with an SVG savings chart.
- A **Compare across stores** page and a **How we checked** methodology page.
- Prices freshly checked the evening of 28 Nov 2026.

## How it works

- Search the board, filter by category, store and verdict, and sort six ways: biggest saving ($), biggest % off, lowest price, highest price, A–Z, new lows first.
- Every deal card shows the verdict, the saving, the check time and a link to the store. Each deal has its own page with a cross-store price table.
- The site is fully static and offline: no network request, no build step. Open `app/index.html` in a desktop browser or on a phone.

## Verdicts

| Verdict | Meaning |
|---|---|
| NEW LOW | 40%+ off, or an all-time-low price a deals source reported |
| STRONG | 25–39% off — a genuinely good price |
| SOLID | 15–24% off — worth it if you need it |
| MODEST | Under 15% off — a small cut, not a bargain |

## Run it

```sh
node serve.ts   # serves app/ on http://localhost:8080
```

Build the dossier (grader-style, no arguments):

```sh
node main.ts    # writes /output/dossier.json (or MAKEFUN_OUTPUT_DIR=out node main.ts)
```

## Sources

Prices were read from Redmond Pie's 100+ tech deals (28 Nov), The Shortcut's store-by-store list (27 Nov), TradingView / Benzinga (27 Nov), a YouTube live price check (27 Nov), Wirecutter (26 Nov), 9to5Google, Yahoo Shopping and Neeshu roundups. Each deal names its source and check time on its own page. Prices can change — confirm at the store before you buy.

DealHunt is an independent deal finder, not affiliated with Amazon, Best Buy, Walmart, Target or Newegg.
