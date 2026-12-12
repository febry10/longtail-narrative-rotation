// recap.mjs — daily Solana narrative-rotation recap generator.
// Live: fetches public CoinGecko markets (no key required; optional demo-plan
// key via COINGECKO_API_KEY is honoured but never required, never logged).
// Fixture: `node src/recap.mjs --fixture` uses fixtures/sample-sectors.json.
// Outputs recap/YYYY-MM-DD.md (X thread + 60s video script) and recap/latest.json.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { aggregateSectors, rankRotation, topMovers, buildThread, loadFixture, fmtUsd, fmtPct, fmtPrice } from "./rotate.mjs";

const API = "https://api.coingecko.com/api/v3";
const MARKETS_URL = `${API}/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=250&page=1&sparkline=false&price_change_percentage=24h,7d`;

function today() { return new Date().toISOString().slice(0, 10); }

async function fetchLive() {
  const headers = { accept: "application/json", "user-agent": "solana-narrative-rotation/1.0" };
  if (process.env.COINGECKO_API_KEY) headers["x-cg-demo-api-key"] = process.env.COINGECKO_API_KEY;
  const res = await fetch(MARKETS_URL, { headers, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
  const coins = await res.json();
  if (!Array.isArray(coins) || coins.length < 10) throw new Error("unexpected markets payload");
  return coins;
}

function renderMarkdown({ date, mode, sol, sectors, rotation, movers, totalMcap, stableMcap, coinCount }) {
  const top = rotation[0];
  const bottom = rotation[rotation.length - 1];
  const g = movers.gainers[0];
  const l = movers.losers[0];
  const posts = buildThread({ date, sol, rotation, movers, totalMcap });
  const rows = sectors.map((s) => `| ${s.sector} | ${s.coins} | ${fmtUsd(s.marketCap)} | ${s.sharePct.toFixed(1)}% | ${fmtPct(s.change7dPct)} | ${fmtPct(s.change24hPct)} |`).join("\n");
  const gainers = movers.gainers.map((c) => `- $${c.symbol.toUpperCase()} (${c.name}): ${fmtPct(c.price_change_percentage_24h)} 24h — ${fmtPrice(c.current_price)}, ${fmtUsd(c.market_cap)} mcap`).join("\n");
  const losers = movers.losers.map((c) => `- $${c.symbol.toUpperCase()} (${c.name}): ${fmtPct(c.price_change_percentage_24h)} 24h — ${fmtPrice(c.current_price)}, ${fmtUsd(c.market_cap)} mcap`).join("\n");
  return `# Solana Narrative Rotation — ${date}

> Source: ${mode === "live" ? "LIVE CoinGecko public API" : "⚠️ FIXTURE sample data (live API unreachable — numbers below are labeled sample data, not live prices)"} · Universe: Solana-ecosystem markets, top 250 by market cap · ${coinCount} coins · Non-stable universe ${fmtUsd(totalMcap)} · Stablecoins & wrapped ${fmtUsd(stableMcap)} · Data by CoinGecko
>
> Descriptive recap only — rotation describes where market cap moved, it is not a buy/sell signal or financial advice.

## Rotation table (7d, market-cap weighted)

| Sector | Coins | Market cap | Share | 7d | 24h |
|---|---:|---:|---:|---:|---:|
${rows}

**Rotating in:** ${top.sector} (${fmtPct(top.change7dPct)} 7d, ${top.sharePct.toFixed(1)}% share).
**Rotating out / slowest:** ${bottom.sector} (${fmtPct(bottom.change7dPct)} 7d).
**SOL:** ${fmtPrice(sol?.current_price ?? 0)} (${fmtPct(sol?.price_change_percentage_24h ?? 0)} 24h, ${fmtPct(sol?.price_change_percentage_7d_in_currency ?? 0)} 7d).

## Biggest movers (24h, ≥ $1M mcap)

### Gainers
${gainers}

### Losers
${losers}

## X thread (6 posts, each ≤ 280 chars)

${posts.map((p, i) => `${i + 1}/6\n\n${p}`).join("\n\n---\n\n")}

## 60-second video script

- **0–8s (hook):** "Solana money moved this week — and it did not move evenly. ${top.sector} is up ${fmtPct(top.change7dPct)} in seven days."
- **8–25s (rotation):** "Here's the split: ${rotation.slice(0, 3).map((s) => `${s.sector} ${s.sharePct.toFixed(1)} percent of the universe, ${fmtPct(s.change7dPct)} on the week`).join("; ")}. The slowest lane is ${bottom.sector} at ${fmtPct(bottom.change7dPct)}."
- **25–45s (movers):** "Biggest single-day mover: $${(g?.symbol ?? "?").toUpperCase()}, ${fmtPct(g?.price_change_percentage_24h ?? 0)}. Biggest loser: $${(l?.symbol ?? "?").toUpperCase()}, ${fmtPct(l?.price_change_percentage_24h ?? 0)}. Solana itself is at ${fmtPrice(sol?.current_price ?? 0)}."
- **45–60s (close):** "Rotation is a description, not a prediction. Full table in the dashboard — data by CoinGecko."

---
_Data by CoinGecko · Generated ${new Date().toISOString()} · Mode: ${mode}_
`;
}

function renderSnapshotHtml({ date, mode, sectors, rotation, movers, totalMcap, sol }) {
  const rows = sectors.map((s) => `<tr><td>${s.sector}</td><td>${s.coins}</td><td>${fmtUsd(s.marketCap)}</td><td>${s.sharePct.toFixed(1)}%</td><td>${fmtPct(s.change7dPct)}</td><td>${fmtPct(s.change24hPct)}</td></tr>`).join("");
  const bar = (s) => `<div class="bar" style="width:${Math.min(100, s.sharePct * 4)}%"></div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Solana Narrative Rotation — ${date} (live snapshot)</title><style>body{font-family:system-ui,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem;background:#0f1220;color:#e8eaf2}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #333;padding:.4rem .5rem;text-align:right}td:first-child,th:first-child{text-align:left}.bar{height:8px;background:#9945ff;border-radius:4px;margin-top:2px}a{color:#14f195}</style></head><body><h1>Solana Narrative Rotation — ${date}</h1><p>Mode: <b>${mode}</b> · Non-stable universe ${fmtUsd(totalMcap)} · SOL ${fmtPrice(sol?.current_price ?? 0)} (${fmtPct(sol?.price_change_percentage_7d_in_currency ?? 0)} 7d) · Top rotating sector: <b>${rotation[0].sector} ${fmtPct(rotation[0].change7dPct)}</b></p><table><tr><th>Sector</th><th>Coins</th><th>Mcap</th><th>Share</th><th>7d</th><th>24h</th></tr>${rows}</table><h2>Share bars</h2>${sectors.map((s) => `<p>${s.sector} — ${s.sharePct.toFixed(1)}%${bar(s)}</p>`).join("")}<p>Biggest 24h gainer: $${movers.gainers[0]?.symbol?.toUpperCase()} ${fmtPct(movers.gainers[0]?.price_change_percentage_24h ?? 0)} · Biggest loser: $${movers.losers[0]?.symbol?.toUpperCase()} ${fmtPct(movers.losers[0]?.price_change_percentage_24h ?? 0)}</p><p>Data by CoinGecko · Generated ${new Date().toISOString()}</p></body></html>`;
}

async function main() {
  const fixtureMode = process.argv.includes("--fixture");
  const date = today();
  let coins, mode;
  if (fixtureMode) {
    coins = loadFixture(JSON.parse(readFileSync(new URL("../fixtures/sample-sectors.json", import.meta.url), "utf8")));
    mode = "fixture";
  } else {
    try {
      coins = await fetchLive();
      mode = "live";
    } catch (e) {
      console.error(`Live fetch failed (${e.message}) — falling back to fixture.`);
      coins = loadFixture(JSON.parse(readFileSync(new URL("../fixtures/sample-sectors.json", import.meta.url), "utf8")));
      mode = "fixture";
    }
  }
  const { sectors, totalMcap, stableMcap, coinCount } = aggregateSectors(coins);
  const rotation = rankRotation(sectors);
  const movers = topMovers(coins);
  const sol = coins.find((c) => c.id === "solana");
  const data = { date, mode, sol, sectors, rotation, movers, totalMcap, stableMcap, coinCount };
  mkdirSync("recap", { recursive: true });
  mkdirSync("docs", { recursive: true });
  const md = renderMarkdown(data);
  writeFileSync(`recap/${date}.md`, md);
  writeFileSync("recap/latest.json", JSON.stringify({
    date, mode, generated_at: new Date().toISOString(),
    universe: { coins: coinCount, total_mcap_usd: totalMcap, stable_mcap_usd: stableMcap },
    sol: { price_usd: sol?.current_price ?? null, change_24h_pct: sol?.price_change_percentage_24h ?? null, change_7d_pct: sol?.price_change_percentage_7d_in_currency ?? null },
    sectors, rotation: rotation.map((s) => s.sector),
    top_mover_24h: { gainer: movers.gainers[0]?.id ?? null, change_pct: movers.gainers[0]?.price_change_percentage_24h ?? null, loser: movers.losers[0]?.id ?? null, loser_change_pct: movers.losers[0]?.price_change_percentage_24h ?? null },
    movers: {
      gainers: movers.gainers.map((c) => ({ id: c.id, symbol: c.symbol, name: c.name, current_price: c.current_price, market_cap: c.market_cap, price_change_percentage_24h: c.price_change_percentage_24h })),
      losers: movers.losers.map((c) => ({ id: c.id, symbol: c.symbol, name: c.name, current_price: c.current_price, market_cap: c.market_cap, price_change_percentage_24h: c.price_change_percentage_24h })),
    },
    thread: buildThread({ date, sol, rotation, movers, totalMcap }),
    attribution: "Data by CoinGecko",
  }, null, 2));
  writeFileSync("docs/live-dashboard.html", renderSnapshotHtml(data));
  console.log(`[${mode}] ${date}: top sector ${rotation[0].sector} ${fmtPct(rotation[0].change7dPct)} 7d · SOL ${fmtPrice(sol?.current_price ?? 0)} · gainer $${movers.gainers[0]?.symbol?.toUpperCase()} ${fmtPct(movers.gainers[0]?.price_change_percentage_24h ?? 0)} · wrote recap/${date}.md, recap/latest.json, docs/live-dashboard.html`);
}

main().catch((e) => { console.error(e); process.exit(1); });
