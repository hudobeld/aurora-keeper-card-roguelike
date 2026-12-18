# aurora-keeper-card-roguelike

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/hudobeld/aurora-keeper-card-roguelike/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/hudobeld/aurora-keeper-card-roguelike/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Aurora Keeper** — a polar-night card roguelike. Keep a Norwegian lighthouse through 12 nights of
midwinter dark against 9 storm foes whose next moves lie face up in a visible storm hand, so every
turn is a read-and-counter decision: Block the strike, Chill the bite, pierce the Ward, freeze-proof
your hand. 36 original cards in four families (flame ▲, frost ◆, aurora ✦, tide ● — told apart by
colour and shape), constellation chains for playing three families in a turn, an aurora beam charged
by the sky itself, draft-1-of-3 / heal / gild between nights, and 6 blizzard events with real
trade-offs. Animated aurora sky, falling snow, synthesised WebAudio sound, mouse + keyboard
(1–8, Space, B, M, Enter), fully offline static files. A greedy-bot simulation over 80 seeded
runs wins about three quarters of the time, so the watch is winnable but the dark is real.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in check (writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards.js` (36 cards, 9 foes, 6 events), `state.js` (run state, seeded RNG),
`combat.js` (cards, beam, chains, foe turns), `draft.js` (rewards and events), `render.js`
(table/title/draft/win/loss screens), `audio.js` (synth sound), `main.js` (input, sky, screenshot
staging). Screenshots in `screenshots/` are real renders via `?shot=table|title|win|loss`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ch1ysdyt&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
