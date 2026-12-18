// Rendering: one dense table frame — lighthouse vitals, the foe and its
// visible storm hand, your fanned hand, log and chain tracker — plus title,
// draft, event, win and loss screens. Pure DOM, CSS art, no images.

import { FAMILIES, cardById, MOVE_TEXT } from './cards.js';
import { currentIntent, cardCost } from './combat.js';
import { currentEvent } from './draft.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(inst, opts = {}) {
  const card = cardById(inst.id);
  const fam = FAMILIES[card.fam];
  const cost = opts.cost ?? card.cost;
  const classes = ['card', `fam-${card.fam}`, inst.upgraded ? 'upgraded' : '', inst.frozen ? 'frozen' : '',
    opts.unaffordable ? 'unaffordable' : '', opts.draft ? 'draft-card' : ''].join(' ');
  return `<button class="${classes}" data-action="${opts.draft ? 'draft' : 'play'}" data-uid="${inst.uid ?? ''}" data-id="${card.id}"
      style="--fam:${fam.color};--deep:${fam.deep}" aria-label="${esc(card.name)}, cost ${cost}. ${esc(card.text)}">
    <span class="card-top"><span class="cost-orb">${cost}</span><span class="card-name">${esc(card.name)}${inst.upgraded ? ' ✦' : ''}</span></span>
    <span class="card-art"><span class="card-shape">${fam.shape}</span><span class="card-rarity rarity-${card.rarity}"></span></span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-foot"><span>${fam.shape} ${fam.label}</span><span>${card.rarity.toUpperCase()}</span>${opts.hotkey ? `<span class="hotkey">${opts.hotkey}</span>` : ''}</span>
    ${inst.frozen ? '<span class="frozen-tag">FROZEN</span>' : ''}
  </button>`;
}

function stormHandHtml(state) {
  const moves = state.foe.moves;
  return moves.slice(0, 3).map((_, i) => {
    const idx = (state.intentIdx + i) % moves.length;
    const [move, n] = moves[idx];
    const next = i === 0;
    return `<div class="storm-card ${next ? 'next' : ''}">
      <div class="storm-when">${next ? '▶ NEXT MOVE' : `THEN +${i}`}</div>
      <div class="storm-move">${esc(MOVE_TEXT[move](n))}</div>
    </div>`;
  }).join('');
}

function lighthouseSvg(hpFrac) {
  const beam = hpFrac > 0.25 ? '0.85' : '0.35';
  return `<svg class="lighthouse" viewBox="0 0 120 190" aria-hidden="true">
    <polygon points="60,34 118,6 118,52" fill="rgba(255,214,120,${beam})"/>
    <polygon points="60,34 2,10 2,50" fill="rgba(255,214,120,${beam * 0.7})"/>
    <rect x="48" y="26" width="24" height="18" rx="3" fill="#ffd678"/>
    <rect x="44" y="20" width="32" height="7" rx="3" fill="#26324d"/>
    <path d="M50 44 L70 44 L76 150 L44 150 Z" fill="#e8ecf4"/>
    <path d="M48.5 74 L71.5 74 L73.5 98 L46.5 98 Z" fill="#c0392b"/>
    <path d="M46 118 L74 118 L76 150 L44 150 Z" fill="#c0392b"/>
    <rect x="55" y="128" width="10" height="22" rx="4" fill="#26324d"/>
    <path d="M20 150 L100 150 L112 190 L8 190 Z" fill="#1b2740"/>
    <path d="M8 168 Q30 158 52 168 T112 168 L112 190 L8 190 Z" fill="#123a5c"/>
  </svg>`;
}

function vitalsHtml(state) {
  const hpPct = Math.max(0, Math.round((state.hp / state.maxHp) * 100));
  const pips = Array.from({ length: state.maxEnergy + state.boons.energyBonus },
    (_, i) => `<span class="pip ${i < state.energy ? 'on' : ''}"></span>`).join('');
  const auroraCells = Array.from({ length: 10 },
    (_, i) => `<span class="aurora-cell ${i < state.aurora ? 'on' : ''}"></span>`).join('');
  return `<aside class="panel keeper-panel">
    <div class="panel-title">🗼 THE LIGHTHOUSE</div>
    ${lighthouseSvg(state.hp / state.maxHp)}
    <div class="hp-row"><span>❤ Hull</span><strong>${state.hp} / ${state.maxHp}</strong></div>
    <div class="bar hp-bar"><span style="width:${hpPct}%"></span></div>
    <div class="stat-row"><span>🛡 Block</span><strong>${state.block}</strong><span class="dim">(halves each turn)</span></div>
    <div class="stat-row"><span>🔥 Lamp oil</span><span class="pips">${pips}</span><strong>${state.energy}</strong></div>
    <div class="stat-row"><span>✦ Aurora</span><strong>${state.aurora} / 10</strong></div>
    <div class="aurora-meter">${auroraCells}</div>
    <button class="beam-btn ${state.aurora >= 5 ? 'ready' : ''}" data-action="beam" ${state.aurora >= 5 ? '' : 'disabled'}>
      ${state.aurora >= 5 ? '✦ FIRE AURORA BEAM (B) — 14 pierce, heal 3' : `Aurora beam needs 5 ✦ (have ${state.aurora})`}
    </button>
    <div class="deck-row"><span>🂠 Deck ${state.deck.length}</span><span>Discard ${state.discard.length}</span><span>Exhaust ${state.exhaust.length}</span></div>
  </aside>`;
}

function foeHtml(state) {
  const foe = state.foe;
  const pct = Math.max(0, Math.round((state.foeHp / foe.hp) * 100));
  const chips = [
    state.foeWard > 0 ? `<span class="chip ward">🛡 Ward ${state.foeWard}</span>` : '',
    state.burn > 0 ? `<span class="chip burn">🔥 Burn ${state.burn}</span>` : '',
    state.chill > 0 ? `<span class="chip chill">◆ Chill ${state.chill}</span>` : '',
    state.weak > 0 ? `<span class="chip weak">Weak ${state.weak}</span>` : '',
    state.reflect > 0 ? `<span class="chip reflect">Mirror ${state.reflect}</span>` : '',
  ].join('');
  return `<section class="panel foe-panel">
    <div class="foe-head">
      <div class="foe-sigil" style="--hue:${foe.hue}">${foe.sigil}</div>
      <div class="foe-id">
        <div class="foe-name">${esc(foe.name)}${foe.bold ? ' <span class="bold-tag">BOLDER</span>' : ''}</div>
        <div class="foe-sub">Storm foe · Night ${state.night} of 12 · Turn ${state.turn}</div>
        <div class="bar foe-bar"><span style="width:${pct}%"></span></div>
        <div class="foe-hp">❤ ${Math.max(0, state.foeHp)} / ${foe.hp} HP</div>
      </div>
    </div>
    <div class="chips">${chips || '<span class="chip dim-chip">No status effects yet</span>'}</div>
    <div class="storm-label">OPPONENT'S HAND — its next moves, face up. Counter them.</div>
    <div class="storm-hand">${stormHandHtml(state)}</div>
  </section>`;
}

function sideHtml(state) {
  const fams = ['flame', 'frost', 'aurora', 'tide'].map((f) => {
    const fam = FAMILIES[f];
    const lit = state.playedFamilies.has(f);
    return `<span class="chain-dot ${lit ? 'lit' : ''}" style="--fam:${fam.color}" title="${fam.label}">${fam.shape}</span>`;
  }).join('');
  const boons = [];
  if (state.boons.drawBonus) boons.push(`+${state.boons.drawBonus} draw/night`);
  if (state.boons.energyBonus) boons.push(`+${state.boons.energyBonus} oil/turn`);
  if (state.boons.blockBonus) boons.push(`+${state.boons.blockBonus} block/night`);
  return `<aside class="panel side-panel">
    <div class="panel-title">✦ CONSTELLATION CHAIN</div>
    <div class="chain-row">${fams}</div>
    <p class="hint">Play 3 different families in one turn: <strong>+1 oil, +2 aurora, draw 1</strong>.</p>
    <div class="panel-title">SCORE</div>
    <div class="score-big">${state.score}</div>
    <div class="stat-row"><span>Cards played</span><strong>${state.cardsPlayed}</strong></div>
    <div class="stat-row"><span>Beams fired</span><strong>${state.beamsFired}</strong></div>
    <div class="stat-row"><span>Constellations</span><strong>${state.constellations}</strong></div>
    ${boons.length ? `<div class="panel-title">BOONS</div><p class="hint">${boons.join(' · ')}</p>` : ''}
    <div class="panel-title">KEEPER'S LOG</div>
    <ul class="log">${state.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
  </aside>`;
}

export function tableHtml(state) {
  const hand = state.hand.map((inst, i) => cardHtml(inst, {
    hotkey: i + 1,
    cost: cardCost(state, inst),
    unaffordable: cardCost(state, inst) > state.energy,
  })).join('');
  return `<div class="table-grid">
    ${vitalsHtml(state)}
    <div class="center-col">
      ${foeHtml(state)}
      <div class="hand-zone">
        <div class="hand-label">YOUR HAND — click a card or press 1–${state.hand.length} · Space ends turn</div>
        <div class="hand">${hand || '<p class="hint">Hand empty — end the turn.</p>'}</div>
      </div>
    </div>
    ${sideHtml(state)}
  </div>
  <button class="end-turn" data-action="end">END TURN ▸<span>${esc(MOVE_TEXT[currentIntent(state)[0]](currentIntent(state)[1]))}</span></button>`;
}

export function titleHtml() {
  return `<div class="overlay title-screen">
    <div class="title-card">
      <div class="title-kicker">A POLAR-NIGHT CARD ROGUELIKE · NORWAY, MIDWINTER</div>
      <h1>AURORA<br>KEEPER</h1>
      <p class="title-sub">Twelve nights of polar dark. One lighthouse. A deck of flame, frost,
      aurora and tide against storms whose next moves lie face up on the table.</p>
      <div class="feature-chips">
        <span>🂠 36 unique cards · 4 families</span><span>☾ 12 nights · 9 storm foes</span>
        <span>❋ 6 blizzard events</span><span>✦ Aurora beam + constellation chains</span>
        <span>⬆ Draft &amp; gild between nights</span><span>⌨ Mouse + keys 1–8 / Space / B</span>
      </div>
      <button class="big-btn" data-action="start">▶ BEGIN THE WATCH (Enter)</button>
      <p class="howto"><strong>How to play:</strong> spend lamp oil on cards. Read the foe's storm hand and
      counter it — Block its strike, Chill its bite, pierce its Ward. Chain 3 families for a constellation,
      charge 5 aurora to fire the beam, draft a stronger deck each dawn. Survive all 12 nights.</p>
    </div>
  </div>`;
}

export function draftHtml(state) {
  const cards = state.draftChoices.map((id) => cardHtml({ id, upgraded: false, frozen: false }, { draft: true })).join('');
  return `<div class="overlay"><div class="sheet">
    <div class="title-kicker">DAWN AFTER NIGHT ${state.night} · THE SEA CALMS, BRIEFLY</div>
    <h2>Choose your reward</h2>
    <p class="sheet-sub">Add one card to your deck — or take the quiet options below.</p>
    <div class="draft-row">${cards}</div>
    <div class="draft-alt">
      <button class="alt-btn" data-action="draft-heal">☕ Rest by the stove — heal 10</button>
      <button class="alt-btn" data-action="draft-upgrade">✦ Gild a card — its numbers grow by half</button>
    </div>
  </div></div>`;
}

export function eventHtml(state) {
  const ev = currentEvent(state);
  return `<div class="overlay"><div class="sheet event-sheet">
    <div class="title-kicker">❋ BLIZZARD EVENT · AFTER NIGHT ${state.night}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="sheet-sub">${esc(ev.body)}</p>
    <div class="event-choices">
      ${ev.choices.map(([label], i) => `<button class="alt-btn big" data-action="event" data-idx="${i}">${esc(label)}</button>`).join('')}
    </div>
  </div></div>`;
}

export function endHtml(state, won) {
  return `<div class="overlay ${won ? 'win-screen' : 'loss-screen'}"><div class="sheet end-sheet">
    <div class="end-sigil">${won ? '☀' : '☾'}</div>
    <div class="title-kicker">${won ? 'THE TWELFTH DAWN' : `THE LIGHT WENT OUT ON NIGHT ${state.night}`}</div>
    <h2>${won ? 'YOU KEPT THE LIGHT' : 'THE DARK KEEPS THE COAST'}</h2>
    <p class="sheet-sub">${won
      ? 'The Long Dark breaks over the fjord. Ships you will never meet steer home by your lamp.'
      : `${esc(state.foe ? state.foe.name : 'The storm')} took the tower. Somewhere below, a ship turns away from the rocks.`}</p>
    <div class="end-stats">
      <span>Score <strong>${state.score}</strong></span>
      <span>Nights survived <strong>${won ? 12 : state.night - 1} / 12</strong></span>
      <span>Cards played <strong>${state.cardsPlayed}</strong></span>
      <span>Beams <strong>${state.beamsFired}</strong></span>
      <span>Constellations <strong>${state.constellations}</strong></span>
      <span>Hull left <strong>${Math.max(0, state.hp)} / ${state.maxHp}</strong></span>
    </div>
    <button class="big-btn" data-action="restart">↻ KEEP ANOTHER WATCH (Enter)</button>
  </div></div>`;
}

export function headerHtml(state, muted) {
  return `<header class="topbar">
    <span class="brand">✦ AURORA KEEPER</span>
    <span class="top-stat">Night <strong>${Math.max(1, state.night)} / 12</strong></span>
    <span class="top-stat">❤ <strong>${state.hp}/${state.maxHp}</strong></span>
    <span class="top-stat">✦ Aurora <strong>${state.aurora}/10</strong></span>
    <span class="top-stat">Score <strong>${state.score}</strong></span>
    <span class="top-spacer"></span>
    <button class="icon-btn" data-action="mute">${muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    <button class="icon-btn" data-action="restart">↻ New run</button>
  </header>
  ${state.banner && state.screen === 'table' ? `<div class="banner">${esc(state.banner)}</div>` : ''}`;
}
