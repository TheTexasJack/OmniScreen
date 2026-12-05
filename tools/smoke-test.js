#!/usr/bin/env node
/* OMNISCREEN smoke test.  No dependencies.  Usage: node tools/smoke-test.js
   Checks that config and content load, that they agree with each other, that every page is
   stamped with the current version, that every local file a page links to exists, and that
   player-facing text follows the prose rules. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
let failures = 0;
let passes = 0;

function check(ok, msg) {
  if (ok) passes++;
  else { failures++; console.error('FAIL  ' + msg); }
}

// ---------- Load the shared scripts the way a browser would ----------
const ctx = {};
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['js/config.js', 'js/content.js', 'js/worlds.js', 'js/roster.js', 'js/combat.js']) {
  try { vm.runInContext(read(f), ctx, { filename: f }); check(true, f); }
  catch (e) { check(false, `${f} failed to load: ${e.message}`); }
}
const OMS = ctx.OMS || {};
const CFG = OMS.CONFIG || {};
const C = OMS.CONTENT || {};
const S = CFG.session || {};

// ---------- Config ----------
check(/^\d+\.\d+\.\d+$/.test(OMS.VERSION || ''), 'OMS.VERSION is x.y.z');
check(CFG.stage && CFG.stage.width > 0 && CFG.stage.height > 0, 'stage size set');
check(CFG.sync && CFG.sync.channel && CFG.sync.storageKey, 'sync channel and storage key set');

// ---------- Content agrees with config ----------
const screenIds = (C.screens || []).map((s) => s.id);
for (const id of ['idle', 'brief', 'combat', 'takeover']) check(screenIds.includes(id), `screen "${id}" listed in content`);
check((C.locks || []).length === S.locksTotal, 'one lock in content per locksTotal in config');
check((C.coupler || []).length === S.locksTotal + 1, 'one coupler readout per lock count (0 to locksTotal)');
check((C.locations || []).length > 0, 'at least one location');
check(new Set((C.locations || []).map((l) => l.id)).size === (C.locations || []).length, 'location ids are unique');
for (const k of Object.keys(S.counters || {})) {
  const c = S.counters[k];
  check(c.min <= c.start && c.start <= c.max, `counter ${k}: min <= start <= max`);
}
for (const k of Object.keys(S.clocks || {})) check(S.clocks[k].segments > 0, `clock ${k} has segments`);
check((C.rock && C.rock.lines || []).length > 0, 'R.O.C.K. has status lines');

// ---------- Briefs ----------
check((C.briefs || []).length > 0, 'at least one brief');
for (const B of C.briefs || []) {
  for (const f of ['id', 'title', 'tag', 'location', 'objective', 'details', 'success', 'failure']) check(typeof B[f] === 'string' && B[f].length > 0, `brief ${B.id}: has ${f}`);
}
check(new Set((C.briefs || []).map((b) => b.id)).size === (C.briefs || []).length, 'brief ids are unique');

// ---------- Combat ----------
const RO = OMS.ROSTER || {};
check((RO.party || []).length > 0, 'roster has a party');
for (const p of RO.party || []) check(p.hp > 0 && p.heatcap > 0 && p.structure > 0 && p.stress > 0, `party ${p.id} has max values`);
for (const [k, e] of Object.entries(RO.enemies || {})) {
  for (const s of ['hp', 'armor', 'structure', 'stress', 'evasion', 'edef', 'speed', 'sensors', 'save', 'heatcap']) check(typeof e.stats[s] === 'number', `enemy ${k} has ${s}`);
  check(Array.isArray(e.skills) && e.skills.length === 4, `enemy ${k} has four mech skills`);
  check(['pirate', 'kraven'].includes(e.faction), `enemy ${k} has a known faction`);
}
for (const enc of RO.encounters || []) {
  for (const e of enc.enemies) check(!!RO.enemies[e.ref], `encounter ${enc.id}: enemy ${e.ref} exists`);
  for (const c of enc.clocks) check((C.clocks || []).some((d) => d.id === c), `encounter ${enc.id}: clock ${c} exists`);
}
for (const d of C.clocks || []) {
  if (d.kind === 'clock') check(S.clocks && S.clocks[d.id] && S.clocks[d.id].segments > 0, `clock ${d.id} has segments in config`);
  if (d.kind === 'counter') check(S.counters && S.counters[d.counter], `counter ${d.counter} exists in config`);
}
check((C.combat && C.combat.levels || []).length === 3, 'three reveal levels');
const fmapNames = Object.values(C.foundryConditions || {});
for (const g of C.conditionGroups || []) for (const c of g.items) check((C.conditions || []).includes(c), `condition group ${g.label}: ${c} is a condition`);
check((C.conditionGroups || []).reduce((n, g) => n + g.items.length, 0) === (C.conditions || []).length, 'every condition is in one group');
for (const c of C.conditions || []) check(fmapNames.includes(c), `condition ${c} has a Foundry status id`);
{
  const bridgeSrc = read('foundry/bridge.js');
  for (const id of Object.keys(C.foundryConditions || {}).concat(Object.keys(C.foundryTiers || {}))) check(bridgeSrc.includes(`'${id}'`), `bridge may write status ${id}`);
}
for (const f of C.enemyFields || []) check(f.lvl >= 0 && f.lvl < 3, `enemy field ${f.k} has a valid level`);
try {
  const cb = OMS.combat.defaultCombat();
  for (const enc of RO.encounters || []) {
    OMS.combat.loadEncounter(cb, enc.id);
    check(cb.units.filter((u) => u.side === 'enemy').length === enc.enemies.length, `encounter ${enc.id} loads its enemies`);
    const u = cb.units.find((x) => x.side === 'enemy' && !x.destroyed);
    for (const f of C.enemyFields) OMS.combat.value(u, f);
    const before = u.reveal;
    OMS.combat.lockOn(u);
    check(u.reveal === before && u.cond.includes('LOCK ON'), `LOCK ON adds only the condition in ${enc.id}`);
    OMS.combat.panopticon(u, 3);
    check(u.reveal >= 1 && u.snap.round === 3, `PANOPTICON reveals and stamps in ${enc.id}`);
    OMS.combat.clearLock(u);
    check(!u.cond.includes('LOCK ON') && u.reveal >= 1, `CONSUME LOCK ON keeps the reveal in ${enc.id}`);
  }
} catch (e) { check(false, `combat helpers failed: ${e.message}`); }

// ---------- Takeovers ----------
const tkTypes = (C.takeoverTypes || []).map((t) => t.id);
for (const id of ['alert', 'transmission', 'intrusion', 'stamp', 'blackout']) check(tkTypes.includes(id), `takeover type ${id} listed`);
for (const p of C.takeoverPresets || []) {
  check(tkTypes.includes(p.type), `preset "${p.label}" has a real type`);
  if (p.tone) check((C.takeoverTones || []).some((t) => t.id === p.tone), `preset "${p.label}" tone exists`);
  if (p.backdrop) check((C.takeoverBackdrops || []).some((b) => b.id === p.backdrop), `preset "${p.label}" backdrop exists`);
  if (p.who) check(!!(C.speakers || {})[p.who], `preset "${p.label}" speaker exists`);
}
for (const b of C.takeoverBackdrops || []) if (b.src) check(fs.existsSync(path.join(ROOT, b.src)), `backdrop ${b.id} file exists`);
check((C.holdGags || []).length > 0 && typeof C.wipeWord === 'string', 'HOLD gags and wipe word set');
const WP = CFG.wipe || {};
const wipeMs = WP.fadeInMs + WP.enterMs + WP.pauseMs + WP.dashMs + WP.bonkMs + WP.blankMs + WP.fadeOutMs;
check(wipeMs <= 2000, `the R.O.C.K. wipe stays under 2 seconds, even with a bonk (${wipeMs} ms)`);
check(CFG.fade && CFG.fade.screenMs * 2 <= 2000, 'screen fade stays under 2 seconds');

// ---------- Planetary scan ----------
const WORLDS = OMS.WORLDS || [];
check(screenIds.includes('scan'), 'screen "scan" listed in content');
check(WORLDS.length > 0, `worlds loaded (${WORLDS.length})`);
check(new Set(WORLDS.map((w) => w.fields.slug)).size === WORLDS.length, 'world slugs are unique');
for (const w of WORLDS) check(w.name && w.fields.slug && w.deep && w.deep.cls, `world ${w.name} has a name, slug, and scan class`);
check(!/\u2014/.test(read('js/worlds.js')), 'no em dashes in js/worlds.js');
const SC = CFG.scan || {};
check(SC.textMinPx > 0 && SC.textMaxPx >= SC.textMinPx, 'scan text sizes are sane');
for (const k of ['strip', 'data', 'text']) check((C.scan && C.scan[k] || []).length > 0, `scan ${k} fields listed`);

// ---------- Mission map (campaign packs) ----------
try {
  vm.runInContext(read('campaigns/remnant/mission-map.js'), ctx, { filename: 'campaigns/remnant/mission-map.js' });
  check(screenIds.includes('map'), 'screen "map" listed in content');
  const MM = CFG.missionMap || {};
  check(MM.flashSeconds > 0 && MM.routeDrawMs > 0 && MM.bandPx > 0, 'mission map timings and sizes set');
  for (const k of ['here', 'next', 'now', 'progress', 'secret', 'secretPlace', 'done']) check(typeof (C.missionMap || {})[k] === 'string', `mission map word ${k} set`);
  for (const M of OMS.MISSION_MAPS || []) {
    check(M.id && M.title && M.art && M.art.w > 0 && M.art.h > 0, `map ${M.id}: has id, title, and art size`);
    for (const f of [M.art.lines, M.art.hull]) check(fs.existsSync(path.join(ROOT, f)), `map ${M.id}: art ${f} exists`);
    const zids = M.zones.map((z) => z.id);
    check(new Set(zids).size === zids.length, `map ${M.id}: zone ids are unique`);
    for (const z of M.zones) {
      check(z.code && z.name, `map ${M.id}: zone ${z.id} has a code and name`);
      check(z.x >= 0 && z.y >= 0 && z.x + z.w <= M.art.w && z.y + z.h <= M.art.h, `map ${M.id}: zone ${z.id} sits on the art`);
    }
    check(M.steps.length > 0 && M.startStep >= 0 && M.startStep < M.steps.length, `map ${M.id}: has steps and a valid start`);
    check(new Set(M.steps.map((x) => x.id)).size === M.steps.length, `map ${M.id}: step ids are unique`);
    for (const st of M.steps) {
      check(zids.includes(st.zone), `map ${M.id}: step ${st.id} names a real zone`);
      check(st.label && st.place, `map ${M.id}: step ${st.id} has a label and place`);
    }
    check(!/\u2014/.test(read('campaigns/' + M.id + '/mission-map.js')), `no em dashes in campaigns/${M.id}/mission-map.js`);
  }
  check((OMS.MISSION_MAPS || []).length > 0, 'at least one mission map');
} catch (e) { check(false, `mission map failed to load: ${e.message}`); }

// ---------- Chatter ----------
const speakers = C.speakers || {};
for (const k of Object.keys(speakers)) {
  if (speakers[k].icon) check(fs.existsSync(path.join(ROOT, speakers[k].icon)), `speaker ${k} icon exists`);
}
for (const sc of C.chatterScreens || []) check(screenIds.includes(sc), `chatter screen "${sc}" is a real screen`);
const allLines = [].concat(...(C.banks || []).map((b) => b.lines), C.ambient || [], [C.pulse && C.pulse.line]);
check(new Set((C.banks || []).map((b) => b.id)).size === (C.banks || []).length, 'bark bank ids are unique');
for (const ln of allLines) check(Array.isArray(ln) && speakers[ln[0]] && typeof ln[1] === 'string' && ln[1].length > 0, `chatter line has a known speaker: ${JSON.stringify(ln).slice(0, 60)}`);
check(C.pulse && fs.existsSync(path.join(ROOT, C.pulse.audio)), 'pulse audio file exists');
const CH = CFG.chatter || {};
check(CH.maxLines > 0 && CH.typeCharsPerSecond > 0, 'chatter limits set');
check(CH.ambientMinSeconds > 0 && CH.ambientMaxSeconds >= CH.ambientMinSeconds, 'ship-log trickle gap is sane');

// ---------- Auto chatter (js/barks.js, js/chatter-auto.js) ----------
try {
  vm.runInContext(read('js/barks.js'), ctx, { filename: 'js/barks.js' });
  const B = OMS.BARKS || {};
  const TRIG = ['contact', 'newContact', 'hit', 'taunt', 'bigHit', 'lowHp', 'structure', 'heat', 'stress', 'meltdown', 'burn', 'cond', 'kill', 'allyDown', 'turn', 'round'];
  const FILL = ['me', 'them', 'frame', 'count', 'one', 'cond', 'wo'];
  for (const v of ['pirate', 'merc', 'horror', 'tac', 'ai', 'd33z', 'remnant']) check(!!B[v], `barks: voice ${v} exists`);
  let nLines = 0;
  for (const [v, banks] of Object.entries(B)) for (const [t, list] of Object.entries(banks)) {
    check(TRIG.includes(t), `barks: ${v}.${t} is a known trigger`);
    for (const ln of list) {
      nLines++;
      check(typeof ln === 'string' && ln.length > 0, `barks: ${v}.${t} line is text`);
      for (const m of ln.match(/\{(\w+)\}/g) || []) check(FILL.includes(m.slice(1, -1)), `barks: ${v}.${t} fill-in ${m} is known`);
      check(!/[^.]\. [^ ]/.test(ln), `barks: two spaces after a period: ${ln.slice(0, 50)}`);
    }
  }
  check(nLines > 300, `barks: plenty of lines (${nLines})`);
  check(!/—/.test(read('js/barks.js')), 'no em dashes in js/barks.js');
  for (const k of ['PIRATE', 'KRAVEN', 'HORROR', 'TAC', 'AI', 'D33ZNU75', 'REMNANT']) check(!!(C.speakers || {})[k], `auto chatter speaker ${k} exists`);
  const AC = CFG.autoChatter || {};
  check(['ask', 'auto', 'off'].includes(AC.defaultMode), 'auto chatter default mode is ask, auto, or off');
  check(AC.cooldownSeconds >= 1 && AC.queueMax > 0, 'auto chatter cooldown and queue set');
  for (const id of AC.conditions || []) check(!!(C.foundryConditions || {})[id], `auto chatter condition ${id} has a chip name`);

  vm.runInContext(read('js/foundry-feed.js'), ctx, { filename: 'js/foundry-feed.js' });
  vm.runInContext(read('js/chatter-auto.js'), ctx, { filename: 'js/chatter-auto.js' });
  const T = OMS.autoChatter._test;
  const st = { foundry: { on: true }, chatter: { mode: 'auto' }, ai: {}, combat: { units: [
    { uid: 'g', side: 'party', ref: 'goat', label: 'THE GOAT', fkey: 'a:deez' },
    { uid: 'p', side: 'enemy', ref: 'scourer', label: 'P1', fkey: 't:sc' }] } };
  const sent = [];
  T.use({ state: () => st, commit: () => {}, pushLine: (who, text, amb, as) => sent.push({ who, text, as }) });
  const hp = (v, m) => ({ value: v, max: m });
  const unitC = (o) => Object.assign({ type: 'npc', hp: hp(13, 13), heat: hp(0, 8), structure: hp(1, 1), stress: hp(1, 1), statuses: [], active: false, defeated: false, inTracker: true, ai: '', folder: '' }, o);
  const goat = () => unitC({ key: 'a:deez', name: 'Deez', actor: 'Deez', type: 'mech', side: 'party', frame: 'Goblin', hp: hp(7, 7), structure: hp(4, 4), stress: hp(4, 4), ai: 'COMP/CON-Class Assistant Unit' });
  const sc = () => unitC({ key: 't:sc', name: 'P1', actor: 'Scourer', side: 'hostile', folder: 'Pirates' });
  const seeder = () => unitC({ key: 't:sd', name: 'Seeder T2', actor: 'Seeder', side: 'hostile', folder: 'Pirates', statuses: ['invisible'] });
  const snapOf = (cs, o) => Object.assign({ v: 3, scene: 's1', inCombat: true, round: 1, combatants: cs }, o || {});
  const ix = (cs, o) => T.index(snapOf(cs, o));
  // A hit on the Scourer, with nobody active: the Scourer itself complains as a pirate.
  let a = [goat(), sc(), seeder()], b = [goat(), sc(), seeder()];
  b[1].hp = hp(9, 13);
  let ev = T.detect(ix(a), ix(b));
  check(ev.length === 1 && ev[0].t === 'bigHit', 'auto chatter: 4 of 13 HP is a big hit');
  let sp = T.speak(ev[0], ix(b));
  check(sp && (sp.who === 'PIRATE' && sp.as === 'P1 ☠' || sp.who === 'REMNANT'), 'auto chatter: a pirate speaks under its board name');
  // Burn on The Goat: The Goat's COMP/CON (SON GOKU, from the roster) speaks.
  b = [goat(), sc(), seeder()]; b[0].statuses = ['burn'];
  ev = T.detect(ix(a), ix(b));
  check(ev.length === 1, 'auto chatter: the Burn icon makes one event');
  b = [goat(), sc(), seeder()]; b[0].burn = 2;
  ev = T.detect(ix(a), ix(b));
  check(ev.length === 1 && ev[0].t === 'burn', 'auto chatter: the Burn number going up is a burn event');
  sp = T.speak(ev[0], ix(b));
  check(ev[0].t === 'burn' && sp.who === 'AI' && sp.as === 'SON GOKU', 'auto chatter: The Goat\'s AI speaks as SON GOKU');
  st.ai['a:deez'] = { mode: 'off' };
  sp = T.speak(ev[0], ix(b));
  check(sp.who === 'TAC', 'auto chatter: NO AI falls back to TACNET');
  st.ai = {};
  // The invisible Seeder never speaks, is never spoken about, and is left out of counts.
  b = [goat(), sc(), seeder()]; b[2].hp = hp(1, 14); b[2].statuses = ['invisible', 'burn'];
  check(T.detect(ix(a), ix(b)).length === 0, 'auto chatter: an invisible unit makes no events');
  b = [goat(), sc(), seeder()]; b[1].statuses = ['cover_hard', 'resistance_heat', 'jammed'];
  ev = T.detect(ix(a), ix(b));
  check(ev.length === 1 && ev[0].cond === 'JAMMED', 'auto chatter: JAMMED gets a line, cover and resists stay quiet');
  let ok = true;
  for (let i = 0; i < 40; i++) {
    const s2 = T.speak({ t: 'contact', key: '', prio: 7 }, ix([goat(), sc(), seeder()]));
    if (s2 && s2.vars.count !== 1) ok = false;
    if (s2 && /SEEDER/.test(s2.text)) ok = false;
  }
  check(ok, 'auto chatter: first contact counts only visible units');
  // Destroyed with the Goat active: a kill line, or a pirate friend, or REMNANT.
  b = [goat(), sc(), seeder()]; b[1].defeated = true; b[0].active = true; a[0].active = true;
  ev = T.detect(ix(a), ix(b));
  check(ev.some((e) => e.t === 'destroyed'), 'auto chatter: a defeated unit is destroyed');
  // feed(): AUTO sends one line, the cooldown holds the next.
  T.use({ state: () => st, commit: () => {}, pushLine: (who, text, amb, as) => sent.push({ who, text, as }) });
  sent.length = 0;
  T.feed(snapOf([goat(), sc()]));
  const s3 = [goat(), sc()]; s3[0].hp = hp(1, 7);
  T.feed(snapOf(s3));
  const s4 = [goat(), sc()]; s4[0].hp = hp(1, 7); s4[1].hp = hp(1, 13);
  T.feed(snapOf(s4));
  check(sent.length === 1, `auto chatter: AUTO sends one line, then waits out the cooldown (${sent.length})`);
  check(sent.every((x) => !/\{\w+\}/.test(x.text)), 'auto chatter: every fill-in is filled');
  st.chatter.mode = 'off'; sent.length = 0;
  T.use({ state: () => st, commit: () => {}, pushLine: (who, text) => sent.push(text) });
  T.feed(snapOf([goat(), sc()])); T.feed(snapOf(s4));
  check(sent.length === 0 && T.queue().length === 0, 'auto chatter: OFF says nothing');
  st.chatter.mode = 'ask';
  T.use({ state: () => st, commit: () => {}, pushLine: (who, text) => sent.push(text) });
  T.feed(snapOf([goat(), sc()])); T.feed(snapOf(s4, { round: 1 }));
  check(sent.length === 0 && T.queue().length === 1, 'auto chatter: ASK queues the line instead of sending it');
  T.feed(snapOf(s4, { scene: 's2' }));
  check(T.queue().length === 1, 'auto chatter: a scene change makes no lines');
} catch (e) { check(false, `auto chatter failed: ${e.stack}`); }

// ---------- Sync defaults ----------
ctx.localStorage = { getItem: () => null, setItem: () => {} };
ctx.addEventListener = () => {};
try {
  vm.runInContext(read('js/sync.js'), ctx, { filename: 'js/sync.js' });
  const st = ctx.OMS.sync.defaultState();
  check(st.screen === 'idle', 'session starts on the Idle screen');
  check(C.locations.some((l) => l.id === st.locationId), 'default location exists');
  for (const k of Object.keys(S.counters)) check(st.counters[k] === S.counters[k].start, `default counter ${k}`);
} catch (e) { check(false, `js/sync.js failed: ${e.message}`); }

// ---------- Foundry bridge ----------
try {
  const mf = JSON.parse(read('module.json'));
  check(mf.id === 'omniscreen', 'module.json id is omniscreen (the folder in Data/modules must have this name)');
  check(mf.version === OMS.VERSION, `module.json stamped v${OMS.VERSION} (run node tools/stamp.js)`);
  for (const f of mf.esmodules || []) check(fs.existsSync(path.join(ROOT, f)), `module script ${f} exists`);
  const bridge = read('foundry/bridge.js');
  check(bridge.includes(`const CHANNEL = '${CFG.sync.channel}'`), 'bridge talks on the same channel as the pages');
  check(/token\.hidden/.test(bridge) && /c && c\.hidden\) continue/.test(bridge), 'bridge leaves out hidden tokens and hidden combatants');
  check(!/—/.test(bridge), 'no em dashes in foundry/bridge.js');
} catch (e) { check(false, `module.json or bridge failed: ${e.message}`); }
try {
  vm.runInContext(read('js/foundry-feed.js'), ctx, { filename: 'js/foundry-feed.js' });
  const st = { round: 1, foundry: { on: true }, combat: OMS.combat.defaultCombat() };
  OMS.combat.loadEncounter(st.combat, 'safe01');
  const hp = (v, m) => ({ value: v, max: m });
  const snap = { v: 1, inCombat: true, round: 3, combatants: [
    { key: 'a:deez', name: 'Deez', actor: 'Deez', type: 'mech', side: 'friendly', hp: hp(5, 9), heat: hp(2, 6), structure: hp(4, 4), stress: hp(4, 4), act: { value: 0, max: 1 }, active: false, defeated: false, statuses: ['lockon', 'slow', 'npc_tier_2'] },
    { key: 't:p2', name: 'Seeder T2', actor: 'Seeder T2', type: 'npc', side: 'hostile', hp: hp(9, 14), heat: hp(0, 10), structure: hp(1, 1), stress: hp(1, 1), act: { value: 1, max: 1 }, active: true, defeated: false, statuses: ['invisible'] },
    { key: 't:p4', name: 'Assault', actor: 'Assault', type: 'npc', side: 'hostile', hp: hp(18, 18), heat: hp(0, 8), structure: hp(1, 1), stress: hp(1, 1), act: { value: 1, max: 1 }, active: false, defeated: false, statuses: [] }
  ] };
  check(OMS.foundry.apply(st, snap) === true, 'feed: a snapshot changes the board');
  const U = (id) => st.combat.units.find((u) => u.uid === id || u.label === id);
  const goat = U('goat');
  check(goat.fkey === 'a:deez' && goat.hp === 5 && OMS.combat.maxes(goat).hp === 9, 'feed: THE GOAT links to Deez and takes HP and max');
  check(goat.acted === true && goat.fcond.join() === 'LOCK ON,SLOWED', 'feed: ACTED and conditions come over, unknown statuses dropped');
  check(U('P2').fkey === 't:p2' && U('P2').active && !U('P2').hidden, 'feed: Seeder T2 links to P2 and is the active turn');
  check(U('P4').fkey === 't:p4', 'feed: Assault links by class');
  check(!('fkey' in U('alpha')), 'feed: a card with no match stays on AUTO');
  check(st.round === 3, 'feed: round follows Foundry');
  check(OMS.foundry.apply(st, snap) === false, 'feed: the same snapshot again changes nothing');
  snap.combatants = snap.combatants.filter((c) => c.key !== 't:p4');
  OMS.foundry.apply(st, snap);
  check(U('P4').hidden === true, 'feed: a linked enemy that vanishes from the tracker leaves the TV');
  U('P2').fkey = '';
  snap.combatants[1].hp = hp(1, 14);
  OMS.foundry.apply(st, snap);
  check(U('P2').hp !== 1, 'feed: a card set to NONE is never touched');
  st.foundry.on = false;
  snap.combatants[0].hp = hp(1, 9);
  check(OMS.foundry.apply(st, snap) === false && goat.hp === 5, 'feed: OFF means hand-driven');
  // CONNECT TO FOUNDRY rebuilds the board from the scene.
  const blk = { cls: 'Berserker', template: 'Pirate', tier: 2, stats: { hp: 20, armor: 1, structure: 1, stress: 1, evasion: 8, edef: 8, speed: 5, sensors: 5, save: 10, heatcap: 6 }, skills: [2, 1, 0, 0], weapons: ['Axe'], systems: [] };
  const scene = { v: 2, inCombat: false, round: 0, combatants: [
    { key: 'a:deez', name: 'Deez', actor: 'Deez', type: 'mech', side: 'party', frame: 'Goblin', hp: hp(7, 9), heat: hp(0, 6), structure: hp(4, 4), stress: hp(4, 4), inTracker: false, statuses: [] },
    { key: 'a:xr', name: 'Xravo', actor: 'Xravo', type: 'mech', side: 'party', frame: 'Nelson', hp: hp(8, 8), heat: hp(0, 6), structure: hp(4, 4), stress: hp(4, 4), inTracker: false, statuses: [] },
    { key: 't:s2', name: 'Seeder T2', actor: 'Seeder T2', type: 'npc', side: 'hostile', hp: hp(14, 14), heat: hp(0, 10), structure: hp(1, 1), stress: hp(1, 1), inTracker: false, statuses: [], data: blk },
    { key: 't:bz', name: 'Berserker', actor: 'Berserker', type: 'npc', side: 'hostile', hp: hp(20, 20), heat: hp(0, 6), structure: hp(1, 1), stress: hp(1, 1), inTracker: false, statuses: [], data: blk }
  ] };
  const st2 = { round: 4, foundry: { on: false }, combat: OMS.combat.defaultCombat() };
  check(OMS.foundry.connect(st2, scene) === 4 && st2.combat.units.every((u) => u.fkey), 'connect: one linked card per mech and NPC on the scene');
  const [c1, c2, c3, c4] = st2.combat.units;
  check(c1.ref === 'goat' && c1.label === 'THE GOAT' && c1.frame === 'DEEZ // GOBLIN', 'connect: Deez becomes THE GOAT with its frame');
  check(c2.ref === '' && c2.label === 'XRAVO' && OMS.combat.maxes(c2).hp === 8, 'connect: an unknown party mech still gets a card');
  check(c3.ref === 'seeder2' && !c3.data, 'connect: Seeder T2 uses the roster stat block');
  check(c4.ref === '' && OMS.combat.enemyData(c4).cls === 'BERSERKER' && OMS.combat.enemyData(c4).faction === 'pirate', 'connect: an unknown NPC uses the stat block Foundry sent');
  for (const f of C.enemyFields) OMS.combat.value(c4, f);
  check(st2.round === 1, 'connect: no combat started means round 1');
} catch (e) { check(false, `js/foundry-feed.js failed: ${e.message}`); }

// ---------- Adventure idler (js/adventure-content.js, town in config) ----------
try {
  vm.runInContext(read('js/adventure-content.js'), ctx, { filename: 'js/adventure-content.js' });
  const AD = OMS.ADVENTURE || {};
  const AC = CFG.adventure || {};
  const TN = CFG.adventureTown || {};
  check(screenIds.includes('adventure'), 'screen "adventure" listed in content');
  const statIds = (AD.stats || []).map((x) => x.id);
  const clsIds = (AD.classes || []).map((x) => x.id);
  check(clsIds.length === 3 && ['wizard', 'barbarian', 'thief'].every((c) => clsIds.includes(c)), 'adventure: wizard, barbarian, thief');
  for (const c of AD.classes || []) {
    check(statIds.includes(c.main) && statIds.every((k) => typeof c.start[k] === 'number'), `adventure class ${c.id}: main stat and start stats`);
    check((c.flavor || []).length >= 5, `adventure class ${c.id}: flavor lines`);
  }
  check((AD.quests || []).length >= 40, `adventure: 40+ quests (${(AD.quests || []).length})`);
  check(new Set((AD.quests || []).map((q) => q.t)).size === (AD.quests || []).length, 'adventure: quest titles are unique');
  for (const q of AD.quests || []) {
    const ok = q.ok === 'win' || q.ok === 'fail' || clsIds.includes(q.ok) || (typeof q.ok === 'number' && q.ok > 0 && q.ok < 1);
    check(ok, `adventure quest "${q.t}": ok is win, fail, a class, or a chance`);
    check(AD.places[q.at] && TN.places[q.at] && AD.places[q.at].giver, `adventure quest "${q.t}": place ${q.at} exists with a giver`);
    check([1, 2, 3].includes(q.tier) && Array.isArray(q.tr) && q.tr.length >= 1, `adventure quest "${q.t}": tier and attempt lines`);
    if (q.ok !== 'fail') check(typeof q.win === 'string', `adventure quest "${q.t}": win line`);
    if (q.ok !== 'win') check(typeof q.lose === 'string', `adventure quest "${q.t}": lose line`);
  }
  for (let tier = 1; tier <= 3; tier++) check((AD.quests || []).some((q) => q.tier === tier && q.ok === 'win') && (AD.quests || []).some((q) => q.tier === tier && q.ok !== 'win'), `adventure: tier ${tier} has sure wins and others`);
  const VIS = ['bird', 'frog', 'cat', 'butterfly', 'squirrel', 'snail', 'sheep', 'minirock', 'kid', 'coin', 'heart', 'rain'];
  for (const ev of [].concat(AD.events || [], AD.rare || [])) if (ev.vis) check(VIS.includes(ev.vis), `adventure event vis ${ev.vis} is drawn: ${ev.t.slice(0, 40)}`);
  const GEAR = ['eyes', 'flower', 'cape', 'monocle', 'pebble', 'shield', 'sword', 'lantern', 'crown'];
  (AD.shop || []).forEach((it, i) => {
    check(GEAR.includes(it.id) && it.price > 0 && typeof it.line === 'string', `adventure shop item ${it.id} is drawn and priced`);
    if (i) check(it.price > AD.shop[i - 1].price, `adventure shop: ${it.id} costs more than the one before`);
  });
  // Inventory and companions: every item and critter has an icon painter in js/adventure-display.js.
  const advSrc = read('js/adventure-display.js');
  const iconKeys = new Set([...advSrc.matchAll(/^ {4}(\w+): function \(\)/gm)].map((m) => m[1]));
  const petIconKeys = new Set([...(advSrc.match(/var PET_ICON = \{([^}]*)\}/) || ['', ''])[1].matchAll(/(\w+): \[/g)].map((m) => m[1]));
  const lootIds = (AD.loot || []).map((x) => x.id);
  check(lootIds.length >= 10 && new Set(lootIds).size === lootIds.length, 'adventure: 10+ loot items with unique ids');
  check((AD.loot || []).some((x) => x.rare), 'adventure: a rare loot item exists');
  for (const it of [].concat(AD.shop || [], AD.loot || [])) if (it.id !== 'pebble') check(iconKeys.has(it.id), `adventure item ${it.id} has an icon`);
  for (const x of AD.loot || []) check(typeof x.name === 'string' && x.at.every((k) => !!AD.places[k]), `adventure loot ${x.id}: name and known places`);
  for (const x of AD.pets || []) check(iconKeys.has(x.id) || petIconKeys.has(x.id), `adventure companion ${x.id} has an icon`);
  for (const ev of [].concat(AD.events || [], AD.rare || [])) if (ev.vis && !['coin', 'heart', 'rain'].includes(ev.vis)) check((AD.pets || []).some((x) => x.id === ev.vis), `adventure critter ${ev.vis} is a companion`);
  check(AC.invSlots >= 10 && AC.leftWidth + AC.rightWidth < CFG.stage.width - 800, 'adventure: inventory slots and side panels leave room for the town');
  const G = AD.game || {};
  check(Array.isArray(G.menu) && G.menu.length && (G.ancestries || []).some((x) => x.id === 'rock') && clsIds.every((k) => G.classDesc && G.classDesc[k]), 'adventure: title screen and character creation words');
  check(['title', 'ancestry', 'cls', 'name', 'abilities', 'begin'].every((k) => AC.intro && AC.intro[k] > 0), 'adventure: every intro step has a length');
  for (const T of AD.titles || []) check(['acc', 'done', 'fail', 'level', 'items', 'events', 'moss'].includes(T.kind) && T.n > 0 && T.title, `adventure title ${T.title} has a known counter`);
  const fxKeys = statIds.concat(['gold', 'xp', 'mossZero']);
  for (const ev of [].concat(AD.events || [], AD.rare || [])) for (const k of Object.keys(ev.fx || {})) check(fxKeys.includes(k), `adventure event fx ${k} is known: ${ev.t.slice(0, 40)}`);
  // Every string follows the prose rules.
  const strings = [];
  (function walk(v) { if (typeof v === 'string') strings.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); })(AD);
  for (const t of strings) check(!/[^.]\. [^ ]/.test(t.replace(/R\.O\.C\.K\./g, 'ROCK')), `adventure: two spaces after a period: ${t.slice(0, 50)}`);
  check(!/—/.test(read('js/adventure-content.js')), 'no em dashes in js/adventure-content.js');
  // Town map: every place spot is reachable from the quest board.
  const GW = TN.ground[0].length, GH = TN.ground.length;
  check(TN.ground.every((r) => r.length === GW), 'adventure town rows are the same width');
  const blockedT = new Set();
  TN.ground.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '~') blockedT.add(x + ',' + y); }));
  for (const b of TN.buildings) for (let y = b.y; y < b.y + b.d; y++) for (let x = b.x; x < b.x + b.w; x++) blockedT.add(x + ',' + y);
  for (const p of [].concat(TN.trees, TN.headstones, TN.lamps)) blockedT.add(p[0] + ',' + p[1]);
  for (const k of Object.keys(TN.places)) { const p = TN.places[k]; if (p.prop) blockedT.add(p.prop.join(',')); if (p.giver) blockedT.add(p.giver.join(',')); }
  const seen = new Set([TN.places.board.spot.join(',')]), todo = [TN.places.board.spot];
  while (todo.length) {
    const [x, y] = todo.shift();
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const key = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || seen.has(key) || blockedT.has(key)) continue;
      seen.add(key); todo.push([nx, ny]);
    }
  }
  for (const k of Object.keys(TN.places)) {
    check(!blockedT.has(TN.places[k].spot.join(',')) && seen.has(TN.places[k].spot.join(',')), `adventure: ${k} spot is open and reachable from the board`);
    check(!!AD.places[k], `adventure: place ${k} has words`);
  }
  for (const b of TN.buildings) if (b.place) check(!!TN.places[b.place], `adventure building ${b.kind} place ${b.place} exists`);
  check(AC.winShare > 0 && AC.winShare < 0.5, 'adventure: sure wins are the minority');
  check(AC.questsPerVisit[0] >= 1 && AC.questsPerVisit[1] >= AC.questsPerVisit[0], 'adventure: quests per visit is sane');
  // Run the simulation headless for 40 minutes: it must not grow and must keep taking quests.
  const sctx = { performance: { now: () => 0 }, location: { search: '' }, Image: function () {},
    document: { getElementById: () => null, createElement: () => ({ getContext: () => ({}) }), documentElement: { style: { setProperty() {} } } } };
  sctx.window = sctx; sctx.globalThis = sctx;
  vm.createContext(sctx);
  for (const f of ['js/config.js', 'js/adventure-content.js', 'js/adventure-display.js']) vm.runInContext(read(f), sctx, { filename: f });
  const run = sctx.OMS.adventureSim(12345, 40 * 60);
  check(run.acc > 60 && run.done + run.fail >= run.acc - AC.questsPerVisit[1] - 1, `adventure sim: quests keep flowing in 40 min (${run.acc} taken)`);
  check(run.done / Math.max(1, run.done + run.fail) < 0.4, `adventure sim: most quests fail (${run.done} of ${run.done + run.fail} done)`);
  check(run.level >= 5, `adventure sim: number go up (level ${run.level})`);
  check(run.items >= 2 && run.title, `adventure sim: he shops and earns titles (${run.items} items, ${run.title})`);
  check(run.log <= AC.logLines && run.bubbles <= AC.maxBubbles, 'adventure sim: log and bubbles stay capped');
  check(run.inv >= 5 && run.inv <= AC.invSlots && run.pets >= 1, `adventure sim: loot and companions arrive (${run.inv} kinds of loot, ${run.pets} companions)`);
} catch (e) { check(false, `adventure checks failed: ${e.message}`); }

// ---------- Galaxy Map (store TV page) ----------
try {
  const g = {}; g.globalThis = g; vm.createContext(g);
  for (const f of ['js/config.js', 'js/galaxy-data.js', 'js/galaxy-tables.js']) vm.runInContext(read(f), g, { filename: f });
  const GD = g.OMS.GALAXY, GT = g.OMS.GALAXY_TABLES, GC = g.OMS.CONFIG.galaxy;
  check(GC && GC.focusWidth > 0 && GC.titleSeconds > 0, 'galaxy numbers live in config');
  const names = new Set(['dawnline', 'Cradle'].concat(GD.worlds.map((w) => w.name), GD.canon.map((w) => w.name)));
  for (const m of GD.missions) {
    check(names.has(m.at), `galaxy mission ${m.id} sits at a known place (${m.at})`);
    check(GT.tables.some((t) => t.id === m.id), `galaxy mission ${m.id} has words in js/galaxy-tables.js`);
  }
  check(GD.missions.filter((m) => m.start).length === 1, 'galaxy has exactly one shared start');
  for (const l of GD.lanes) check(names.has(l[0]) && names.has(l[1]), `galaxy lane ${l[0]} to ${l[1]} joins known places`);
  for (const f of ['js/galaxy-data.js', 'js/galaxy-tables.js', 'js/galaxy.js', 'worlds/worlds.md']) check(!/\u2014/.test(read(f)), `no em dashes in ${f}`);
} catch (e) { check(false, `galaxy checks failed: ${e.message}`); }

// ---------- BOOTY OR BUST! (game show page) ----------
try {
  const g = {}; g.globalThis = g; vm.createContext(g);
  for (const f of ['js/config.js', 'js/booty-content.js']) vm.runInContext(read(f), g, { filename: f });
  const BC = g.OMS.CONFIG.booty, BW = g.OMS.BOOTY;
  check(BC && BC.plates > 0 && BC.runs.length === 3 && BC.replays.length > 0, 'booty numbers live in config');
  check(BW.names.length >= BC.runs.length, 'booty has a name for every contestant');
  check(BC.runs.every((r) => !r.stopAt || r.stopAt <= BC.plates), 'booty runs stop on a plate that exists');
  check(BW.telop.takes.length === BC.replays.length, 'booty has one telop per replay take');
  for (const f of ['js/booty-content.js', 'js/booty.js', 'js/booty-puppet.js', 'js/booty-actors.js', 'js/booty-voice.js', 'tools/slice-actors.py', 'tools/booty-audio.py', 'docs/BOOTY-ACTORS.md'].concat(fs.readdirSync(path.join(ROOT, 'tools/actors')).map((n) => 'tools/actors/' + n))) {
    check(!/—/.test(read(f)), `no em dashes in ${f}`);
    check(!/takeshi|castle/i.test(read(f)), `${f} names no other show`);
  }
  // the sky (v0.19.1)
  const SK = BC.sky, ST = g.OMS.CONFIG.stage;
  check(SK && SK.bands.length > 0 && SK.bands.every((b, i) => i === 0 || (b.depth > SK.bands[i - 1].depth && b.y > SK.bands[i - 1].y)), 'booty cloud banks are listed far to near');
  check(SK.bands.some((b) => b.depth >= 1), 'booty has a cloud bank in front of the course for a goon to fall into');
  check(SK.buoys.every((q) => Number.isInteger(q[1]) && q[1] >= 0 && q[1] < SK.bands.length), 'booty buoys stand in a cloud bank that exists');
  check(SK.fade >= 2.3 && SK.crown > 0 && SK.crown < SK.fade, 'booty cloud puffs and their sunlit caps fit above the fade line');
  check(BC.replays.every((r) => r.to > r.from && r.speed > 0 && r.zoom >= 1 && r.follow >= 0 && r.follow <= 1), 'booty replay takes are valid');
  {
    // The far sky is painted with spare room past the screen edges.  It must cover the screen at the steepest camera tilt.
    const tilt = Math.max(0.06, ...BC.replays.map((r) => Math.abs(r.tilt) * Math.PI / 180));
    const farX = Math.ceil((ST.width / 2 + SK.overscan) * SK.depth), farY = Math.ceil(ST.height / 2 * SK.depth), pad = Math.ceil(Math.hypot(farX, farY)) + 2;
    const needX = (ST.width / 2 + pad) * Math.cos(tilt) + (ST.height / 2 + pad) * Math.sin(tilt) - ST.width / 2;
    const needY = (ST.width / 2 + pad) * Math.sin(tilt) + (ST.height / 2 + pad) * Math.cos(tilt) - ST.height / 2;
    check(SK.spare[0] >= needX && SK.spare[1] >= needY, `booty far sky has room for the steepest replay tilt (needs ${Math.ceil(needX)} by ${Math.ceil(needY)} px of spare sky)`);
  }
  check(!/window\.SKIP/.test(read('js/booty.js')), 'booty.js carries no profiling hook');
  // cutout puppets (v0.20.0)
  vm.runInContext(read('js/booty-actors.js'), g, { filename: 'js/booty-actors.js' });
  const ACT = g.OMS.BOOTY_ACTORS, PU = BC.puppet;
  check(ACT && Object.keys(ACT).length > 0, 'booty has at least one cutout actor');
  check(PU && PU.levels >= 1 && PU.edge > 0 && PU.edge < 0.5 && PU.headFaces.length > 0, 'booty puppet numbers live in config');
  for (const f of Object.values(PU.faces).concat(Object.values(PU.results))) check(PU.headFaces.includes(f), `the ${f} face the show uses is on the list every head sheet needs`);
  const hostActors = Object.values(BC.hosts).map((h) => h.actor);
  for (const [id, A] of Object.entries(ACT)) {
    check(fs.existsSync(path.join(ROOT, A.image)), `actor ${id}: ${A.image} exists`);
    check(fs.existsSync(path.join(ROOT, 'tools/actors', id + '.json')), `actor ${id}: its actor file is in tools/actors`);
    const names = Object.keys(A.parts);
    check(A.order.length === names.length && names.every((n) => A.order.includes(n)), `actor ${id}: every part is drawn exactly once`);
    check(names.every((n) => !A.parts[n].parent || A.parts[A.parts[n].parent]), `actor ${id}: every part hangs from a part that exists`);
    check(names.filter((n) => !A.parts[n].parent).length === 1, `actor ${id}: has exactly one root part`);
    check(names.every((n) => A.parts[n].looks[A.parts[n].look]), `actor ${id}: every part has its resting look`);
    check(names.every((n) => Object.values(A.parts[n].looks).every((l) => l.rect[0] >= 0 && l.rect[1] >= 0 && l.rect[0] + l.rect[2] <= A.size[0] && l.rect[1] + l.rect[3] <= A.size[1])), `actor ${id}: every piece sits inside the packed image`);
    check(A.parts.head && A.faces.every((f) => A.parts.head.looks[f]), `actor ${id}: has a head for every face it names`);
    if (!hostActors.includes(id)) for (const f of PU.headFaces) check(A.faces.includes(f), `actor ${id}: has the ${f} face`);   // a host has faces of its own
    check(A.tall > 0 && A.height > 0 && A.stand > 0 && A.middle > 0 && A.middle < 1, `actor ${id}: has its sizes`);
    check(/^[A-Z][A-Z0-9 '-]+$/.test(A.name), `actor ${id}: has a show name`);
  }
  // the entrances (v0.21.0): one swagger per contestant
  const SWG = Object.entries(BC.swagger).filter(([, w]) => typeof w === 'object');
  check(BC.swagger.readySeconds > 0 && SWG.length > 0, 'booty swagger numbers live in config');
  for (const [k, w] of SWG) {
    check(w.seconds >= w.moveSeconds && w.moveSeconds > 0 && w.from > 0 && w.steps >= 0, `booty swagger ${k} has time to come on`);
    check(w.seconds === w.moveSeconds || w.seconds - w.moveSeconds > BC.swagger.readySeconds, `booty swagger ${k} has time to get ready at the mark`);
    check(typeof BW.swaggers[k] === 'string', `booty swagger ${k} has a label`);
    check(new RegExp('ENTER\\.' + k + ' = ').test(read('js/booty-puppet.js')), `booty swagger ${k} has its moves in js/booty-puppet.js`);
  }
  check(BC.swagger.boss.stopSeconds > BC.swagger.boss.twirlSeconds + BC.swagger.readySeconds, 'the boss strut has time for its twirl and its flex');
  for (const [a, k] of Object.entries(BC.casting)) check(ACT[a] && typeof BC.swagger[k] === 'object', `booty casting: ${a} is an actor and ${k} is a swagger`);
  check(new Set(Object.values(BC.casting)).size === Object.keys(BC.casting).length, 'every contestant has an entrance of their own');
  for (const id of Object.keys(ACT)) check(hostActors.includes(id) || BC.casting[id], `actor ${id} has an entrance`);
  for (const r of BC.runs) {
    check(!r.actor || ACT[r.actor], `booty run actor ${r.actor} is a cutout actor`);
    const k = r.swagger || BC.casting[r.actor];
    check(!k || (BC.swagger[k] && r.t0 - r.from >= BC.swagger[k].seconds), `booty run of ${r.actor}: the ${k} entrance fits before the first hop`);
  }
  const RH = BC.rehearsal, longest = Math.max(...SWG.map(([, w]) => w.seconds));
  check(RH.runs.length === 3 && RH.runs.every((r, i) => r.fate === BC.runs[i].fate), 'booty rehearsal has the same three fates as the show');
  for (const sh of RH.shots) {
    const r = RH.runs[sh.run], t0 = r && (sh.run === 0 ? r.from + 0.4 + longest : r.t0);   // run one waits for the actor's own entrance
    check(r && sh.zoom >= 1 && BW.rehearsal.moves[sh.move], `booty rehearsal shot ${sh.move} has a run, a camera, and a label`);
    if (sh.move !== 'enter') check(sh.to > sh.from && sh.from >= 0 && t0 + sh.to <= r.to, `booty rehearsal shot ${sh.move} fits inside its run`);
  }
  check(RH.inset.length === 4 && RH.strip.length === 4 && RH.inset[0] + RH.inset[2] <= ST.width && RH.inset[1] + RH.inset[3] <= ST.height, 'booty rehearsal corner picture fits the screen');
  check(/booty-actors\.js[^]*booty-voice\.js[^]*booty-puppet\.js[^]*booty\.js/.test(read('booty.html')), 'booty.html loads the actors, the voice measurements, the puppets, then the show');
  // the hosts and their lines (v0.21.0)
  vm.runInContext(read('js/booty-voice.js'), g, { filename: 'js/booty-voice.js' });
  const VO = g.OMS.BOOTY_VOICE, HOSTS = BC.hosts, MOMENTS = ['intro', 'booth', 'event', 'live1', 'tip', 'fall', 'win', 'live3', 'drift', 'end'], HANDS = ['', 'point', 'shrug', 'pump', 'wave'];
  check(VO && VO.rate > 0 && Object.keys(VO.clips).length > 0, 'booty voice measurements are in js/booty-voice.js');
  const faceOf = (host, f) => !!(ACT[HOSTS[host].actor] && ACT[HOSTS[host].actor].parts.head.looks[f]);
  for (const [id, h] of Object.entries(HOSTS)) {
    check(ACT[h.actor], `host ${id}: ${h.actor} is a cutout actor`);
    check(/^#[0-9a-f]{6}$/.test(h.color) && h.talk.length === 2 && h.talk.every((f) => faceOf(id, f)), `host ${id}: has a colour and two talking faces that are on the head sheet`);
    check(BW.booth.hosts[id] && BW.booth.hosts[id].name && BW.booth.hosts[id].job, `host ${id}: has a name plate`);
    check(BC.booth.x[id] > 0, `host ${id}: has a seat in the booth`);
    check(BC.booth.flip.every((h) => HOSTS[h]), 'every mirrored seat in the booth belongs to a host');
    check(ACT[h.actor] && ACT[h.actor].parts.mic && ACT[h.actor].parts.handL.looks.point, `host ${id}: has a microphone and a pointing hand`);
  }
  check(BC.script.length === Object.keys(BW.lines).length, 'every line in the words file is in the script');
  BC.script.forEach((sc, i) => {
    const L = BW.lines[sc.line], clip = VO.clips[sc.line];
    check(/^[a-z0-9-]+$/.test(sc.line) && fs.existsSync(path.join(ROOT, 'assets/audio/booty', sc.line + '.mp3')), `booty line ${sc.line}: its clip is in assets/audio/booty`);
    check(MOMENTS.includes(sc.on) && sc.at >= 0, `booty line ${sc.line}: hangs on a moment the show has`);
    check(L && HOSTS[L.who], `booty line ${sc.line}: has its words and a host`);
    check(clip && clip.seconds > 0 && Math.abs(clip.mouth.length - clip.seconds * VO.rate) <= 2 && /^[0-3]+$/.test(clip.mouth), `booty line ${sc.line}: is measured`);
    if (!L || !clip) return;
    check(L.say.length === sc.cues.length, `booty line ${sc.line}: one subtitle per cue`);
    check(sc.cues[0] === 0 && sc.cues.every((c, k) => c < clip.seconds && (k === 0 || c > sc.cues[k - 1])), `booty line ${sc.line}: its cues are in order and inside the clip`);
    check(!L.faces || (L.faces.length === 2 && L.faces.every((f) => faceOf(L.who, f))), `booty line ${sc.line}: its talking faces are on the host's head sheet`);
    check(Object.entries(L.react || {}).every(([h, f]) => HOSTS[h] && h !== L.who && faceOf(h, f)), `booty line ${sc.line}: the other hosts react with faces they have`);
    check(!L.hand || (L.hand.length === L.say.length && L.hand.every((h) => HANDS.includes(h))), `booty line ${sc.line}: one hand gesture per subtitle`);
    const next = BC.script[i + 1];
    if (next && next.on === sc.on) check(next.at >= sc.at + clip.seconds, `booty line ${sc.line}: is over before ${next.line} starts`);
  });
  check(BC.mouthOpen >= 1 && BC.mouthOpen <= 3, 'the level that opens a host\'s mouth is on the 0 to 3 scale');
  // the cast card (v0.21.0)
  const CC = BC.castCard;
  check(CC.moves.length === CC.gestures.length && CC.moves.every((m) => BW.cast.moves[m]) && CC.gestures.every((h) => HANDS.includes(h)), 'booty cast card: every move has a label and a host gesture');
  check(!/\b(audio|winAt|goneAt|crewCam|captions)\b/.test(Object.keys(BC).concat(Object.keys(BW)).join(' ')), 'the old announcer cues and captions are gone');
} catch (e) { check(false, `booty checks failed: ${e.message}`); }

// ---------- Pages: version stamp and local links ----------
const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
check(pages.includes('display.html') && pages.includes('control.html'), 'display.html and control.html exist');
for (const page of pages) {
  const html = read(page);
  const meta = html.match(/<meta name="omniscreen-version" content="([^"]*)"/);
  check(meta && meta[1] === OMS.VERSION, `${page} stamped v${OMS.VERSION} (run node tools/stamp.js)`);
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)(?:\?v=([^"]*))?"/g)];
  for (const [, ref, v] of refs) {
    check(fs.existsSync(path.join(ROOT, ref)), `${page} links to ${ref}, which exists`);
    if (/^(js|css)\//.test(ref)) check(v === OMS.VERSION, `${page}: ${ref} has ?v=${OMS.VERSION}`);
  }
}

// ---------- Prose rules on player-facing text ----------
const prose = read('js/content.js');
check(!/—/.test(prose), 'no em dashes in js/content.js');

// ---------- Report ----------
if (failures) {
  console.error(`smoke-test: ${failures} failed, ${passes} passed`);
  process.exit(1);
}
console.log(`smoke-test: all ${passes} checks passed (v${OMS.VERSION})`);
