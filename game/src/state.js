// Run state for one 12-night watch: deck zones, lighthouse vitals, foe,
// permanent boons from events, and the seeded RNG that makes screenshot
// setups and replays deterministic.

import { STARTER_DECK, FOES } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let uid = 1;
export const instance = (id, upgraded = false) => ({ uid: uid++, id, upgraded, frozen: false });

export function newRun(seed = Date.now() % 100000) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title',           // title | table | draft | event | win | loss
    night: 0,                  // 1..12 once started
    hp: 34, maxHp: 34,
    block: 0, energy: 3, maxEnergy: 3,
    aurora: 0,                 // 0..10 charge for the beam
    deck: shuffle(rng, STARTER_DECK.map((id) => instance(id))),
    hand: [], discard: [], exhaust: [],
    foe: null, foeHp: 0, foeWard: 0, burn: 0, chill: 0, weak: 0, reflect: 0,
    intentIdx: 0,
    playedFamilies: new Set(), // constellation chain tracking
    constellationDone: false,
    freeNext: false,
    turn: 1,
    log: [],
    boons: { drawBonus: 0, energyBonus: 0, blockBonus: 0, auroraNext: 0 },
    score: 0, cardsPlayed: 0, beamsFired: 0, constellations: 0,
    draftChoices: [], eventIdx: 0,
    banner: '',
  };
}

export function foeForNight(night) {
  // 12 nights, 9 foes: the last four nights revisit the strongest storms
  // grown bolder, ending with THE LONG DARK.
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 5, 6, 7, 8];
  const base = FOES[order[night - 1]];
  const scale = night > 8 ? 1.4 : 1;
  return { ...base, hp: Math.round(base.hp * scale), bold: night > 8 };
}

export function logLine(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.hand.length >= 8) return;
    if (state.deck.length === 0) {
      if (state.discard.length === 0) return;
      state.deck = shuffle(state.rng, state.discard);
      state.discard = [];
      logLine(state, 'Discard reshuffled into the deck.');
    }
    state.hand.push(state.deck.pop());
  }
}
