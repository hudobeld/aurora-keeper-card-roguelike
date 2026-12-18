// Between nights: draft 1 of 3 cards (or heal / upgrade instead), and every
// third night a blizzard event with a real trade-off. This is where a run's
// build — flame, frost, aurora or tide — actually takes shape.

import { CARDS, EVENTS } from './cards.js';
import { instance, logLine } from './state.js';
import { startNight } from './combat.js';

export function rollDraft(state) {
  // Rares get likelier as the nights deepen, so late decks can spike.
  const rareChance = 0.35 + state.night * 0.04;
  const pool = CARDS.filter((c) => c.rarity !== 'rare' || state.rng() < rareChance);
  const picks = [];
  while (picks.length < 3) {
    const card = pool[Math.floor(state.rng() * pool.length)];
    if (!picks.includes(card.id)) picks.push(card.id);
  }
  state.draftChoices = picks;
  return picks;
}

export function takeDraftCard(state, id) {
  state.deck.push(instance(id));
  logLine(state, `Drafted a new card for the deck (${state.deck.length + state.hand.length + state.discard.length} cards).`);
  afterDraft(state);
}

export function takeDraftHeal(state) {
  state.hp = Math.min(state.maxHp, state.hp + 10);
  logLine(state, 'A quiet hour by the stove: heal 10.');
  afterDraft(state);
}

export function takeDraftUpgrade(state) {
  const all = [...state.deck, ...state.hand, ...state.discard].filter((c) => !c.upgraded);
  if (all.length) {
    const target = all[Math.floor(state.rng() * all.length)];
    target.upgraded = true;
    logLine(state, 'One card is gilded: its numbers grow by half.');
  }
  afterDraft(state);
}

function afterDraft(state) {
  // Events land after nights 3, 6 and 9.
  if (state.night % 3 === 0 && state.night < 12) {
    state.eventIdx = Math.floor(state.rng() * EVENTS.length);
    state.screen = 'event';
  } else {
    startNight(state);
  }
}

export function currentEvent(state) {
  return EVENTS[state.eventIdx % EVENTS.length];
}

export function applyEventChoice(state, choiceIdx) {
  const [, fx] = currentEvent(state).choices[choiceIdx];
  if (fx.heal) state.hp = Math.min(state.maxHp, state.hp + fx.heal);
  if (fx.hurt) state.hp -= fx.hurt;
  if (fx.maxHp) { state.maxHp += fx.maxHp; state.hp += fx.maxHp; }
  if (fx.auroraNext) state.boons.auroraNext += fx.auroraNext;
  if (fx.drawBonus) state.boons.drawBonus += fx.drawBonus;
  if (fx.energyBonus) state.boons.energyBonus += fx.energyBonus;
  if (fx.blockBonus) state.boons.blockBonus += fx.blockBonus;
  if (fx.upgrade) {
    const all = [...state.deck, ...state.discard].filter((c) => !c.upgraded);
    if (all.length) all[Math.floor(state.rng() * all.length)].upgraded = true;
  }
  if (fx.tradeRare) {
    const rares = CARDS.filter((c) => c.rarity === 'rare');
    state.deck.push(instance(rares[Math.floor(state.rng() * rares.length)].id));
  }
  state.score += 5;
  if (state.hp <= 0) { state.hp = 0; state.screen = 'loss'; return; }
  startNight(state);
}
