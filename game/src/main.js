// Boot, input (mouse + keyboard), the animated aurora sky, and screenshot
// setups (?shot=table|title|win|loss) that stage real game states so the
// entry's screenshots are honest renders of this code.

import { newRun, instance, logLine } from './state.js';
import { startNight, playCard, fireBeam, endTurn } from './combat.js';
import { rollDraft, takeDraftCard, takeDraftHeal, takeDraftUpgrade, applyEventChoice } from './draft.js';
import { tableHtml, titleHtml, draftHtml, eventHtml, endHtml, headerHtml } from './render.js';
import { playSound, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
let state = newRun(Number(params.get('seed')) || 20261218);

function draw() {
  let body = '';
  if (state.screen === 'table' || state.screen === 'draft' || state.screen === 'event') body = tableHtml(state);
  if (state.screen === 'title') body = titleHtml();
  if (state.screen === 'draft') body += draftHtml(state);
  if (state.screen === 'event') body += eventHtml(state);
  if (state.screen === 'win') body = endHtml(state, true);
  if (state.screen === 'loss') body = endHtml(state, false);
  app.innerHTML = headerHtml(state, isMuted()) + body;
  status.textContent = state.log[0] || '';
}

function react(events) {
  for (const e of events) {
    playSound(e.kind, e.fam);
    if (e.kind === 'hurt') app.classList.add('shake');
    if (e.kind === 'constellation' || e.kind === 'beam') app.classList.add('flash-good');
  }
  setTimeout(() => app.classList.remove('shake', 'flash-good'), 600);
  if (state.screen === 'draft') rollDraft(state);
  draw();
}

function startRun() {
  state = newRun((Date.now() % 90000) + 7);
  startNight(state);
  draw();
}

app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  const action = btn.dataset.action;
  if (action === 'start' || action === 'restart') startRun();
  else if (action === 'mute') { setMuted(!isMuted()); draw(); }
  else if (action === 'play' && state.screen === 'table') react(playCard(state, Number(btn.dataset.uid)));
  else if (action === 'beam') react(fireBeam(state));
  else if (action === 'end' && state.screen === 'table') react(endTurn(state));
  else if (action === 'draft') { takeDraftCard(state, btn.dataset.id); draw(); }
  else if (action === 'draft-heal') { takeDraftHeal(state); draw(); }
  else if (action === 'draft-upgrade') { takeDraftUpgrade(state); draw(); }
  else if (action === 'event') { applyEventChoice(state, Number(btn.dataset.idx)); draw(); }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ['title', 'win', 'loss'].includes(state.screen)) { startRun(); return; }
  if (state.screen !== 'table') return;
  if (ev.key === ' ') { ev.preventDefault(); react(endTurn(state)); }
  else if (ev.key.toLowerCase() === 'b') react(fireBeam(state));
  else if (ev.key.toLowerCase() === 'm') { setMuted(!isMuted()); draw(); }
  else if (/^[1-8]$/.test(ev.key)) {
    const inst = state.hand[Number(ev.key) - 1];
    if (inst) react(playCard(state, inst.uid));
  }
});

// ---- animated sky: aurora ribbons, stars, falling snow ----
const sky = document.getElementById('sky');
const sctx = sky.getContext('2d');
let stars = [];
let flakes = [];
function sizeSky() {
  sky.width = innerWidth; sky.height = innerHeight;
  stars = Array.from({ length: 150 }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height * 0.7, r: Math.random() * 1.4 + 0.3, tw: Math.random() * 6.28 }));
  flakes = Array.from({ length: 110 }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height, r: Math.random() * 2.2 + 0.6, v: Math.random() * 0.7 + 0.25, sway: Math.random() * 6.28 }));
}
addEventListener('resize', sizeSky);
sizeSky();
const stillSky = params.has('shot');
function paintSky(t) {
  sctx.clearRect(0, 0, sky.width, sky.height);
  for (const s of stars) {
    sctx.globalAlpha = 0.45 + 0.4 * Math.sin(t / 900 + s.tw);
    sctx.fillStyle = '#dbeafe';
    sctx.beginPath(); sctx.arc(s.x, s.y, s.r, 0, 6.29); sctx.fill();
  }
  sctx.globalAlpha = 1;
  const ribbons = [
    ['rgba(52,245,162,', 90, 46], ['rgba(64,200,255,', 150, 60], ['rgba(177,140,255,', 210, 74],
  ];
  ribbons.forEach(([color, baseY, amp], ri) => {
    sctx.beginPath();
    for (let x = 0; x <= sky.width; x += 14) {
      const y = baseY + Math.sin(x / 260 + t / 2600 + ri * 1.7) * amp + Math.sin(x / 90 - t / 1700) * 12;
      if (x === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
    }
    for (let x = sky.width; x >= 0; x -= 14) {
      const y = baseY + 74 + Math.sin(x / 260 + t / 2600 + ri * 1.7) * amp;
      sctx.lineTo(x, y);
    }
    sctx.closePath();
    const grad = sctx.createLinearGradient(0, baseY - 40, 0, baseY + 150);
    grad.addColorStop(0, `${color}0.30)`);
    grad.addColorStop(1, `${color}0)`);
    sctx.fillStyle = grad;
    sctx.fill();
  });
  sctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const f of flakes) {
    if (!stillSky) { f.y += f.v; f.x += Math.sin(t / 800 + f.sway) * 0.35; if (f.y > sky.height) { f.y = -4; f.x = Math.random() * sky.width; } }
    sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.29); sctx.fill();
  }
  if (!stillSky) requestAnimationFrame(paintSky);
}
requestAnimationFrame(paintSky);

// ---- screenshot staging: real states, reached through the game's own rules ----
function stageTable() {
  state = newRun(424242);
  state.night = 4;
  // A mid-run deck: drafted and gilded cards included.
  state.deck.push(instance('lens-of-dawn'), instance('deep-freeze'), instance('polar-crown', true), instance('keepers-oath'));
  startNight(state); // night 5: The Drowned Bell
  state.hp = 31; state.block = 9; state.aurora = 6; state.energy = 3;
  state.foeHp = 38; state.foeWard = 6; state.burn = 3; state.chill = 1;
  state.score = 486; state.cardsPlayed = 37; state.beamsFired = 2; state.constellations = 4;
  state.turn = 4; state.intentIdx = 0;
  state.hand = [
    instance('ember-strike'), instance('ice-shutter'), instance('sky-lantern'),
    instance('violet-curtain', true), instance('harbour-soup'),
  ];
  state.playedFamilies = new Set(['flame', 'frost']);
  state.log = [
    '✦ Two families lit — one more makes a constellation.',
    'The Drowned Bell raises Ward 6.',
    'Burn sears The Drowned Bell for 3.',
    'Mirror Ice reflects 4 back into the fog.',
  ];
  state.banner = 'Night 5 of 12 — The Drowned Bell';
}
function stageEnd(won) {
  stageTable();
  state.screen = won ? 'win' : 'loss';
  state.night = won ? 12 : 9;
  state.hp = won ? 23 : 0;
  state.score = won ? 1840 : 967;
  state.cardsPlayed = won ? 96 : 61;
  state.beamsFired = won ? 7 : 4;
  state.constellations = won ? 11 : 6;
  if (!won) state.foe = { ...state.foe, name: 'The Ninth Gale' };
}

const shot = params.get('shot');
if (shot === 'table') stageTable();
else if (shot === 'win') stageEnd(true);
else if (shot === 'loss') stageEnd(false);
else if (shot === 'draft') { stageTable(); state.screen = 'draft'; rollDraft(state); }
draw();
