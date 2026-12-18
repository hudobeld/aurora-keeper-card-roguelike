// Combat rules: playing cards, the aurora beam, constellation chains, and
// the foe's telegraphed storm-hand turn. Pure state transitions; render.js
// and audio.js react to the events this module returns.

import { cardById } from './cards.js';
import { foeForNight, drawCards, logLine } from './state.js';

export function startNight(state) {
  state.night += 1;
  state.foe = foeForNight(state.night);
  state.foeHp = state.foe.hp;
  state.foeWard = 0; state.burn = 0; state.chill = 0; state.weak = 0; state.reflect = 0;
  state.intentIdx = 0;
  state.turn = 1;
  state.block = state.boons.blockBonus;
  state.aurora = Math.min(10, state.aurora + state.boons.auroraNext);
  state.boons.auroraNext = 0;
  // Fresh deck each night: hand and discard fold back in, upgrades kept.
  state.deck = [...state.deck, ...state.hand, ...state.discard];
  state.hand = []; state.discard = [];
  for (let i = state.deck.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
  }
  state.screen = 'table';
  state.banner = `Night ${state.night} of 12 — ${state.foe.name}`;
  logLine(state, `${state.foe.name} comes in off the sea (${state.foeHp} HP).`);
  beginTurn(state, true);
}

export function beginTurn(state, first = false) {
  state.energy = state.maxEnergy + state.boons.energyBonus;
  state.playedFamilies = new Set();
  state.constellationDone = false;
  state.freeNext = false;
  if (!first) state.block = Math.floor(state.block / 2); // block decays, not vanishes
  drawCards(state, 5 + state.boons.drawBonus);
}

export function cardCost(state, inst) {
  if (state.freeNext) return 0;
  // Gilded 3-cost cards drop to 2: the upgrade you feel in your hand.
  const base = cardById(inst.id).cost;
  return inst.upgraded && base >= 3 ? base - 1 : base;
}

function dealDamage(state, amount, pierce = false, events) {
  let left = amount;
  if (!pierce && state.foeWard > 0) {
    const absorbed = Math.min(state.foeWard, left);
    state.foeWard -= absorbed; left -= absorbed;
    if (absorbed) events.push({ kind: 'ward', amount: absorbed });
  }
  if (left > 0) {
    state.foeHp -= left;
    events.push({ kind: 'hit', amount: left });
  }
}

export function playCard(state, uidWanted) {
  const idx = state.hand.findIndex((c) => c.uid === uidWanted);
  if (idx < 0) return [];
  const inst = state.hand[idx];
  const card = cardById(inst.id);
  if (inst.frozen) { logLine(state, `${card.name} is frozen solid.`); return [{ kind: 'denied' }]; }
  const cost = cardCost(state, inst);
  if (cost > state.energy) { logLine(state, 'Not enough lamp oil (energy).'); return [{ kind: 'denied' }]; }
  state.energy -= cost;
  if (state.freeNext && cost === 0) state.freeNext = false;
  state.hand.splice(idx, 1);
  const up = inst.upgraded ? 1.5 : 1; // upgraded cards hit half again as hard
  const fx = card.fx;
  const events = [{ kind: 'play', fam: card.fam, name: card.name }];
  const num = (v) => Math.round(v * up);

  if (fx.dmg) dealDamage(state, num(fx.dmg), !!fx.pierce, events);
  if (fx.echo && state.aurora >= 3) { dealDamage(state, num(fx.echo), false, events); logLine(state, 'Furnace Choir echoes off the aurora.'); }
  if (fx.dmgPerAurora) dealDamage(state, fx.dmgPerAurora * state.aurora, false, events);
  if (fx.block) state.block += num(fx.block);
  if (fx.blockPerHand) state.block += fx.blockPerHand * state.hand.length;
  if (fx.burn) state.burn += num(fx.burn);
  if (fx.chill) state.chill += fx.chill + (inst.upgraded ? 1 : 0);
  if (fx.weak) state.weak += fx.weak;
  if (fx.reflect) state.reflect += num(fx.reflect);
  if (fx.aurora) state.aurora = Math.min(10, state.aurora + fx.aurora + (inst.upgraded ? 1 : 0));
  if (fx.energy) state.energy += fx.energy;
  if (fx.heal) state.hp = Math.min(state.maxHp, state.hp + num(fx.heal));
  if (fx.self) state.hp -= fx.self;
  if (fx.freeNext) state.freeNext = true;
  if (fx.draw) drawCards(state, fx.draw);

  (fx.exhaust ? state.exhaust : state.discard).push(inst);
  state.cardsPlayed += 1;
  state.score += 2;

  // Constellation: three different families in one turn light the sky.
  state.playedFamilies.add(card.fam);
  if (state.playedFamilies.size >= 3 && !state.constellationDone) {
    state.constellationDone = true;
    state.constellations += 1;
    state.energy += 1;
    state.aurora = Math.min(10, state.aurora + 2);
    drawCards(state, 1);
    state.score += 15;
    events.push({ kind: 'constellation' });
    logLine(state, '✦ CONSTELLATION! +1 energy, +2 aurora, draw 1.');
  }
  checkFoeDown(state, events);
  if (state.hp <= 0) { state.screen = 'loss'; events.push({ kind: 'loss' }); }
  return events;
}

export function fireBeam(state) {
  if (state.aurora < 5 || state.screen !== 'table') return [{ kind: 'denied' }];
  state.aurora -= 5;
  state.beamsFired += 1;
  const events = [{ kind: 'beam' }];
  dealDamage(state, 14, true, events);
  state.hp = Math.min(state.maxHp, state.hp + 3);
  state.score += 10;
  logLine(state, 'The aurora beam cuts the dark: 14 piercing, heal 3.');
  checkFoeDown(state, events);
  return events;
}

function checkFoeDown(state, events) {
  if (state.foeHp > 0 || state.screen !== 'table') return;
  state.score += 40 + state.night * 5;
  events.push({ kind: 'foeDown', name: state.foe.name });
  logLine(state, `${state.foe.name} dissolves into harmless weather.`);
  state.screen = state.night >= 12 ? 'win' : 'draft';
  if (state.screen === 'win') state.score += state.hp * 3;
}

export function currentIntent(state) {
  return state.foe.moves[state.intentIdx % state.foe.moves.length];
}

export function endTurn(state) {
  const events = [];
  // Burn ticks before the foe acts; chill and weak blunt its move.
  if (state.burn > 0) {
    dealDamage(state, state.burn, true, events);
    logLine(state, `Burn sears ${state.foe.name} for ${state.burn}.`);
    state.burn = Math.max(0, state.burn - 1);
    checkFoeDown(state, events);
    if (state.screen !== 'table') return events;
  }
  const [move, raw] = currentIntent(state);
  let amount = Math.max(0, raw - state.chill * 2);
  if (state.weak > 0) { amount = Math.floor(amount / 2); state.weak -= 1; }
  state.chill = Math.max(0, state.chill - 1);

  const strike = (n, pierceHalf = false) => {
    let left = n;
    const usableBlock = pierceHalf ? Math.floor(state.block / 2) : state.block;
    const blocked = Math.min(usableBlock, left);
    state.block -= blocked; left -= blocked;
    if (left > 0) { state.hp -= left; events.push({ kind: 'hurt', amount: left }); }
    else events.push({ kind: 'blocked', amount: blocked });
    if (state.reflect > 0 && n > 0) { dealDamage(state, state.reflect, true, events); state.reflect = 0; }
  };

  if (move === 'scratch' || move === 'bite') { strike(amount); logLine(state, `${state.foe.name} strikes for ${amount}.`); }
  else if (move === 'toll') { strike(amount, true); logLine(state, `The toll rolls through half your Block: ${amount}.`); }
  else if (move === 'drain') {
    const stolen = Math.min(state.aurora, raw);
    state.aurora -= stolen;
    strike(Math.ceil(amount / 2));
    logLine(state, `${state.foe.name} drinks ${stolen} aurora.`);
  } else if (move === 'ward') { state.foeWard += raw; logLine(state, `${state.foe.name} raises Ward ${raw}.`); events.push({ kind: 'foeWard' }); }
  else if (move === 'freeze') {
    const candidates = state.hand.filter((c) => !c.frozen);
    if (candidates.length) {
      const victim = candidates[Math.floor(state.rng() * candidates.length)];
      victim.frozen = true;
      logLine(state, `${cardById(victim.id).name} freezes in your hand!`);
    }
    events.push({ kind: 'freeze' });
  } else if (move === 'gust') {
    if (state.hand.length) {
      const [gone] = state.hand.splice(Math.floor(state.rng() * state.hand.length), 1);
      state.discard.push(gone);
      logLine(state, `A gust tears ${cardById(gone.id).name} away.`);
    }
    events.push({ kind: 'gust' });
  }

  // Frozen cards thaw at the end of the foe's turn, having cost you a turn.
  for (const c of state.hand) c.frozen = false;
  state.intentIdx += 1;
  state.turn += 1;
  state.discard.push(...state.hand);
  state.hand = [];
  checkFoeDown(state, events);
  if (state.hp <= 0) { state.hp = 0; state.screen = 'loss'; events.push({ kind: 'loss' }); return events; }
  if (state.screen === 'table') beginTurn(state);
  return events;
}
