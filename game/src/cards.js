// Aurora Keeper card pool: 36 original cards in four families, 9 storm foes,
// 6 blizzard events. Families differ by colour AND shape so a card reads at
// thumbnail size: flame triangle, frost diamond, aurora star, tide circle.

export const FAMILIES = {
  flame:  { label: 'FLAME',  shape: '▲', color: '#ff9a3c', deep: '#7a2d08' },
  frost:  { label: 'FROST',  shape: '◆', color: '#7fe7ff', deep: '#0b4a63' },
  aurora: { label: 'AURORA', shape: '✦', color: '#7dffb0', deep: '#14532d' },
  tide:   { label: 'TIDE',   shape: '●', color: '#7fb2ff', deep: '#1e3a6e' },
};

// Effect keys: dmg, block, burn (damage at foe turn start), chill (foe hits
// weaker), aurora (charge), draw, energy, heal, weak (foe damage halved once),
// pierce (ignores foe ward), all (also splashes the storm hand).
export const CARDS = [
  // ---- Flame: burn the dark back ----
  { id:'ember-strike', name:'Ember Strike', fam:'flame', cost:1, rarity:'common', text:'Deal 6 damage.', fx:{dmg:6} },
  { id:'oil-flare', name:'Oil Flare', fam:'flame', cost:1, rarity:'common', text:'Deal 4. Apply 2 Burn.', fx:{dmg:4,burn:2} },
  { id:'wick-trim', name:'Wick Trim', fam:'flame', cost:0, rarity:'common', text:'Deal 3. Gain 1 Aurora.', fx:{dmg:3,aurora:1} },
  { id:'signal-pyres', name:'Signal Pyres', fam:'flame', cost:2, rarity:'common', text:'Deal 9 damage.', fx:{dmg:9} },
  { id:'coal-heart', name:'Coal Heart', fam:'flame', cost:1, rarity:'uncommon', text:'Gain 2 Energy. Take 2 damage.', fx:{energy:2,self:2} },
  { id:'wildfire-verse', name:'Wildfire Verse', fam:'flame', cost:2, rarity:'uncommon', text:'Deal 7. Apply 3 Burn.', fx:{dmg:7,burn:3} },
  { id:'lens-of-dawn', name:'Lens of Dawn', fam:'flame', cost:3, rarity:'rare', text:'Deal 16. Pierce Ward.', fx:{dmg:16,pierce:1} },
  { id:'last-match', name:'The Last Match', fam:'flame', cost:0, rarity:'rare', text:'Deal 5. Draw 1. Exhaust.', fx:{dmg:5,draw:1,exhaust:1} },
  { id:'furnace-choir', name:'Furnace Choir', fam:'flame', cost:2, rarity:'uncommon', text:'Deal 5 twice if Aurora ≥ 3.', fx:{dmg:5,echo:5} },
  // ---- Frost: hold the line ----
  { id:'ice-shutter', name:'Ice Shutter', fam:'frost', cost:1, rarity:'common', text:'Gain 7 Block.', fx:{block:7} },
  { id:'rime-nails', name:'Rime Nails', fam:'frost', cost:1, rarity:'common', text:'Deal 4. Apply 1 Chill.', fx:{dmg:4,chill:1} },
  { id:'snowbank', name:'Snowbank', fam:'frost', cost:0, rarity:'common', text:'Gain 4 Block.', fx:{block:4} },
  { id:'glacier-wall', name:'Glacier Wall', fam:'frost', cost:2, rarity:'common', text:'Gain 13 Block.', fx:{block:13} },
  { id:'deep-freeze', name:'Deep Freeze', fam:'frost', cost:2, rarity:'uncommon', text:'Apply 3 Chill. Draw 1.', fx:{chill:3,draw:1} },
  { id:'mirror-ice', name:'Mirror Ice', fam:'frost', cost:1, rarity:'uncommon', text:'Gain 5 Block. Reflect 4.', fx:{block:5,reflect:4} },
  { id:'winter-ledger', name:'Winter Ledger', fam:'frost', cost:1, rarity:'uncommon', text:'Gain Block = 3 × cards in hand.', fx:{blockPerHand:3} },
  { id:'still-air', name:'Still Air', fam:'frost', cost:2, rarity:'rare', text:'Foe Weak 2 turns. Gain 8 Block.', fx:{weak:2,block:8} },
  { id:'aurora-ice', name:'Aurora Ice', fam:'frost', cost:1, rarity:'rare', text:'Gain 6 Block. Gain 2 Aurora.', fx:{block:6,aurora:2} },
  // ---- Aurora: charge the sky ----
  { id:'sky-lantern', name:'Sky Lantern', fam:'aurora', cost:1, rarity:'common', text:'Gain 2 Aurora. Draw 1.', fx:{aurora:2,draw:1} },
  { id:'green-ribbon', name:'Green Ribbon', fam:'aurora', cost:0, rarity:'common', text:'Gain 1 Aurora.', fx:{aurora:1} },
  { id:'star-chart', name:'Star Chart', fam:'aurora', cost:1, rarity:'common', text:'Draw 2 cards.', fx:{draw:2} },
  { id:'solar-wind', name:'Solar Wind', fam:'aurora', cost:2, rarity:'common', text:'Gain 3 Aurora. Deal 4.', fx:{aurora:3,dmg:4} },
  { id:'corona-veil', name:'Corona Veil', fam:'aurora', cost:1, rarity:'uncommon', text:'Gain 1 Aurora. Gain 6 Block.', fx:{aurora:1,block:6} },
  { id:'magnet-song', name:'Magnet Song', fam:'aurora', cost:2, rarity:'uncommon', text:'Gain 2 Aurora. Gain 1 Energy.', fx:{aurora:2,energy:1} },
  { id:'violet-curtain', name:'Violet Curtain', fam:'aurora', cost:2, rarity:'uncommon', text:'Deal damage = 2 × Aurora.', fx:{dmgPerAurora:2} },
  { id:'polar-crown', name:'Polar Crown', fam:'aurora', cost:3, rarity:'rare', text:'Gain 5 Aurora. Draw 2.', fx:{aurora:5,draw:2} },
  { id:'first-light', name:'First Light', fam:'aurora', cost:1, rarity:'rare', text:'Heal 4. Gain 2 Aurora.', fx:{heal:4,aurora:2} },
  // ---- Tide: mend and flow ----
  { id:'harbour-soup', name:'Harbour Soup', fam:'tide', cost:1, rarity:'common', text:'Heal 6.', fx:{heal:6} },
  { id:'rope-and-pulley', name:'Rope & Pulley', fam:'tide', cost:1, rarity:'common', text:'Draw 1. Gain 1 Energy.', fx:{draw:1,energy:1} },
  { id:'salt-bandage', name:'Salt Bandage', fam:'tide', cost:0, rarity:'common', text:'Heal 3.', fx:{heal:3} },
  { id:'undertow', name:'Undertow', fam:'tide', cost:2, rarity:'common', text:'Deal 8. Heal 2.', fx:{dmg:8,heal:2} },
  { id:'tide-table', name:'Tide Table', fam:'tide', cost:1, rarity:'uncommon', text:'Next card costs 0. Draw 1.', fx:{freeNext:1,draw:1} },
  { id:'whale-road', name:'Whale Road', fam:'tide', cost:2, rarity:'uncommon', text:'Draw 3. Discard nothing.', fx:{draw:3} },
  { id:'deep-well', name:'Deep Well', fam:'tide', cost:2, rarity:'uncommon', text:'Gain 2 Energy. Heal 3.', fx:{energy:2,heal:3} },
  { id:'moonlit-ferry', name:'Moonlit Ferry', fam:'tide', cost:3, rarity:'rare', text:'Heal 10. Draw 2.', fx:{heal:10,draw:2} },
  { id:'keepers-oath', name:"Keeper's Oath", fam:'tide', cost:2, rarity:'rare', text:'Gain 8 Block. Heal 5.', fx:{block:8,heal:5} },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// The starting deck: 12 cards, three per family, so constellations are live
// from night one.
export const STARTER_DECK = [
  'ember-strike','ember-strike','oil-flare',
  'ice-shutter','ice-shutter','rime-nails',
  'sky-lantern','green-ribbon','star-chart',
  'harbour-soup','rope-and-pulley','salt-bandage',
];

// 9 storm foes. Each holds a visible "storm hand" of intent cards the player
// reads and counters; ward absorbs damage until broken.
export const FOES = [
  { name:'Sleet Imp',        hp:34,  hue:'#9fd8ff', sigil:'❄', moves:[['scratch',7],['scratch',8],['gust',0]] },
  { name:'Fog Shepherd',     hp:44,  hue:'#b8c7e8', sigil:'≋', moves:[['scratch',8],['drain',5],['ward',8]] },
  { name:'Gale Hound',       hp:52,  hue:'#a7f3d0', sigil:'➤', moves:[['bite',11],['scratch',7],['bite',12]] },
  { name:'Rime Widow',       hp:62,  hue:'#d8b4fe', sigil:'✳', moves:[['scratch',10],['freeze',0],['drain',6]] },
  { name:'The Drowned Bell', hp:72,  hue:'#93c5fd', sigil:'♩', moves:[['toll',13],['ward',10],['scratch',10]] },
  { name:'Blizzard Twins',   hp:82,  hue:'#e0f2fe', sigil:'❋', moves:[['bite',12],['bite',12],['freeze',0]] },
  { name:'Aurora Eater',     hp:92,  hue:'#86efac', sigil:'◐', moves:[['drain',8],['scratch',12],['ward',12]] },
  { name:'The Ninth Gale',   hp:106, hue:'#fca5a5', sigil:'♆', moves:[['toll',16],['bite',14],['freeze',0]] },
  { name:'THE LONG DARK',    hp:138, hue:'#fbbf24', sigil:'☾', moves:[['toll',18],['drain',9],['ward',14],['bite',15]] },
];

export const MOVE_TEXT = {
  scratch: (n) => `Strikes for ${n}`,
  bite:    (n) => `Bites for ${n}`,
  toll:    (n) => `Tolls for ${n} — pierces half your Block`,
  drain:   (n) => `Drains ${n} Aurora, strikes ${Math.ceil(n / 2)}`,
  ward:    (n) => `Raises Ward ${n}`,
  freeze:  ()  => 'Freezes a card in your hand',
  gust:    ()  => 'Gust: you discard a random card',
};

// 6 blizzard events between nights: a real choice, never a coin flip.
export const EVENTS = [
  { title:'A ship blinks in the fog', body:'Three short flashes. Someone out there is counting on your light.',
    choices:[['Burn extra oil: heal 8', {heal:8}], ['Signal back: gain 3 Aurora next night', {auroraNext:3}]] },
  { title:'Ice on the gallery rail', body:'The lamp room door is frozen shut. The axe is downstairs, the kettle is here.',
    choices:[['Chop through: lose 4 HP, upgrade a card', {hurt:4, upgrade:1}], ['Kettle steam: heal 5', {heal:5}]] },
  { title:'A raven with a brass key', body:'It drops the key, tilts its head, and waits to be paid in something shiny.',
    choices:[['Trade a card away: gain a rare card', {tradeRare:1}], ['Feed it soup: heal 6', {heal:6}]] },
  { title:'The logbook writes itself', body:'Tonight’s page is already filled, in your handwriting, ending mid-sentence.',
    choices:[['Read on: draw +1 every night', {drawBonus:1}], ['Close it: gain 10 max HP', {maxHp:10}]] },
  { title:'Aurora over the harbour', body:'The whole fjord turns green. The boats below look like toys in a lit tank.',
    choices:[['Charge the lens: +4 Aurora next night', {auroraNext:4}], ['Rest in the glow: heal 9', {heal:9}]] },
  { title:'Footprints in fresh snow', body:'They circle the tower twice and stop at your door. Nothing knocks.',
    choices:[['Open the door: fight bold, +1 Energy each turn', {energyBonus:1}], ['Bar the door: gain 8 Block each night', {blockBonus:8}]] },
];
