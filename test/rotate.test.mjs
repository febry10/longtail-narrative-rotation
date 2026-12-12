// rotate.test.mjs — node --test (Node ≥ 18, zero dependencies)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  aggregateSectors, rankRotation, topMovers, buildThread, loadFixture, classifyCoin,
} from "../src/rotate.mjs";

const fixture = JSON.parse(readFileSync(new URL("../fixtures/sample-sectors.json", import.meta.url), "utf8"));
const coins = loadFixture(fixture);

test("share computation: sector shares sum to ~100% of non-stable universe", () => {
  const { sectors, totalMcap, stableMcap } = aggregateSectors(coins);
  const sum = sectors.reduce((a, s) => a + s.sharePct, 0);
  assert.ok(Math.abs(sum - 100) < 0.001, `shares sum ${sum}`);
  assert.ok(totalMcap > 0 && stableMcap > 0, "both universes non-empty");
  assert.ok(sectors.every((s) => s.sharePct >= 0 && s.sharePct <= 100));
});

test("7d rotation ranking: highest 7d change first, AI leads the fixture", () => {
  const { sectors } = aggregateSectors(coins);
  const ranked = rankRotation(sectors);
  assert.equal(ranked[0].sector, "AI");
  for (let i = 1; i < ranked.length; i++) {
    assert.ok(ranked[i - 1].change7dPct >= ranked[i].change7dPct, "descending 7d");
  }
});

test("mover sorting: gainers desc, losers asc, stablecoins excluded", () => {
  const { gainers, losers } = topMovers(coins, 3);
  assert.equal(gainers[0].id, "stonk-3");
  assert.equal(losers[0].id, "fight-2");
  assert.ok(!gainers.some((c) => c.id === "tether"));
  assert.ok(gainers[0].price_change_percentage_24h >= gainers[1].price_change_percentage_24h);
});

test("thread length limit: all 6 posts ≤ 280 chars and mention real sector names", () => {
  const { sectors, totalMcap } = aggregateSectors(coins);
  const sol = coins.find((c) => c.id === "solana");
  const posts = buildThread({ date: "2026-12-12", sol, rotation: rankRotation(sectors), movers: topMovers(coins), totalMcap });
  assert.equal(posts.length, 6);
  for (const p of posts) assert.ok(p.length <= 280, `post too long (${p.length}): ${p}`);
  assert.ok(posts[0].includes("AI"), "hook names the top sector");
});

test("fixture load: validates shape and classifies known coins", () => {
  assert.equal(coins.length, 19);
  assert.equal(classifyCoin(coins.find((c) => c.id === "bonk")), "Meme");
  assert.equal(classifyCoin(coins.find((c) => c.id === "tether")), "Stablecoins & Wrapped");
  assert.equal(classifyCoin(coins.find((c) => c.id === "solana")), "L1 & Infra");
  assert.throws(() => loadFixture({}), /coins array/);
});

test("weighted 7d change: a sector's change is market-cap weighted, not a plain mean", () => {
  const { sectors } = aggregateSectors(coins);
  const ai = sectors.find((s) => s.sector === "AI");
  // GRASS (+27.3%, $240M) vs RENDER (+7.5%, $595M): weighted must sit between, closer to RENDER
  assert.ok(ai.change7dPct > 7.5 && ai.change7dPct < 27.3, `AI 7d = ${ai.change7dPct}`);
  assert.ok(ai.change7dPct < 15, "weighted toward the larger coin");
});
