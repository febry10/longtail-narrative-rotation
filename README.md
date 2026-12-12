# 🔄 Solana Narrative Rotation — LongTail Recap

**A narrative-rotation tracker + daily market recap generator for Solana sectors, powered by CoinGecko data.**

Built for the CoinGecko **"Long Tail: Analytics, Data & Media with CoinGecko Data"** track on Superteam Earn. This is a **media/analytics** project: it describes where market cap is rotating between Solana narratives each day and turns that into a publishable recap (X thread + 60-second video script). It does **not** screen, score, or rank individual tokens for investment — that is the separate LongTail Radar project (AI Agents track).

## What it does

- **Dashboard** (`index.html`): live sector shares, 7d rotation table, biggest 24h movers, SOL at-a-glance — plain HTML/CSS/SVG, no JS library, no build step, no API key.
- **Recap generator** (`src/recap.mjs`): fetches the same live data and writes `recap/YYYY-MM-DD.md` (X thread of 6 posts ≤ 280 chars + 60s video script) and `recap/latest.json`.
- **Embeddable widget** (`widget.html?sector=AI`): one sector card for any blog/newsletter, with a copy-paste iframe snippet.
- **Pure rotation math** (`src/rotate.mjs`) with tests (`node --test`).

## Quick start

Requires Node.js ≥ 18. Zero dependencies.

```bash
# Dashboard — just open it, or serve it:
open index.html
# or
npx serve .

# Daily recap (live CoinGecko data, no key needed):
node src/recap.mjs
# → recap/2026-12-12.md, recap/latest.json, docs/live-dashboard.html

# Fixture mode (labeled sample data, when the API is unreachable):
node src/recap.mjs --fixture

# Tests:
node --test
```

## How CoinGecko API is used

Public API `https://api.coingecko.com/api/v3`, no key required. An optional demo-plan key is honoured via `COINGECKO_API_KEY` (see `.env.example`) but never required and never logged.

| Endpoint | Used for |
|---|---|
| `GET /coins/markets?vs_currency=usd&category=solana-ecosystem&per_page=250&price_change_percentage=24h,7d` | The whole universe: sector aggregation, rotation, movers, SOL price |
| `GET /coins/categories` | Sanity-checking category ids while building the sector map |

Attribution **"Data by CoinGecko"** appears on the dashboard, the widget, every recap file, and the snapshot page.

## How Solana is used

- The universe is the **Solana-ecosystem category** on CoinGecko (top 250 by market cap) — a read-only view of Solana on-chain token activity as reflected in market data.
- Sectors (AI, DePIN, Payments, RWA, Meme, Gaming, DeFi, L1 & Infra, Other) are narrative buckets over that universe; stablecoins and wrapped majors are reported separately and **excluded from sector shares** so USDT/USDC don't drown the narrative signal.
- Read-only: no wallet, no trading, no transactions, no private keys.

## Embed

```html
<iframe src="https://YOUR-HOST/widget.html?sector=AI" width="360" height="220" style="border:0;border-radius:12px"></iframe>
```

Sectors: `AI`, `DePIN`, `Payments`, `RWA`, `Meme`, `Gaming`, `DeFi`, `L1 & Infra`, `Other`. Full dashboard embed: same iframe pointing at `index.html` with a larger height.

## Demo video

`docs/demo.mp4` (62 seconds, English voiceover) — walks through the dashboard, the 2026-12-12 rotation (Gaming +19.3% 7d, Meme +12.9%, AI +11.3%, RWA slowest +0.7%), the biggest movers ($STONK +17.2%, $FIGHT −17.9%), the recap generator, and the embeddable widget. YouTube link: https://www.youtube.com/watch?v=tFKP6CHU29A (Unlisted, 62s, channel @FebriYudila3366).

## Screenshots

- `docs/screenshot-dashboard.png` — dashboard render of the live 2026-12-12 run. Note: headless Chrome in this VM cannot reach api.coingecko.com directly (egress goes through an authenticated proxy the browser doesn't use), so the capture shows the dashboard's honest fallback: it renders `recap/latest.json` from the live run and labels it "Snapshot 2026-12-12". In a normal browser the same page fetches live and labels itself "Live".
- `docs/screenshot-widget.png` — widget card (`?sector=AI`, same live-run snapshot fallback)
- `docs/live-dashboard.html` — static snapshot of the latest live run (same numbers as `recap/latest.json`)

## Honest limitations

- **Sector labels are heuristic**: an explicit id map + keyword fallback over CoinGecko's Solana-ecosystem list. A coin can sit in the wrong bucket; the map lives in `src/rotate.mjs` and is easy to correct.
- **Top-250 only**: the long tail beyond rank 250 in the category is not covered; shares are shares *of the covered universe*.
- **7d change is market-cap weighted** within each sector, so one giant coin dominates its sector's number (that's the point — it's a rotation of *money*, not of coin count).
- **CoinGecko rate limits**: the public demo endpoint is rate-limited; if a run hits 429 the generator falls back to the labeled fixture and says so in the output.
- **Descriptive, not predictive**: rotation describes where market cap moved. It is not a signal, not financial advice, and past rotation does not predict the next one.

## Project layout

```
index.html                  live dashboard (single file)
widget.html                 embeddable sector card (?sector=)
src/rotate.mjs              pure sector/rotation math + thread builder
src/recap.mjs               live recap generator (markdown + JSON + snapshot)
test/rotate.test.mjs        node --test (6 tests)
fixtures/sample-sectors.json labeled sample data for fixture mode
recap/                      generated daily recaps (live run: 2026-12-12)
docs/                       live snapshot + screenshots
```

## License

MIT — see [LICENSE](LICENSE).
