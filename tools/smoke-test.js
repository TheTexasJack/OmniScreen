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
