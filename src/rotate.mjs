// rotate.mjs — pure functions for Solana sector rotation math.
// No I/O, no network, no scoring of individual tokens. Used by the
// dashboard (via a browser-safe copy in index.html logic) and by recap.mjs.
// Sectors are narrative buckets for a media recap, not investment advice.

export const SECTORS = ["AI", "DePIN", "Payments", "RWA", "Meme", "Gaming", "DeFi", "L1 & Infra", "Other"];

// Stablecoins / wrapped majors: reported as context, excluded from rotation shares
// so a $170B USDT does not drown the narrative sectors.
export const STABLE_IDS = new Set([
  "tether", "usd-coin", "usds", "ethena-usde", "global-dollar", "hashnote-usyc",
  "paypal-usd", "ondo-us-dollar-yield", "blackrock-usd-institutional-digital-liquidity-fund",
  "usd1-wlfi", "pax-gold", "wrapped-bitcoin", "coinbase-wrapped-btc", "frax", "dai",
  "first-digital-usd", "true-usd", "usdgo", "open-usd", "ethena-staked-usde", "syrupusdc",
  "susdai", "usdtb", "ousg", "eurc", "societe-generale-forge-eurcv", "ausd", "cash-4",
  "allunity-chf", "re-protocol-reusd", "usx", "apxusd", "sofiusd", "usd-coin-wormhole",
  "tether-wormhole", "solv-protocol-solvbtc-bbn", "solv-btc", "ignition-fbtc", "lombard-staked-btc",
  "gate-wrapped-btc", "tbtc", "wrapped-solana", "jito-staked-sol", "binance-staked-sol",
  "drift-staked-sol", "jupiter-staked-sol", "dfdv-staked-sol", "superstate-short-duration-us-government-securities-fund-ustb",
  "janus-henderson-anemoy-aaa-clo-fund", "onyc", "hastra-wrapped-ylds", "hastra-prime",
  "nest-blackopal-liquidstone-ii-vault", "nopal", "payfi-strategy-token-usdc", "pstusdc",
]);

// Explicit coin-id -> sector map (well-known Solana-ecosystem names).
const ID_SECTOR = {
  // AI
  "render-token": "AI", "bittensor": "AI", "virtual-protocol": "AI", "grass": "AI",
  "ai16z": "AI", "arc": "AI", "griffain": "AI", "zerebro": "AI", "goatseus-maximus": "AI",
  "act-i-the-ai-prophecy": "AI", "nosana": "AI", "synesis-one": "AI", "io-net": "AI",
  "akash-network": "AI", "fetch-ai": "AI", "singularitynet": "AI", "ocean-protocol": "AI",
  "the-graph": "AI", "near-protocol": "AI",
  // DePIN
  "helium": "DePIN", "helium-mobile": "DePIN", "geodnet": "DePIN", "hivemapper": "DePIN",
  "shadow-token": "DePIN", "filecoin": "DePIN", "arweave": "DePIN", "storj": "DePIN",
  "theta-network": "DePIN", "livepeer": "DePIN", "silencio": "DePIN",
  // Payments
  "zebec-network": "Payments", "xrp": "Payments", "stellar": "Payments",
  "hedera-hashgraph": "Payments", "algorand": "Payments",
  // RWA
  "ondo-finance": "RWA", "mantra-dao": "RWA", "maple": "RWA", "centrifuge": "RWA",
  "pendle": "RWA", "plume": "RWA",
  // Meme
  "dogwifcoin": "Meme", "bonk": "Meme", "official-trump": "Meme", "pudgy-penguins": "Meme",
  "spx6900": "Meme", "popcat": "Meme", "cat-in-a-dogs-world": "Meme", "fartcoin": "Meme",
  "mew": "Meme", "ponke": "Meme", "book-of-meme": "Meme", "myro": "Meme",
  "wen": "Meme", "useless-3": "Meme", "comedian": "Meme", "jelly-my-jelly": "Meme",
  "dogecoin": "Meme", "pepe": "Meme", "shiba-inu": "Meme", "floki": "Meme",
  "moonbirds": "Meme", "fight-2": "Meme", "stonk-3": "Meme",
  // Gaming
  "immutable-x": "Gaming", "gala": "Gaming", "the-sandbox": "Gaming",
  "decentraland": "Gaming", "axie-infinity": "Gaming", "beam-2": "Gaming",
  "star-atlas": "Gaming", "aurory": "Gaming", "genopets": "Gaming", "honeyland": "Gaming",
  "soon-2": "Gaming", "portal-2": "Gaming",
  // DeFi
  "jupiter-exchange-solana": "DeFi", "raydium": "DeFi", "aave": "DeFi", "ethena": "DeFi",
  "jito-governance-token": "DeFi", "orca": "DeFi", "marinade": "DeFi", "kamino": "DeFi",
  "drift-protocol": "DeFi", "pump-fun": "DeFi", "pancakeswap-token": "DeFi",
  "injective-protocol": "DeFi", "starknet": "DeFi", "olympus": "DeFi", "backpack": "DeFi",
  "jupiter-perpetuals-liquidity-provider-token": "DeFi", "bless-2": "DeFi",
  "world-liberty-financial": "DeFi", "gatechain-token": "DeFi",
  // L1 & Infra
  "solana": "L1 & Infra", "chainlink": "L1 & Infra", "pyth-network": "L1 & Infra",
  "wormhole": "L1 & Infra", "celestia": "L1 & Infra", "sui": "L1 & Infra",
};

const KEYWORD_SECTOR = [
  [/ai\b|artificial|agent|neural|compute|gpu|llm|chatbot/i, "AI"],
  [/depin|sensor|mapping|bandwidth|storage|decentrali[sz]ed physical|mobile network/i, "DePIN"],
  [/pay|remit|checkout|card|wallet|fiat/i, "Payments"],
  [/treasury|t-bill|real world|tokenized|credit|bond|fund/i, "RWA"],
  [/meme|doge|pepe|cat|frog|trump|penguin|inu|bonk|wif|ponke/i, "Meme"],
  [/game|gaming|play|metaverse|arena|esport|nft/i, "Gaming"],
  [/swap|dex|lend|borrow|yield|stake|perp|amm|liquidity|vault|finance/i, "DeFi"],
];

/** Classify one CoinGecko markets coin into a narrative sector. */
export function classifyCoin(coin) {
  if (!coin || !coin.id) return "Other";
  if (STABLE_IDS.has(coin.id)) return "Stablecoins & Wrapped";
  if (ID_SECTOR[coin.id]) return ID_SECTOR[coin.id];
  const hay = `${coin.id} ${coin.name ?? ""} ${coin.symbol ?? ""}`;
  for (const [re, sector] of KEYWORD_SECTOR) {
    if (re.test(hay)) return sector;
  }
  return "Other";
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/**
 * Aggregate a markets array into per-sector totals.
 * Returns sectors sorted by market cap desc, each with:
 * { sector, coins, marketCap, sharePct, change7dPct (mcap-weighted), change24hPct }
 * `totalMcap` is the non-stable universe total; stablecoins are reported separately.
 */
export function aggregateSectors(coins) {
  const bySector = new Map();
  let totalMcap = 0;
  let stableMcap = 0;
  for (const c of coins ?? []) {
    const mcap = num(c.market_cap);
    const sector = classifyCoin(c);
    if (sector === "Stablecoins & Wrapped") { stableMcap += mcap; continue; }
    totalMcap += mcap;
    const s = bySector.get(sector) ?? { sector, coins: 0, marketCap: 0, w7: 0, w24: 0 };
    s.coins += 1;
    s.marketCap += mcap;
    s.w7 += mcap * num(c.price_change_percentage_7d_in_currency);
    s.w24 += mcap * num(c.price_change_percentage_24h);
    bySector.set(sector, s);
  }
  const sectors = [...bySector.values()].map((s) => ({
    sector: s.sector,
    coins: s.coins,
    marketCap: s.marketCap,
    sharePct: totalMcap > 0 ? (s.marketCap / totalMcap) * 100 : 0,
    change7dPct: s.marketCap > 0 ? s.w7 / s.marketCap : 0,
    change24hPct: s.marketCap > 0 ? s.w24 / s.marketCap : 0,
  })).sort((a, b) => b.marketCap - a.marketCap);
  return { sectors, totalMcap, stableMcap, coinCount: (coins ?? []).length };
}

/** Rank sectors by 7d change (the "rotation" leaderboard). Ties: larger share first. */
export function rankRotation(sectors) {
  return [...sectors].sort((a, b) =>
    b.change7dPct - a.change7dPct || b.sharePct - a.sharePct);
}

/** Biggest 24h movers, gainers first; `n` per side. Filters dust (< $1M mcap). */
export function topMovers(coins, n = 5) {
  const liquid = (coins ?? []).filter((c) => num(c.market_cap) >= 1_000_000 && !STABLE_IDS.has(c.id));
  const by24 = (c) => num(c.price_change_percentage_24h);
  return {
    gainers: [...liquid].sort((a, b) => by24(b) - by24(a)).slice(0, n),
    losers: [...liquid].sort((a, b) => by24(a) - by24(b)).slice(0, n),
  };
}

export const fmtUsd = (v) => {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${Math.round(v).toLocaleString("en-US")}`;
};
export const fmtPct = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
export const fmtPrice = (v) => (v >= 1 ? `$${v.toFixed(2)}` : `$${v.toFixed(4)}`);

/** Build the 6-post X thread from a rotation summary. Every post is kept ≤ 280 chars. */
export function buildThread({ date, sol, rotation, movers, totalMcap }) {
  const top = rotation[0];
  const bottom = rotation[rotation.length - 1];
  const g = movers.gainers[0];
  const l = movers.losers[0];
  const posts = [
    `🧵 Solana Narrative Rotation — ${date}\n\nMoney rotated into ${top.sector} this week (${fmtPct(top.change7dPct)} 7d, ${top.sharePct.toFixed(1)}% of Solana non-stable mcap). Full recap 👇`,
    `📊 Sector shares (Solana universe, ${fmtUsd(totalMcap)} ex-stables):\n${rotation.slice(0, 4).map((s) => `${s.sector}: ${s.sharePct.toFixed(1)}% (${fmtPct(s.change7dPct)})`).join("\n")}`,
    `🔄 Rotation leaderboard 7d:\n${rotation.slice(0, 3).map((s, i) => `${i + 1}. ${s.sector} ${fmtPct(s.change7dPct)}`).join("\n")}\nSlowest: ${bottom.sector} ${fmtPct(bottom.change7dPct)}`,
    `🚀 Biggest 24h gainer: $${(g?.symbol ?? "?").toUpperCase()} ${fmtPct(g?.price_change_percentage_24h ?? 0)} at ${fmtPrice(g?.current_price ?? 0)} (${fmtUsd(g?.market_cap ?? 0)} mcap)`,
    `📉 Biggest 24h loser: $${(l?.symbol ?? "?").toUpperCase()} ${fmtPct(l?.price_change_percentage_24h ?? 0)} at ${fmtPrice(l?.current_price ?? 0)} (${fmtUsd(l?.market_cap ?? 0)} mcap)`,
    `SOL itself: ${fmtPrice(sol?.current_price ?? 0)} (${fmtPct(sol?.price_change_percentage_7d_in_currency ?? 0)} 7d). Narrative ≠ advice — rotation is descriptive, not a signal. Data by CoinGecko.`,
  ];
  return posts.map((p) => (p.length > 280 ? p.slice(0, 277) + "…" : p));
}

/** Load and validate the fixture file (same shape as the live markets array). */
export function loadFixture(json) {
  if (!json || !Array.isArray(json.coins)) throw new Error("fixture must have a coins array");
  return json.coins;
}
