# CoinGecko Long Tail — submission pack (Analytics, Data & Media track)
Deadline: 2026-12-15 23:59 UTC (2026-12-16 06:59 WIB). Winners announced 2026-12-22.
Repo: https://github.com/febry10/longtail-narrative-rotation
NOTE: no API key in the repo — public CoinGecko API, no key required.

## Field texts (copy-paste, one field at a time)

**Link to Your Submission:**
https://github.com/febry10/longtail-narrative-rotation

**Public GitHub repository:**
https://github.com/febry10/longtail-narrative-rotation

**Demo video, up to 3 minutes:**
https://www.youtube.com/watch?v=tFKP6CHU29A

**Project name and one-line pitch:**
LongTail Recap — a Solana narrative-rotation tracker and daily recap generator that turns CoinGecko data into the rotation story people share.

**What role does CoinGecko API play in your project?**
CoinGecko is the entire data layer: the dashboard and generator fetch the Solana-ecosystem markets endpoint (top 250 by market cap, 24h/7d changes) from the public CoinGecko API, aggregate it into nine narrative sectors, compute market-cap-weighted 7d rotation, biggest 24h movers and SOL at-a-glance, and generate the daily X thread + 60s video script from those same numbers. No key is required; attribution "Data by CoinGecko" is on the dashboard, widget, and every recap.

**How does your project use Solana?**
The universe is the Solana-ecosystem category on CoinGecko (top 250 by market cap) — a read-only view of Solana on-chain token activity as reflected in market data. Sectors (AI, DePIN, Payments, RWA, Meme, Gaming, DeFi, L1 & Infra) are narrative buckets over that universe; stablecoins/wrapped majors are reported separately and excluded from sector shares. Read-only: no wallet, no trading, no transactions.

**Team members' X handles:**
@NarutoU53719515

**Tweet Link:** https://x.com/NarutoU53719515/status/2131802928944152706 (posted 2026-12-13 by Luxyva from @NarutoU53719515; filled into submission via Edit Submission, verified, toast 'Submission updated successfully')

**Anything Else:**
Live run 2026-12-12: Gaming rotated in fastest (+19.3% 7d, 0.7% share), Meme +12.9%, AI +11.3%, RWA slowest +0.7%; SOL $57.96 (+4.9% 7d); universe $58.79B non-stable across 250 coins. Tests 6/6 passing, zero dependencies, Node >= 18, fixture mode included. Descriptive only, not financial advice; limitations documented in README.

## Checklist
- [x] Public repo, MIT, README (setup / CoinGecko usage / Solana usage / embed / attribution / limitations)
- [x] Live recap generated 2026-12-12 (recap/2026-12-12.md + latest.json), tests 6/6
- [x] Demo video 62s built (docs/demo.mp4)
- [x] Demo video uploaded to YouTube (unlisted, https://www.youtube.com/watch?v=tFKP6CHU29A), link added above + README
- [x] SUBMITTED 2026-12-12 23:40 WIB via user's Chrome (logged in, no login prompt): 'Submission Received!' confetti screen, button changed to 'Edit Submission', count 477 -> 479; values verified in Edit form. No confirmation number shown. Tweet Link now filled: https://x.com/NarutoU53719515/status/2131802928944152706.
