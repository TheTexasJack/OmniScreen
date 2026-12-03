/* OMNISCREEN Adventure idler on the TV.  R.O.C.K. wanders Mossbottom, takes every quest, and finishes
   only the ones a rock can do.  Words: js/adventure-content.js.  Numbers and the town map: js/config.js.

   The run is a fixed-step simulation from a seed and a start time set by the control page, so the TV and the
   control-page preview show the same hero.  Everything that grows is capped (log, bubbles, particles),
   so it can run all night.  Only runs while its screen is showing. */
(function () {
  'use strict';
  var OMS = window.OMS, CFG = OMS.CONFIG.adventure, TOWN = OMS.CONFIG.adventureTown, A = OMS.ADVENTURE;
  var $ = function (id) { return document.getElementById(id); };
  var PREVIEW = /[?&]preview=1/.test(location.search);
  var W = TOWN.ground[0].length, H = TOWN.ground.length;
  var TW = CFG.tileW, TH = CFG.tileH;
  var STAGE = OMS.CONFIG.stage;
  var VIEW_W = STAGE.width - CFG.leftWidth - CFG.rightWidth, VIEW_H = STAGE.height - CFG.topHeight - CFG.captionHeight;
  var Z = CFG.zoom, VW = VIEW_W / Z, VH = VIEW_H / Z;      // the view in world pixels
  var OX = H * TW / 2, OY = 260;                        // world origin of tile (0,0)'s top corner
  var WORLD_W = (W + H) * TW / 2, WORLD_H = OY + (W + H) * TH / 2 + 40;
  var FONT = 'Georgia,"DejaVu Serif","Liberation Serif",serif';
  var INTRO = CFG.intro, INTRO_END = INTRO.title + INTRO.ancestry + INTRO.cls + INTRO.name + INTRO.abilities + INTRO.begin;
  var PET_IDS = A.pets.map(function (x) { return x.id; });

  // ---------- Small helpers ----------
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function makeRng(seed) {   // mulberry32
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function iso(x, y, z) { return [(x - y) * TW / 2 + OX, (x + y) * TH / 2 + OY - (z || 0)]; }
  function fill(s, vars) { return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var c = function (v) { return Math.max(0, Math.min(255, Math.round(v * f))); };
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  // ---------- The town grid ----------
  var blocked = new Uint8Array(W * H);
  function block(x, y) { if (x >= 0 && y >= 0 && x < W && y < H) blocked[y * W + x] = 1; }
  TOWN.ground.forEach(function (row, y) { for (var x = 0; x < W; x++) if (row.charAt(x) === '~') block(x, y); });
  TOWN.buildings.forEach(function (b) { for (var y = b.y; y < b.y + b.d; y++) for (var x = b.x; x < b.x + b.w; x++) block(x, y); });
  [].concat(TOWN.trees, TOWN.headstones, TOWN.lamps).forEach(function (p) { block(p[0], p[1]); });
  Object.keys(TOWN.places).forEach(function (k) { var p = TOWN.places[k]; if (p.prop) block(p.prop[0], p.prop[1]); if (p.giver) block(p.giver[0], p.giver[1]); });

  var prevBuf = new Int16Array(W * H), queueBuf = new Int16Array(W * H);
  function findPath(fx, fy, tx, ty) {   // breadth-first, 4 directions; returns [[x,y],...] ending at the target
    var start = fy * W + fx, goal = ty * W + tx, head = 0, tail = 0, i;
    for (i = 0; i < prevBuf.length; i++) prevBuf[i] = -1;
    prevBuf[start] = start; queueBuf[tail++] = start;
    while (head < tail) {
      var c = queueBuf[head++];
      if (c === goal) break;
      var cx = c % W, cy = (c / W) | 0;
      var nb = [cx + 1, cy, cx - 1, cy, cx, cy + 1, cx, cy - 1];
      for (i = 0; i < 8; i += 2) {
        var nx = nb[i], ny = nb[i + 1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        var n = ny * W + nx;
        if (prevBuf[n] !== -1 || (blocked[n] && n !== goal)) continue;
        prevBuf[n] = c; queueBuf[tail++] = n;
      }
    }
    if (prevBuf[goal] === -1) return [];   // no way there: stay put
    var out = [], k = goal;
    while (k !== start) { out.push([k % W, (k / W) | 0]); k = prevBuf[k]; }
    return out.reverse();
  }
  var walkable = [];
  for (var wy = 0; wy < H; wy++) for (var wx = 0; wx < W; wx++) if (!blocked[wy * W + wx]) walkable.push([wx, wy]);

  // =====================================================================
  // Simulation
  // =====================================================================
  var S = null;           // the run
  var runKey = null;      // id of the run being shown

  function rand() { return S.rng(); }
  function rint(lo, hi) { return lo + Math.floor(rand() * (hi - lo + 1)); }
  function pick(list) { return list[Math.floor(rand() * list.length)]; }
  function shuffled(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function xpNeed(level) { return CFG.xpBase + CFG.xpPerLevel * level; }

  function newRun(seed) {
    S = { rng: makeRng(seed || 1), t: 0, catching: false };
    var cls = A.classes[Math.floor(rand() * A.classes.length)];
    var st = {};
    A.stats.forEach(function (s) { st[s.id] = cls.start[s.id] || 0; });
    var home = TOWN.places.tavern.spot;
    S.cls = cls;
    S.st = st;
    S.level = 1; S.xp = 0; S.gold = 0;
    S.acc = 0; S.done = 0; S.fail = 0;
    S.rock = { x: home[0] + 0.5, y: home[1] + 0.5, path: [], face: 1, moving: false };
    S.phase = 'idle'; S.timer = 2.5;
    S.queue = []; S.cur = null; S.goal = null;
    S.qwin = []; S.qother = []; S.ebag = []; S.rbag = []; S.fbag = [];
    S.log = [];
    S.bubbles = [];
    S.mood = {};
    S.notes = 5; S.noteT = 0;
    S.lastEvent = 0; S.mossAcc = 0;
    S.day = 1; S.night = false;
    S.capId = 0; S.cap = null;
    S.levelFlash = 0;
    S.vis = null;                     // the critter or effect drawn for the current event
    S.events = 0; S.items = []; S.shopNext = 0;
    S.titles = []; S.title = ''; S.titleT = 0;
    S.inv = {}; S.invOrder = []; S.invV = 0; S.latest = null;   // inventory: counts by item id, in the order found
    S.pets = {}; S.petV = 0;                                     // companions met: counts by pet id
    S.wander = [];
    for (var i = 0; i < TOWN.wanderers; i++) {
      var p = walkable[Math.floor(rand() * walkable.length)];
      S.wander.push({ x: p[0] + 0.5, y: p[1] + 0.5, path: [], wait: rand() * 6, look: i });
    }
    caption(A.hero, fill(A.lines.start, { cls: cls.name }), 'event');
  }

  function caption(head, text, tone) { S.cap = { head: head, text: text, tone: tone || 'event' }; S.capId++; }
  function log(text, tone) { S.log.unshift({ text: text, tone: tone }); if (S.log.length > CFG.logLines) S.log.length = CFG.logLines; }
  function bubble(at, text, tone, secs) {
    for (var i = S.bubbles.length - 1; i >= 0; i--) if (S.bubbles[i].at === at) S.bubbles.splice(i, 1);
    S.bubbles.push({ at: at, text: text, tone: tone || '', until: S.t + (secs || 4) });
    if (S.bubbles.length > CFG.maxBubbles) S.bubbles.shift();
  }
  function pop(text, color) { if (!S.catching) fx.pop(S.rock.x, S.rock.y, text, color); }

  function addXp(n) {
    if (n <= 0) return;
    S.xp += n;
    pop('+' + n + ' XP', '#7fe0ff');
    while (S.xp >= xpNeed(S.level)) {
      S.xp -= xpNeed(S.level);
      S.level++;
      var main = S.cls.main;
      A.stats.forEach(function (s) {
        if (s.id === 'moss') return;
        S.st[s.id] += s.id === main ? CFG.levelStats.main : s.id === 'rockness' ? CFG.levelStats.rockness : CFG.levelStats.other;
      });
      S.levelFlash = S.t;
      bubble('rock', fill(A.lines.levelBubble, { lvl: S.level }), 'level', 3.5);
      log(fill(A.lines.levelBubble, { lvl: S.level }), 'level');
      if (!S.catching) fx.burst(S.rock.x, S.rock.y, '#ffd84a');
    }
  }
  function addGold(n) {
    if (!n) return;
    S.gold = Math.max(0, S.gold + n);
    pop((n > 0 ? '+' : '') + n + ' GOLD', n > 0 ? '#ffd84a' : '#ff7a6a');
  }
  function applyFx(f) {
    if (!f) return;
    if (f.gold) addGold(f.gold);
    if (f.mossZero) S.st.moss = 0;
    A.stats.forEach(function (s) { if (f[s.id]) { S.st[s.id] += f[s.id]; pop('+' + f[s.id] + ' ' + s.label, '#b6ff8a'); } });
    if (f.xp) addXp(f.xp);
  }

  function walkTo(tx, ty, goal) {
    var r = S.rock;
    S.rock.path = findPath(Math.floor(r.x), Math.floor(r.y), tx, ty);
    S.goal = goal;
    S.phase = 'walk';
  }
  function placeOf(q) { return A.places[q.at]; }

  // Two bags: sure wins and everything else.  Sure wins come up only winShare of the time, so most quests fail.
  function drawQuest() {
    var maxTier = 0;
    CFG.tierUnlock.forEach(function (lv, i) { if (S.level >= lv) maxTier = i + 1; });
    var wantWin = S.acc === 0 || rand() < CFG.winShare;   // his first quest of a run is one he can do
    for (var tryBag = 0; tryBag < 2; tryBag++) {
      var key = (wantWin ? tryBag === 0 : tryBag === 1) ? 'qwin' : 'qother';
      for (var pass = 0; pass < 2; pass++) {
        var bag = S[key];
        for (var i = 0; i < bag.length; i++) {
          var q = A.quests[bag[i]];
          if (q.tier <= maxTier && S.queue.indexOf(bag[i]) === -1) return bag.splice(i, 1)[0];
        }
        S[key] = refill(key === 'qwin');
      }
    }
    return 0;
  }
  function refill(sure) {
    var out = [];
    shuffled(A.quests.length).forEach(function (i) { if ((A.quests[i].ok === 'win') === sure) out.push(i); });
    return out;
  }
  function drawFrom(bagKey, list) {
    if (!S[bagKey].length) S[bagKey] = shuffled(list.length);
    return list[S[bagKey].pop()];
  }

  function goBoard() {
    var b = TOWN.places.board.spot;
    caption(A.places.board.name, A.lines.toBoard, 'event');
    walkTo(b[0], b[1], { kind: 'board' });
  }

  function nextQuest() {
    S.cur = null;
    if (!S.queue.length) {
      var it = nextItem();
      if (it && S.gold >= it.price) {
        var sh = TOWN.places.smith.spot;
        caption(A.lines.shopHead, A.lines.toShop, 'event');
        walkTo(sh[0], sh[1], { kind: 'shop' });
        return;
      }
      if (S.night && rand() < CFG.nightRestChance) {
        var tv = TOWN.places.tavern.spot;
        walkTo(tv[0], tv[1], { kind: 'rest' });
        return;
      }
      goBoard();
      return;
    }
    // Nearest quest first, as the rock waddles.
    var best = 0, bestD = 1e9, r = S.rock;
    S.queue.forEach(function (qi, i) {
      var sp = TOWN.places[A.quests[qi].at].spot;
      var d = Math.abs(sp[0] - r.x) + Math.abs(sp[1] - r.y);
      if (d < bestD) { bestD = d; best = i; }
    });
    var qi = S.queue.splice(best, 1)[0];
    var q = A.quests[qi];
    S.cur = qi;
    caption(A.tierWords[q.tier - 1] + ' ' + A.fromWord + ' ' + placeOf(q).giver.toUpperCase(), q.t, 'quest');
    var sp = TOWN.places[q.at].spot;
    walkTo(sp[0], sp[1], { kind: 'quest' });
  }

  function arrive() {
    var g = S.goal || {};
    S.goal = null;
    if (g.kind === 'board') {
      S.phase = 'board';
      S.toAccept = rint(CFG.questsPerVisit[0], CFG.questsPerVisit[1]);
      S.timer = CFG.acceptSeconds;
      caption(A.places.board.name, A.lines.accept, 'event');
    } else if (g.kind === 'quest') {
      var q = A.quests[S.cur];
      S.phase = 'try'; S.stepI = 0; S.timer = CFG.trySeconds;
      caption(A.tierWords[q.tier - 1] + ': ' + q.t.toUpperCase(), q.tr[0], 'quest');
      bubble('rock', drawFrom('fbag', S.cls.flavor), 'class', CFG.trySeconds * q.tr.length);
    } else if (g.kind === 'shop') {
      S.phase = 'shop'; S.timer = CFG.shopSeconds;
      buy();
      S.mood.smith = { kind: 'happy', until: S.t + CFG.shopSeconds };
    } else if (g.kind === 'rest') {
      S.phase = 'rest'; S.timer = CFG.restSeconds;
      caption(A.places.tavern.name, A.lines.rest, 'event');
      bubble('rock', 'Z z z', 'class', CFG.restSeconds);
    } else {
      goBoard();
    }
  }

  function wins(q) {
    if (q.ok === 'win') return true;
    if (q.ok === 'fail') return false;
    if (typeof q.ok === 'number') return rand() < q.ok;
    return q.ok === S.cls.id;
  }

  function resolve() {
    var q = A.quests[S.cur], place = q.at, ok = wins(q);
    if (ok) {
      S.done++;
      var xr = CFG.xp.win[q.tier - 1], gr = CFG.gold.win[q.tier - 1];
      caption(A.lines.win, q.win, 'win');
      bubble(place, q.yay || pick(A.happy), 'happy', CFG.resultSeconds);
      S.mood[place] = { kind: 'happy', until: S.t + CFG.resultSeconds };
      log('\u2713 ' + q.t, 'win');
      dropLoot(q, true);
      if (!S.catching) fx.burst(S.rock.x, S.rock.y, '#8affa0');
      addGold(rint(gr[0], gr[1]));
      addXp(rint(xr[0], xr[1]));
    } else {
      S.fail++;
      caption(A.lines.fail, q.lose, 'fail');
      bubble(place, q.boo || pick(A.angry), 'angry', CFG.resultSeconds);
      S.mood[place] = { kind: 'angry', until: S.t + CFG.resultSeconds };
      log('\u2717 ' + q.t, 'fail');
      dropLoot(q, false);
      addXp(rint(CFG.xp.fail[0], CFG.xp.fail[1]));
    }
    S.phase = 'result'; S.timer = CFG.resultSeconds;
  }

  function maybeEvent(dt) {
    if (S.t - S.lastEvent < CFG.eventCooldownSec || rand() >= CFG.eventChancePerSec * dt) return;
    S.lastEvent = S.t;
    var ev = rand() < CFG.rareShare ? drawFrom('rbag', A.rare) : drawFrom('ebag', A.events);
    S.resumeCap = S.cap;
    S.events++;
    if (ev.vis) S.vis = { kind: ev.vis, until: S.t + (RIDERS[ev.vis] ? CFG.visRideSeconds : CFG.eventSeconds) };
    if (ev.vis && PET_IDS.indexOf(ev.vis) !== -1) addPet(ev.vis);
    caption('MEANWHILE', ev.t, 'event');
    applyFx(ev.fx);
    S.phase = 'event'; S.timer = CFG.eventSeconds;
  }

  var RIDERS = { bird: 1, frog: 1, cat: 1, butterfly: 1, minirock: 1, kid: 1 };

  function itemName(id) {
    var i;
    for (i = 0; i < A.shop.length; i++) if (A.shop[i].id === id) return A.shop[i].name;
    for (i = 0; i < A.loot.length; i++) if (A.loot[i].id === id) return A.loot[i].name;
    return id;
  }
  function addItem(id) {
    if (!S.inv[id]) { if (S.invOrder.length >= CFG.invSlots) return; S.invOrder.push(id); }
    S.inv[id] = (S.inv[id] || 0) + 1;
    S.latest = id;
    S.invV++;
  }
  function dropLoot(q, ok) {
    if (!ok && rand() >= CFG.lootFailChance) return;
    var it;
    if (q.tier === 3 && rand() < 0.35) it = A.loot.filter(function (x) { return x.rare; })[0];
    if (!it) {
      var pool = A.loot.filter(function (x) { return !x.rare && x.at.indexOf(q.at) !== -1; });
      if (!pool.length) pool = A.loot.filter(function (x) { return !x.rare; });
      it = pick(pool);
    }
    addItem(it.id);
    log(fill(A.lines.loot, { item: it.name }), 'acc');
    pop('+1 ' + it.name.toUpperCase(), '#e8c27a');
  }
  function addPet(id) {
    var first = !S.pets[id];
    S.pets[id] = (S.pets[id] || 0) + 1;
    S.petV++;
    if (first) {
      var name = id;
      A.pets.forEach(function (x) { if (x.id === id) name = x.name; });
      log(fill(A.lines.petNew, { pet: name }), 'level');
    }
  }

  // Titles: the newest one earned shows under his name.
  function titleCount(kind) {
    if (kind === 'items') return S.items.length;
    if (kind === 'moss') return S.st.moss;
    return S[kind] || 0;
  }
  function checkTitles() {
    A.titles.forEach(function (T, i) {
      if (S.titles[i] || titleCount(T.kind) < T.n) return;
      S.titles[i] = true;
      S.title = T.title;
      log(fill(A.lines.title, { title: T.title }), 'level');
      bubble('rock', T.title, 'level', 3.5);
      if (!S.catching) fx.burst(S.rock.x, S.rock.y, '#ff9de0');
    });
  }

  // The gold shop
  function nextItem() { return S.shopNext < A.shop.length ? A.shop[S.shopNext] : null; }
  function buy() {
    var it = nextItem();
    if (!it || S.gold < it.price) return;
    S.gold -= it.price;
    S.items.push(it.id);
    if (it.id === 'pebble') addPet('pebble'); else addItem(it.id);
    S.shopNext++;
    pop('-' + it.price + ' GOLD', '#ffd84a');
    caption(fill(A.lines.bought, { item: it.name.toUpperCase() }), it.line, 'win');
    log(fill(A.lines.bought, { item: it.name }), 'acc');
    if (!S.catching) fx.burst(S.rock.x, S.rock.y, '#ffd84a');
  }

  function moveAlong(m, speed, dt) {   // returns true when the path is done
    var left = speed * dt;
    while (left > 0 && m.path.length) {
      var n = m.path[0], tx = n[0] + 0.5, ty = n[1] + 0.5;
      var dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d <= left) { m.x = tx; m.y = ty; m.path.shift(); left -= d; }
      else { m.x += dx / d * left; m.y += dy / d * left; left = 0; }
      var sx = dx - dy;            // screen direction
      if (Math.abs(sx) > 0.001) m.face = sx > 0 ? 1 : -1;
    }
    return !m.path.length;
  }

  function step(dt) {
    S.t += dt;
    if (S.t < INTRO_END) return;        // title screen and character creation; the town waits
    // MOSS grows on its own.  Board notes come back over time.
    S.mossAcc += dt * CFG.mossPerMinute / 60;
    if (S.mossAcc >= 1) { S.mossAcc -= 1; S.st.moss++; }
    S.noteT += dt;
    if (S.noteT > 20) { S.noteT = 0; if (S.notes < 6) S.notes++; }
    // Day and night
    var dayLen = CFG.dayMinutes * 60, dt0 = S.t + dayLen * CFG.dayStart, ph = (dt0 % dayLen) / dayLen;
    var night = ph > 1 - CFG.nightShare;
    var day = Math.floor(dt0 / dayLen) + 1;
    if (day !== S.day) { S.day = day; log(fill(A.lines.dawn, { n: day }), 'day'); }
    if (night && !S.night) log(A.lines.dusk, 'day');
    S.night = night;
    // Bubbles expire
    for (var i = S.bubbles.length - 1; i >= 0; i--) if (S.bubbles[i].until <= S.t) S.bubbles.splice(i, 1);
    // Villagers stroll
    S.wander.forEach(function (v) {
      if (v.path.length) { moveAlong(v, CFG.walkTilesPerSec * 0.6, dt); return; }
      v.wait -= dt;
      if (v.wait <= 0) {
        var p = walkable[Math.floor(rand() * walkable.length)];
        v.path = findPath(Math.floor(v.x), Math.floor(v.y), p[0], p[1]);
        if (v.path.length > 14) v.path.length = 14;
        v.wait = 3 + rand() * 8;
      }
    });

    if (S.vis && S.vis.until <= S.t) S.vis = null;
    S.titleT += dt;
    if (S.titleT >= CFG.titleCheckSeconds) { S.titleT = 0; checkTitles(); }
    var r = S.rock;
    r.moving = false;
    switch (S.phase) {
      case 'idle':
        S.timer -= dt;
        if (S.timer <= 0) goBoard();
        break;
      case 'walk':
        r.moving = true;
        if (moveAlong(r, CFG.walkTilesPerSec, dt)) arrive();
        else maybeEvent(dt);
        break;
      case 'event':
        S.timer -= dt;
        if (S.timer <= 0) { S.phase = 'walk'; if (S.resumeCap) { S.cap = S.resumeCap; S.capId++; } }
        break;
      case 'board':
        S.timer -= dt;
        if (S.timer <= 0) {
          if (S.toAccept > 0) {
            var qi = drawQuest();
            S.queue.push(qi);
            S.acc++;
            S.toAccept--;
            if (S.notes > 0) S.notes--;
            log('\u2022 ' + A.quests[qi].t, 'acc');
            bubble('rock', A.lines.accepted, 'acc', CFG.acceptSeconds * 0.9);
            S.timer = CFG.acceptSeconds;
          } else nextQuest();
        }
        break;
      case 'try':
        S.timer -= dt;
        if (S.timer <= 0) {
          var q = A.quests[S.cur];
          S.stepI++;
          if (S.stepI < q.tr.length) { S.cap = { head: S.cap.head, text: q.tr[S.stepI], tone: 'quest' }; S.capId++; S.timer = CFG.trySeconds; }
          else resolve();
        }
        break;
      case 'result':
        S.timer -= dt;
        if (S.timer <= 0) nextQuest();
        break;
      case 'rest':
      case 'shop':
        S.timer -= dt;
        if (S.timer <= 0) goBoard();
        break;
    }
  }

  // =====================================================================
  // Cosmetic effects (not part of the simulation, so they never need to match the preview)
  // =====================================================================
  var parts = [];
  var fx = {
    pop: function (x, y, text, color) {
      var n = 0;
      for (var i = 0; i < parts.length; i++) if (parts[i].text && performance.now() - parts[i].born < 600) n++;
      parts.push({ x: x, y: y, text: text, color: color, born: performance.now() + n * 380, life: 2200 });
      if (parts.length > CFG.maxParticles) parts.shift();
    },
    burst: function (x, y, color) {
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2;
        parts.push({ x: x, y: y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 90 - 120, color: color, born: performance.now(), life: 900 });
      }
      while (parts.length > CFG.maxParticles) parts.shift();
    }
  };

  // =====================================================================
  // Drawing
  // =====================================================================
  var canvas = null, ctx = null, ground = null, cam = null;
  var rockImg = new Image();
  rockImg.src = 'assets/rock-token-green.png';

  var GROUND_COL = { '.': '#5f9e45', '#': '#c9a66b', 'o': '#b9b4a6', '~': '#3f86c8', '=': '#9a6a3c', 'f': '#7a5a32', 'g': '#4d7f3f', 'r': '#8d8578', 's': '#e2cf94' };

  function tilePath(c, x, y) {
    var a = iso(x, y), b = iso(x + 1, y), d = iso(x + 1, y + 1), e = iso(x, y + 1);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
  }

  function buildGround() {
    ground = document.createElement('canvas');
    ground.width = Math.ceil(WORLD_W * Z); ground.height = Math.ceil(WORLD_H * Z);
    var c = ground.getContext('2d');
    c.scale(Z, Z);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = TOWN.ground[y].charAt(x), base = GROUND_COL[ch] || GROUND_COL['.'];
      var v = 0.94 + hash(x, y) * 0.12;
      tilePath(c, x, y);
      c.fillStyle = shade(base, v);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.07)'; c.lineWidth = 1; c.stroke();
      var m = iso(x + 0.5, y + 0.5);
      if (ch === '.' || ch === 'g') {           // grass tufts and flowers
        for (var k = 0; k < 3; k++) {
          var hx = m[0] + (hash(x + k, y * 3) - 0.5) * TW * 0.6, hy = m[1] + (hash(x * 5, y + k) - 0.5) * TH * 0.5;
          c.strokeStyle = shade(base, 0.75); c.lineWidth = 2;
          c.beginPath(); c.moveTo(hx - 3, hy); c.lineTo(hx, hy - 7); c.lineTo(hx + 3, hy); c.stroke();
        }
        if (ch === '.' && hash(y, x) > 0.86) {
          c.fillStyle = ['#ffe36b', '#ff8fb1', '#ffffff', '#b28cff'][Math.floor(hash(x * 7, y * 11) * 4)];
          c.beginPath(); c.arc(m[0] + 10, m[1] - 2, 4, 0, Math.PI * 2); c.fill();
        }
      } else if (ch === 'f') {                  // crop rows
        c.strokeStyle = '#9ccf4a'; c.lineWidth = 5;
        for (var r = 0.2; r < 1; r += 0.3) { var p1 = iso(x + r, y + 0.1), p2 = iso(x + r, y + 0.9); c.beginPath(); c.moveTo(p1[0], p1[1] - 4); c.lineTo(p2[0], p2[1] - 4); c.stroke(); }
      } else if (ch === 'o') {                  // cobbles
        c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1;
        var q1 = iso(x + 0.5, y), q2 = iso(x + 0.5, y + 1), q3 = iso(x, y + 0.5), q4 = iso(x + 1, y + 0.5);
        c.beginPath(); c.moveTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.moveTo(q3[0], q3[1]); c.lineTo(q4[0], q4[1]); c.stroke();
      } else if (ch === '=') {                  // planks
        c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2;
        for (var pk = 0.25; pk < 1; pk += 0.25) { var b1 = iso(x + pk, y), b2 = iso(x + pk, y + 1); c.beginPath(); c.moveTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
      } else if (ch === 'r') {
        if (hash(x, y) > 0.5) { c.fillStyle = '#6f685d'; c.beginPath(); c.ellipse(m[0] - 12, m[1], 9, 5, 0, 0, Math.PI * 2); c.fill(); }
      }
    }
    // Map edge: a little earth under the diamond
    var e1 = iso(0, H), e2 = iso(W, H), e3 = iso(W, 0);
    c.fillStyle = '#5a4128';
    c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.lineTo(e2[0], e2[1] + 26); c.lineTo(e1[0], e1[1] + 26); c.closePath(); c.fill();
    c.fillStyle = '#463220';
    c.beginPath(); c.moveTo(e2[0], e2[1]); c.lineTo(e3[0], e3[1]); c.lineTo(e3[0], e3[1] + 26); c.lineTo(e2[0], e2[1] + 26); c.closePath(); c.fill();
  }

  function poly(pts, color, stroke) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    if (stroke !== false) { ctx.strokeStyle = 'rgba(30,20,10,0.55)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  // A quad on a building's visible face.  face 'x': the east (+x) wall, u runs along y.  face 'y': the south (+y) wall, u runs along x.
  function faceQuad(b, face, u0, u1, z0, z1) {
    var p = face === 'x'
      ? [iso(b.x + b.w, u0, z0), iso(b.x + b.w, u1, z0), iso(b.x + b.w, u1, z1), iso(b.x + b.w, u0, z1)]
      : [iso(u0, b.y + b.d, z0), iso(u1, b.y + b.d, z0), iso(u1, b.y + b.d, z1), iso(u0, b.y + b.d, z1)];
    return p;
  }

  var KIND = {
    tavern: { wall: '#c8a26b', roof: '#a33b2e', rh: 56 },
    smith: { wall: '#8f8a83', roof: '#4a4a55', rh: 40 },
    hall: { wall: '#e8dcbc', roof: '#2f5f8a', rh: 60 },
    bakery: { wall: '#f0d9a8', roof: '#d9773a', rh: 44 },
    tower: { wall: '#7d7aa0', roof: '#5b2d8c', rh: 130 },
    barn: { wall: '#b5432f', roof: '#6b2a20', rh: 56 },
    mill: { wall: '#d8c9a3', roof: '#7a5a3a', rh: 60 },
    guard: { wall: '#9a958c', roof: null, rh: 0 },
    house: { wall: '#d9c7a0', roof: '#7b4b2a', rh: 44 }
  };
  var HOUSE_ROOFS = ['#7b4b2a', '#3f6e4a', '#8a3d5c', '#4d5f8f'];

  function drawRoof(b, h, rh, color) {
    var o = 0.15, x0 = b.x - o, y0 = b.y - o, x1 = b.x + b.w + o, y1 = b.y + b.d + o;
    var N = iso(x0, y0, h), E = iso(x1, y0, h), Sx = iso(x1, y1, h), Wx = iso(x0, y1, h), r1, r2;
    if (b.w >= b.d) {
      var yc = (y0 + y1) / 2, half = (y1 - y0) / 2;
      r1 = iso(x0 + half, yc, h + rh); r2 = iso(x1 - half, yc, h + rh);
      poly([N, E, r2, r1], shade(color, 1.15));
      poly([N, Wx, r1], shade(color, 1.05));
      poly([E, Sx, r2], shade(color, 0.72));
      poly([Wx, Sx, r2, r1], shade(color, 0.92));
    } else {
      var xc = (x0 + x1) / 2, hf = (x1 - x0) / 2;
      r1 = iso(xc, y0 + hf, h + rh); r2 = iso(xc, y1 - hf, h + rh);
      poly([N, Wx, r2, r1], shade(color, 1.1));
      poly([N, E, r1], shade(color, 1.15));
      poly([Wx, Sx, r2], shade(color, 0.92));
      poly([E, Sx, r2, r1], shade(color, 0.72));
    }
  }

  function drawWindow(b, face, u, z, night) {
    var q = faceQuad(b, face, u, u + 0.32, z, z + 20);
    poly(q, night ? '#ffd76a' : '#3b4f63');
    if (night) glows.push([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, 46]);
  }

  var glows = [];
  function drawBuilding(b, t, night) {
    if (b.kind === 'cave') { drawCave(b); return; }
    var k = KIND[b.kind], h = b.h;
    var wall = k.wall;
    var Wc = iso(b.x, b.y + b.d), Sc = iso(b.x + b.w, b.y + b.d), Ec = iso(b.x + b.w, b.y);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    var s1 = iso(b.x + b.w + 0.35, b.y + 0.2), s2 = iso(b.x + b.w + 0.35, b.y + b.d + 0.35), s3 = iso(b.x + 0.2, b.y + b.d + 0.35);
    ctx.beginPath(); ctx.moveTo(Ec[0], Ec[1]); ctx.lineTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.lineTo(s3[0], s3[1]); ctx.lineTo(Wc[0], Wc[1]); ctx.closePath(); ctx.fill();
    // walls
    poly([Wc, Sc, iso(b.x + b.w, b.y + b.d, h), iso(b.x, b.y + b.d, h)], shade(wall, 0.95));
    poly([Sc, Ec, iso(b.x + b.w, b.y, h), iso(b.x + b.w, b.y + b.d, h)], shade(wall, 0.74));
    if (b.kind === 'smith' || b.kind === 'guard' || b.kind === 'tower') {   // stone courses
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
      for (var zz = 16; zz < h; zz += 16) {
        var a1 = iso(b.x, b.y + b.d, zz), a2 = iso(b.x + b.w, b.y + b.d, zz), a3 = iso(b.x + b.w, b.y, zz);
        ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(a3[0], a3[1]); ctx.stroke();
      }
    }
    // door
    if (b.door) {
      var u0 = (b.door === 'x' ? b.y : b.x) + b.at + 0.3;
      poly(faceQuad(b, b.door, u0, u0 + 0.4, 0, b.kind === 'barn' ? 44 : 32), '#5a3a1e');
    }
    // windows
    var faces = ['x', 'y'];
    for (var fi = 0; fi < 2; fi++) {
      var f = faces[fi], len = f === 'x' ? b.d : b.w, base = f === 'x' ? b.y : b.x;
      for (var wi = 0; wi < len; wi++) {
        if (f === b.door && wi === b.at) continue;
        if (b.kind === 'tower') { for (var tz = 50; tz < h - 20; tz += 56) drawWindow(b, f, base + wi + 0.34, tz, night); }
        else drawWindow(b, f, base + wi + 0.34, Math.min(h - 28, 30), night);
      }
    }
    // roof and extras
    if (b.kind === 'guard') {
      var top = h;
      poly([iso(b.x, b.y, top), iso(b.x + b.w, b.y, top), iso(b.x + b.w, b.y + b.d, top), iso(b.x, b.y + b.d, top)], shade(wall, 1.1));
      for (var cx = 0; cx < b.w; cx += 0.5) poly(faceQuad(b, 'y', b.x + cx, b.x + cx + 0.25, top, top + 14), shade(wall, 0.95));
      for (var cy = 0; cy < b.d; cy += 0.5) poly(faceQuad(b, 'x', b.y + cy, b.y + cy + 0.25, top, top + 14), shade(wall, 0.74));
      var pole = iso(b.x + b.w / 2, b.y + b.d / 2, top);
      ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pole[0], pole[1]); ctx.lineTo(pole[0], pole[1] - 60); ctx.stroke();
      var wave = Math.sin(t * 3) * 6;
      poly([[pole[0], pole[1] - 60], [pole[0] + 40, pole[1] - 52 + wave], [pole[0], pole[1] - 42]], '#e04a3a');
    } else {
      var roof = b.kind === 'house' ? HOUSE_ROOFS[(b.x + b.y) % HOUSE_ROOFS.length] : k.roof;
      drawRoof(b, h, k.rh, roof);
    }
    if (b.kind === 'smith') {                      // chimney smoke
      var ch = iso(b.x + 0.5, b.y + 0.5, h + 30);
      poly([[ch[0] - 10, ch[1] + 30], [ch[0] + 10, ch[1] + 30], [ch[0] + 10, ch[1] - 6], [ch[0] - 10, ch[1] - 6]], '#55504a');
      for (var sm = 0; sm < 4; sm++) {
        var ph = ((t * 0.5 + sm / 4) % 1);
        ctx.fillStyle = 'rgba(220,220,220,' + (0.5 * (1 - ph)) + ')';
        ctx.beginPath(); ctx.arc(ch[0] + Math.sin(ph * 6 + sm) * 10 + ph * 30, ch[1] - 10 - ph * 90, 8 + ph * 16, 0, Math.PI * 2); ctx.fill();
      }
      if (night) glows.push([ch[0], ch[1] + 40, 60]);
    }
    if (b.kind === 'mill') {                       // water wheel on the creek side
      var wc = iso(b.x + b.w + 0.15, b.y + b.d / 2, 34), R = 40, ang = t * 0.9;
      ctx.save(); ctx.translate(wc[0], wc[1]); ctx.scale(0.55, 1);
      ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 5;
      for (var sp = 0; sp < 8; sp++) { var aa = ang + sp * Math.PI / 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * (R + 8), Math.sin(aa) * (R + 8)); ctx.stroke(); }
      ctx.restore();
    }
    if (b.kind === 'tavern') {                     // hanging sign: a boot
      var sg = iso(b.x + b.w, b.y + b.at + 1.05, 58);
      ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sg[0], sg[1]); ctx.lineTo(sg[0] + 26, sg[1] + 13); ctx.stroke();
      poly([[sg[0] + 12, sg[1] + 8], [sg[0] + 36, sg[1] + 20], [sg[0] + 36, sg[1] + 44], [sg[0] + 12, sg[1] + 32]], '#e9c46a');
    }
  }

  function drawCave(b) {
    var c = iso(b.x + b.w / 2, b.y + b.d / 2), rx = b.w * TW * 0.5, ry = b.d * TH * 0.62;
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(c[0], c[1] + 6, rx, ry * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#857b6c';
    ctx.beginPath(); ctx.ellipse(c[0], c[1] - 10, rx * 0.95, ry * 0.55 + b.h * 0.6, 0, Math.PI, 0); ctx.lineTo(c[0] + rx * 0.95, c[1] - 10);
    ctx.ellipse(c[0], c[1] - 10, rx * 0.95, ry * 0.5, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9c9282';
    ctx.beginPath(); ctx.ellipse(c[0] - rx * 0.25, c[1] - b.h * 0.7, rx * 0.4, b.h * 0.35, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6d6457';
    ctx.beginPath(); ctx.ellipse(c[0] + rx * 0.35, c[1] - b.h * 0.3, rx * 0.35, b.h * 0.3, 0.2, 0, Math.PI * 2); ctx.fill();
    var d = iso(b.x + b.at + 0.5, b.y + b.d);
    ctx.fillStyle = '#1b1612';
    ctx.beginPath(); ctx.ellipse(d[0], d[1] - 6, 30, 38, 0, Math.PI, 0); ctx.lineTo(d[0] + 30, d[1]); ctx.lineTo(d[0] - 30, d[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffdf4a';                     // glowing goblin eyes
    var blink = Math.sin(performance.now() / 700) > -0.9;
    if (blink) { ctx.fillRect(d[0] - 10, d[1] - 26, 5, 4); ctx.fillRect(d[0] + 4, d[1] - 26, 5, 4); }
  }

  function drawTree(x, y, t) {
    var p = iso(x + 0.5, y + 0.5), sway = Math.sin(t * 1.3 + x * 1.7 + y) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(p[0] + 8, p[1] + 2, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4423'; ctx.fillRect(p[0] - 5, p[1] - 30, 10, 32);
    var g = hash(x, y) > 0.5 ? ['#2f6b2f', '#3f8a3a', '#56a84a'] : ['#2d5f3a', '#3c7d4a', '#4f9a5c'];
    ctx.fillStyle = g[0]; ctx.beginPath(); ctx.arc(p[0] + sway, p[1] - 48, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g[1]; ctx.beginPath(); ctx.arc(p[0] - 8 + sway, p[1] - 62, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g[2]; ctx.beginPath(); ctx.arc(p[0] + 6 + sway, p[1] - 74, 15, 0, Math.PI * 2); ctx.fill();
  }
  function drawHeadstone(x, y) {
    var p = iso(x + 0.5, y + 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(p[0] + 4, p[1] + 2, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a7a39a'; ctx.beginPath(); ctx.moveTo(p[0] - 12, p[1]); ctx.lineTo(p[0] - 12, p[1] - 26); ctx.arc(p[0], p[1] - 26, 12, Math.PI, 0); ctx.lineTo(p[0] + 12, p[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6f6b63'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 30); ctx.lineTo(p[0], p[1] - 14); ctx.moveTo(p[0] - 6, p[1] - 24); ctx.lineTo(p[0] + 6, p[1] - 24); ctx.stroke();
  }
  function drawLamp(x, y, night) {
    var p = iso(x + 0.5, y + 0.5);
    ctx.fillStyle = '#2f2f35'; ctx.fillRect(p[0] - 3, p[1] - 64, 6, 64);
    ctx.fillStyle = night ? '#ffe28a' : '#d9d2b0'; ctx.fillRect(p[0] - 8, p[1] - 80, 16, 18);
    ctx.fillStyle = '#2f2f35'; ctx.fillRect(p[0] - 10, p[1] - 84, 20, 5);
    if (night) glows.push([p[0], p[1] - 70, 110]);
  }
  function drawBoard(x, y) {
    var p = iso(x + 0.5, y + 0.5);
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(p[0] - 34, p[1] - 70, 6, 70); ctx.fillRect(p[0] + 28, p[1] - 70, 6, 70);
    ctx.fillStyle = '#9a6a3c'; ctx.fillRect(p[0] - 40, p[1] - 92, 80, 54);
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3; ctx.strokeRect(p[0] - 40, p[1] - 92, 80, 54);
    for (var i = 0; i < S.notes; i++) {
      ctx.fillStyle = i % 3 === 2 ? '#ffe9a8' : '#fff8e6';
      ctx.fillRect(p[0] - 34 + (i % 3) * 24, p[1] - 86 + Math.floor(i / 3) * 24, 18, 20);
      ctx.fillStyle = '#d23b2e'; ctx.fillRect(p[0] - 26 + (i % 3) * 24, p[1] - 86 + Math.floor(i / 3) * 24, 3, 3);
    }
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(p[0] - 46, p[1] - 100, 92, 10);
  }
  function drawWell(x, y) {
    var p = iso(x + 0.5, y + 0.5);
    ctx.fillStyle = '#8a8478'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 8, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(p[0] - 30, p[1] - 24, 60, 16);
    ctx.fillStyle = '#a39d90'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 24, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e3b57'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 24, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(p[0] - 28, p[1] - 70, 5, 48); ctx.fillRect(p[0] + 23, p[1] - 70, 5, 48);
    poly([[p[0] - 38, p[1] - 66], [p[0] + 38, p[1] - 66], [p[0] + 20, p[1] - 92], [p[0] - 20, p[1] - 92]], '#a33b2e');
  }

  // Villagers and quest givers: little round people.
  var LOOK = {
    tavern: { body: '#f2efe6', hair: '#6b3a1e', hat: null },
    smith: { body: '#5a5a62', hair: '#2b2b2b', hat: null },
    tower: { body: '#6a3fa8', hair: '#d9d9d9', hat: 'cone' },
    farm: { body: '#4f7fbf', hair: '#a87b3a', hat: 'straw' },
    graveyard: { body: '#2a2a32', hair: '#2a2a32', hat: 'hood' },
    bakery: { body: '#ffffff', hair: '#8a5a3a', hat: 'chef' },
    pond: { body: '#f2c230', hair: '#a85a2a', hat: 'rain' },
    cave: { body: '#3d6b3a', hair: '#6b4a2a', hat: 'hood' },
    hall: { body: '#a8322b', hair: '#d9d9d9', hat: 'top' },
    mill: { body: '#9a6a3c', hair: '#3a2a1a', hat: null },
    gate: { body: '#3b5aa8', hair: '#3a2a1a', hat: 'helm' },
    well: { body: '#8a7f9a', hair: '#e6e6e6', hat: null },
    pip: { body: '#ff8a3a', hair: '#e8c04a', hat: null, small: true }
  };
  var WANDER_LOOK = [{ body: '#c25b8a', hair: '#3a2a1a' }, { body: '#4aa88a', hair: '#e8c04a' }, { body: '#d98a3a', hair: '#6b3a1e' }, { body: '#6a8ad9', hair: '#2b2b2b' }];
  var SKIN = ['#f1c9a5', '#d9a07a', '#a8714a', '#7a4f32'];

  function drawPeep(x, y, look, t, mood, idx) { var p = iso(x, y); drawPeepPx(p, look, t, mood, idx); }
  function drawPeepPx(p, look, t, mood, idx) {
    var sc = look.small ? 0.75 : 1;
    var bounce = mood === 'happy' ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    var shake = mood === 'angry' ? Math.sin(t * 40) * 3 : 0;
    var px = p[0] + shake, py = p[1] - bounce;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 14 * sc, 6 * sc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(px - 7 * sc, py - 12 * sc, 5 * sc, 12 * sc); ctx.fillRect(px + 2 * sc, py - 12 * sc, 5 * sc, 12 * sc);
    ctx.fillStyle = look.body;
    ctx.beginPath(); ctx.moveTo(px - 12 * sc, py - 10 * sc); ctx.lineTo(px + 12 * sc, py - 10 * sc); ctx.lineTo(px + 9 * sc, py - 36 * sc); ctx.lineTo(px - 9 * sc, py - 36 * sc); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    var hy = py - 46 * sc;
    ctx.fillStyle = mood === 'angry' ? '#e0614a' : SKIN[idx % SKIN.length];
    ctx.beginPath(); ctx.arc(px, hy, 11 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = look.hair; ctx.beginPath(); ctx.arc(px, hy - 2 * sc, 11 * sc, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(px - 5 * sc, hy, 2.5, 3); ctx.fillRect(px + 3 * sc, hy, 2.5, 3);
    var hat = look.hat;
    if (hat === 'cone') poly([[px - 14, hy - 6], [px + 14, hy - 6], [px + 2, hy - 40]], '#4a2a7a');
    else if (hat === 'straw') { ctx.fillStyle = '#e8cf6a'; ctx.beginPath(); ctx.ellipse(px, hy - 8, 20, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(px - 8, hy - 18, 16, 10); }
    else if (hat === 'hood') { ctx.fillStyle = look.body; ctx.beginPath(); ctx.arc(px, hy - 2, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(px, hy - 20); ctx.closePath(); ctx.fill(); }
    else if (hat === 'chef') { ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 9, hy - 22, 18, 14); ctx.beginPath(); ctx.arc(px, hy - 24, 11, 0, Math.PI * 2); ctx.fill(); }
    else if (hat === 'rain') { ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.ellipse(px + 2, hy - 8, 17, 6, 0.2, 0, Math.PI * 2); ctx.fill(); }
    else if (hat === 'top') { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(px - 13, hy - 10, 26, 4); ctx.fillRect(px - 8, hy - 30, 16, 21); }
    else if (hat === 'helm') { ctx.fillStyle = '#b8bcc4'; ctx.beginPath(); ctx.arc(px, hy - 3, 13, Math.PI, 0); ctx.fill(); ctx.fillRect(px - 1, hy - 22, 3, 8); }
    if (mood === 'angry') {
      ctx.font = 'bold 30px ' + FONT; ctx.fillStyle = '#ff3b2e'; ctx.textAlign = 'center';
      ctx.fillText('!!', px + 20, hy - 22 + Math.sin(t * 12) * 3);
    } else if (mood === 'happy') {
      ctx.font = 'bold 28px ' + FONT; ctx.fillStyle = '#ff6fa0'; ctx.textAlign = 'center';
      ctx.fillText('♥', px + 20, hy - 24 - Math.abs(Math.sin(t * 6)) * 8);
    }
  }

  // R.O.C.K. and his class hat.
  // The class hat, drawn with its brim at the origin.  Sizes are for a 128 px rock.
  function drawHat(id, t) {
    var hx = 0, hy = 0;
    if (id === 'wizard') {
      ctx.fillStyle = '#4b2a8a'; ctx.beginPath(); ctx.ellipse(hx, hy, 36, 10, -0.15, 0, Math.PI * 2); ctx.fill();
      poly([[hx - 22, hy - 2], [hx + 22, hy - 6], [hx + 18, hy - 58], [hx + 34, hy - 78], [hx + 4, hy - 64]], '#5b34a8');
      ctx.fillStyle = '#ffd84a'; ctx.font = 'bold 18px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('★', hx + 2, hy - 18); ctx.fillText('☾', hx + 12, hy - 38);
    } else if (id === 'barbarian') {
      ctx.fillStyle = '#8f949c'; ctx.beginPath(); ctx.arc(hx, hy + 6, 28, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#4a4e55'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#6f747c'; ctx.fillRect(hx - 30, hy + 2, 60, 7);
      poly([[hx - 26, hy - 4], [hx - 44, hy - 30], [hx - 50, hy - 52], [hx - 34, hy - 26], [hx - 20, hy - 14]], '#f1e6c8');
      poly([[hx + 26, hy - 4], [hx + 44, hy - 30], [hx + 50, hy - 52], [hx + 34, hy - 26], [hx + 20, hy - 14]], '#f1e6c8');
    } else {
      ctx.fillStyle = '#26262e'; ctx.beginPath(); ctx.arc(hx, hy + 8, 27, Math.PI, 0); ctx.fill();
      var tail = Math.sin(t * 8) * 6;
      poly([[hx - 26, hy + 2], [hx - 26, hy + 12], [hx + 28, hy + 12], [hx + 28, hy + 2]], '#c8322b');
      poly([[hx - 24, hy + 4], [hx - 54, hy + 2 + tail], [hx - 50, hy + 16 + tail], [hx - 24, hy + 12]], '#c8322b');
    }
  }
  // R.O.C.K. with his hat, feet at the origin, facing +x.  Used in the town, the portrait, and the menus.
  function drawRockFigure(w, clsId, t) {
    var h = w * (rockImg.naturalHeight || 694) / (rockImg.naturalWidth || 640);
    if (rockImg.complete && rockImg.naturalWidth) ctx.drawImage(rockImg, -w / 2, -h, w, h);
    else { ctx.fillStyle = '#7d9a7a'; ctx.beginPath(); ctx.arc(0, -h / 2, w / 2.4, 0, Math.PI * 2); ctx.fill(); }
    if (!clsId) return;
    ctx.save();
    ctx.translate(w * 0.12, -h * 0.66); ctx.scale(w / 128, w / 128);
    drawHat(clsId, t);
    ctx.restore();
  }

  function drawRock(t, ghost, mask) {
    var r = S.rock, p = iso(r.x, r.y), w = CFG.rockPx, h = w * (rockImg.naturalHeight || 694) / (rockImg.naturalWidth || 640);
    var bob = Math.sin(t * 2.4) * 5, tilt = 0, hop = 0;
    if (r.moving) tilt = Math.sin(t * 9) * 0.07;
    if (S.phase === 'try') tilt = Math.sin(t * 16) * 0.05;
    if (S.phase === 'result' && S.cap && S.cap.tone === 'win') hop = Math.abs(Math.sin(t * 7)) * 18;
    if (S.phase === 'rest') { bob = 0; }
    if (!ghost) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], w * 0.42, w * 0.16, 0, 0, Math.PI * 2); ctx.fill(); }
    if (!mask) {
      ctx.strokeStyle = 'rgba(255,216,74,' + (0.75 + Math.sin(t * 3) * 0.25) + ')'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(p[0], p[1], w * 0.5, w * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.save();
    ctx.translate(p[0], p[1] - 2 - (bob + hop) * w / 128);
    ctx.rotate(tilt);
    ctx.scale(r.face, 1);
    drawRockFigure(w, S.cls.id, t);
    ctx.restore();
    if (mask) return;
    if (S.vis && S.vis.kind === 'rain') drawVis('rain', t, p, w, h, ghost);   // weather stays in the town; critters go to the Companions panel
    var baseAlpha = ctx.globalAlpha;
    if (S.phase === 'rest') {
      ctx.font = 'bold 26px ' + FONT; ctx.fillStyle = '#e8f0ff'; ctx.textAlign = 'center';
      for (var z = 0; z < 3; z++) { var ph = (t * 0.5 + z / 3) % 1; ctx.globalAlpha = baseAlpha * (1 - ph); ctx.fillText('z', p[0] + 16 + ph * 24, p[1] - h - 6 - ph * 50); }
      ctx.globalAlpha = baseAlpha;
    }
  }

  // The critter or effect for the current event.
  function drawVis(kind, t, p, w, h, ghost) {
    var top = p[1] - h * 0.95, cx = p[0], u = w / 56;
    if (kind === 'bird') {
      var peck = Math.max(0, Math.sin(t * 6)) * 3;
      ctx.fillStyle = '#8a8f99'; ctx.beginPath(); ctx.ellipse(cx + 4, top, 9 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6a6f79'; ctx.beginPath(); ctx.arc(cx + 12 * u, top - 5 * u + peck, 5 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2a23a'; poly([[cx + 16 * u, top - 6 * u + peck], [cx + 22 * u, top - 4 * u + peck], [cx + 16 * u, top - 2 * u + peck]], '#f2a23a', false);
      ctx.fillStyle = '#111'; ctx.fillRect(cx + 13 * u, top - 7 * u + peck, 2, 2);
    } else if (kind === 'frog') {
      var hop = Math.max(0, Math.sin(t * 3)) * 4;
      ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.ellipse(cx, top - hop, 10 * u, 7 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx - 5 * u, top - 7 * u - hop, 3.5 * u, 0, Math.PI * 2); ctx.arc(cx + 5 * u, top - 7 * u - hop, 3.5 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillRect(cx - 6 * u, top - 8 * u - hop, 2, 2); ctx.fillRect(cx + 4 * u, top - 8 * u - hop, 2, 2);
    } else if (kind === 'cat') {
      var br = 1 + Math.sin(t * 2) * 0.05;
      ctx.fillStyle = '#e8913a'; ctx.beginPath(); ctx.ellipse(cx, top + 2, 15 * u * br, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 12 * u, top - 3 * u, 6 * u, 0, Math.PI * 2); ctx.fill();
      poly([[cx + 8 * u, top - 7 * u], [cx + 10 * u, top - 13 * u], [cx + 13 * u, top - 8 * u]], '#e8913a', false);
      poly([[cx + 13 * u, top - 8 * u], [cx + 16 * u, top - 13 * u], [cx + 17 * u, top - 6 * u]], '#e8913a', false);
      ctx.strokeStyle = '#c46e22'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(cx - 14 * u, top + 2); ctx.quadraticCurveTo(cx - 22 * u, top + 10 * u, cx - 8 * u, top + 8 * u); ctx.stroke();
      if (!ghost) { ctx.font = 'bold ' + Math.round(12 * u) + 'px ' + FONT; ctx.fillStyle = '#e8f0ff'; ctx.textAlign = 'center'; ctx.fillText('z', cx + 22 * u, top - 14 * u - (t * 8 % 8)); }
    } else if (kind === 'butterfly') {
      var bx = cx + Math.sin(t * 1.3) * 18 * u, by = top - 18 * u + Math.sin(t * 2.1) * 6 * u, f = Math.abs(Math.sin(t * 14));
      ctx.fillStyle = '#b28cff';
      ctx.beginPath(); ctx.ellipse(bx - 5 * u * f, by, 6 * u * f + 1, 5 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff8fb1';
      ctx.beginPath(); ctx.ellipse(bx + 5 * u * f, by, 6 * u * f + 1, 5 * u, 0, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'squirrel' || kind === 'snail' || kind === 'sheep' || kind === 'minirock') {
      var sx = cx + w * 0.75, sy = p[1];
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx, sy + 2, 12 * u, 5 * u, 0, 0, Math.PI * 2); ctx.fill();
      if (kind === 'squirrel') {
        ctx.fillStyle = '#9a5a2a'; ctx.beginPath(); ctx.ellipse(sx, sy - 8 * u, 6 * u, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx + 3 * u, sy - 17 * u, 4.5 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b8743a'; ctx.beginPath(); ctx.ellipse(sx - 9 * u, sy - 14 * u + Math.sin(t * 6) * 2, 6 * u, 12 * u, -0.4, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'snail') {
        var crawl = (t * 3) % 30 * u;
        ctx.fillStyle = '#c8b27a'; ctx.beginPath(); ctx.ellipse(sx + crawl, sy - 3 * u, 10 * u, 3 * u, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a0603a'; ctx.beginPath(); ctx.arc(sx - 2 * u + crawl, sy - 9 * u, 7 * u, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'sheep') {
        var lean = Math.sin(t * 1.5) * 2;
        ctx.fillStyle = '#f4f2ec';
        [[-6, -12], [0, -16], [6, -12], [0, -9], [-3, -18], [4, -19]].forEach(function (c) { ctx.beginPath(); ctx.arc(sx + c[0] * u - lean, sy + c[1] * u, 6 * u, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(sx - 11 * u - lean, sy - 15 * u, 4 * u, 5 * u, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(sx - 4 * u, sy - 6 * u, 2, 6 * u); ctx.fillRect(sx + 4 * u, sy - 6 * u, 2, 6 * u);
      } else if (rockImg.complete && rockImg.naturalWidth) {
        var mw = w * 0.45, mh = mw * rockImg.naturalHeight / rockImg.naturalWidth, mb = Math.abs(Math.sin(t * 8)) * 3;
        ctx.save(); ctx.translate(sx, sy - mb); ctx.scale(-1, 1); ctx.drawImage(rockImg, -mw / 2, -mh, mw, mh); ctx.restore();
      }
    } else if (kind === 'kid') {
      drawPeepPx([p[0] + w * 0.7, p[1] + 8], LOOK.pip, t, null, 3);
    } else if (kind === 'coin') {
      var cy = top - 14 * u - Math.abs(Math.sin(t * 4)) * 10 * u, spin = Math.cos(t * 8);
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(1, Math.abs(spin) * 8 * u), 8 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
    } else if (kind === 'heart') {
      ctx.font = 'bold ' + Math.round(18 * u) + 'px ' + FONT; ctx.fillStyle = '#ff6fa0'; ctx.textAlign = 'center';
      for (var hi = 0; hi < 3; hi++) { var ph = (t * 0.6 + hi / 3) % 1; ctx.globalAlpha *= 1; ctx.fillText('\u2665', cx - 14 * u + hi * 14 * u, top - 6 * u - ph * 30 * u); }
    } else if (kind === 'rain') {          // a little cloud over him; the streaks are drawn over the whole view
      var dr = Math.sin(t) * 4;
      ctx.fillStyle = '#8f9bb0';
      [[-12, 0, 11], [0, -6, 13], [12, 0, 11], [4, 3, 10]].forEach(function (c) { ctx.beginPath(); ctx.arc(cx + c[0] * u + dr, top - 30 * u + c[1] * u, c[2] * u, 0, Math.PI * 2); ctx.fill(); });
    }
  }

  function wrap(text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var tryL = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(tryL).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = tryL;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  var BUBBLE_TONE = { angry: ['#f6e6cf', '#9a2e1e'], happy: ['#eef1d6', '#2f6b2f'], level: ['#f8ecc4', '#b8860b'], acc: ['#f6eacb', '#8a5a00'], 'class': ['#efe4d6', '#4b2a8a'] };
  function drawBubble(x, y, text, tone) {
    ctx.font = 'bold 26px ' + FONT;
    var lines = wrap(text, 380), lh = 32, bw = 0;
    lines.forEach(function (l) { bw = Math.max(bw, ctx.measureText(l).width); });
    bw += 32; var bh = lines.length * lh + 20;
    var bx = Math.max(cam.x - VW / 2 + 10, Math.min(cam.x + VW / 2 - bw - 10, x - bw / 2));
    var by = Math.max(cam.y - VH / 2 + 10, y - bh - 18);
    var col = BUBBLE_TONE[tone] || ['#f6ead0', '#7a5a22'];
    ctx.fillStyle = col[0]; ctx.strokeStyle = col[1]; ctx.lineWidth = 4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 14); else ctx.rect(bx, by, bw, bh);
    ctx.fill(); ctx.stroke();
    var tx = Math.max(bx + 20, Math.min(bx + bw - 20, x));
    ctx.beginPath(); ctx.moveTo(tx - 12, by + bh - 2); ctx.lineTo(tx, by + bh + 16); ctx.lineTo(tx + 12, by + bh - 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 12, by + bh); ctx.lineTo(tx, by + bh + 16); ctx.lineTo(tx + 12, by + bh); ctx.stroke();
    ctx.fillStyle = '#3a2614'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach(function (l, i) { ctx.fillText(l, bx + 16, by + 12 + i * lh); });
    ctx.textBaseline = 'alphabetic';
  }
  var rockBox = [0, 0, 0, 0];   // R.O.C.K.'s sprite on screen this frame; labels over him fade out
  function drawLabel(x, y, text, hot) {
    ctx.font = (hot ? 'bold 24px ' : 'bold 18px ') + FONT;
    var w = ctx.measureText(text).width + 20, h = hot ? 34 : 26;
    var over = x + w / 2 > rockBox[0] && x - w / 2 < rockBox[2] && y > rockBox[1] && y - h < rockBox[3];
    ctx.globalAlpha = over ? 0.2 : 1;
    ctx.fillStyle = hot ? 'rgba(232,196,96,0.95)' : 'rgba(43,26,14,0.72)';
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.strokeStyle = hot ? '#7a5a22' : 'rgba(201,162,74,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = hot ? '#2b1a0e' : '#f0d58a'; ctx.textAlign = 'center';
    ctx.fillText(text, x, y - (hot ? 10 : 7));
    ctx.globalAlpha = 1;
  }

  // Depth order: boxes in tile space.  a draws before b when it sits fully behind b on one axis.
  function depthCmp(a, b) {
    var yo = a.y0 < b.y1 && b.y0 < a.y1, xo = a.x0 < b.x1 && b.x0 < a.x1;
    if (yo && a.x1 <= b.x0) return -1;
    if (yo && b.x1 <= a.x0) return 1;
    if (xo && a.y1 <= b.y0) return -1;
    if (xo && b.y1 <= a.y0) return 1;
    return (a.x0 + a.x1 + a.y0 + a.y1) - (b.x0 + b.x1 + b.y0 + b.y1);
  }
  var statics = [];
  function buildStatics() {
    TOWN.buildings.forEach(function (b) { statics.push({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.d, kind: 'b', b: b }); });
    TOWN.trees.forEach(function (p) { statics.push({ x0: p[0] + 0.2, y0: p[1] + 0.2, x1: p[0] + 0.8, y1: p[1] + 0.8, kind: 'tree', p: p }); });
    TOWN.headstones.forEach(function (p) { statics.push({ x0: p[0] + 0.2, y0: p[1] + 0.2, x1: p[0] + 0.8, y1: p[1] + 0.8, kind: 'stone', p: p }); });
    TOWN.lamps.forEach(function (p) { statics.push({ x0: p[0] + 0.3, y0: p[1] + 0.3, x1: p[0] + 0.7, y1: p[1] + 0.7, kind: 'lamp', p: p }); });
    var bp = TOWN.places.board.prop, wp = TOWN.places.well.prop;
    statics.push({ x0: bp[0] + 0.1, y0: bp[1] + 0.1, x1: bp[0] + 0.9, y1: bp[1] + 0.9, kind: 'board', p: bp });
    statics.push({ x0: wp[0] + 0.1, y0: wp[1] + 0.1, x1: wp[0] + 0.9, y1: wp[1] + 0.9, kind: 'well', p: wp });
    Object.keys(TOWN.places).forEach(function (k, i) {
      var g = TOWN.places[k].giver;
      if (g) statics.push({ x0: g[0] + 0.3, y0: g[1] + 0.3, x1: g[0] + 0.7, y1: g[1] + 0.7, kind: 'giver', place: k, idx: i });
    });
  }

  function nightAmount() {   // 0 day, 1 deep night, with dusk and dawn ramps
    var dayLen = CFG.dayMinutes * 60, ph = ((S.t + dayLen * CFG.dayStart) % dayLen) / dayLen, start = 1 - CFG.nightShare, ramp = 0.04;
    if (ph < ramp) return 1 - ph / ramp;                    // dawn
    if (ph < start - ramp) return 0;
    if (ph < start) return (ph - (start - ramp)) / ramp;    // dusk
    return 1;
  }

  // Screen boxes, in world pixels, for the things that can cover R.O.C.K.
  function boxHits(d, rb) {
    var x0, x1, y0, y1;
    if (d.kind === 'b') {
      var b = d.b;
      x0 = iso(b.x, b.y + b.d)[0]; x1 = iso(b.x + b.w, b.y)[0];
      y1 = iso(b.x + b.w, b.y + b.d)[1]; y0 = iso(b.x, b.y)[1] - b.h - 160;
    } else {
      var p = iso(d.p[0] + 0.5, d.p[1] + 0.5);
      x0 = p[0] - 50; x1 = p[0] + 50; y0 = p[1] - 170; y1 = p[1] + 10;
    }
    return x0 < rb[2] && x1 > rb[0] && y0 < rb[3] && y1 > rb[1];
  }
  var olMask = null, olOcc = null, olOut = null;
  function olCanvas() { var c = document.createElement('canvas'); c.width = Math.ceil((CFG.rockPx * 1.6 + 40) * Z); c.height = Math.ceil((CFG.rockPx * 2.4 + 40) * Z); return c; }
  function rockOverlay(t, ox, oy, occ, night, isNight) {
    if (!olMask) { olMask = olCanvas(); olOcc = olCanvas(); olOut = olCanvas(); }
    var cw = olMask.width, chh = olMask.height;
    var rx = rockBox[0] - 20, ry = rockBox[1] - CFG.rockPx * 0.5 - 20;     // the region's top left, world pixels
    var tx = ox + rx * Z, ty = oy + ry * Z;                                   // and on the view
    var m = olMask.getContext('2d'), o = olOcc.getContext('2d'), u = olOut.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, cw, chh);
    m.setTransform(Z, 0, 0, Z, -rx * Z, -ry * Z);
    withCtx(m, function () { drawRock(t, true, true); });
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, cw, chh);
    if (occ.length) {
      o.setTransform(Z, 0, 0, Z, -rx * Z, -ry * Z);
      withCtx(o, function () { occ.forEach(function (d) { if (d.kind === 'b') drawBuilding(d.b, t, isNight); else drawTree(d.p[0], d.p[1], t); }); });
      o.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (night > 0) {            // lit at night, except where something covers him
      u.setTransform(1, 0, 0, 1, 0, 0); u.globalCompositeOperation = 'source-over'; u.clearRect(0, 0, cw, chh);
      u.drawImage(olMask, 0, 0);
      if (occ.length) { u.globalCompositeOperation = 'destination-out'; u.drawImage(olOcc, 0, 0); }
      u.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = night * CFG.nightRockAlpha; ctx.drawImage(olOut, tx, ty); ctx.globalAlpha = 1;
    }
    if (occ.length) {           // his outline, only on the parts that are covered
      var k = CFG.outlinePx;
      u.setTransform(1, 0, 0, 1, 0, 0); u.globalCompositeOperation = 'source-over'; u.clearRect(0, 0, cw, chh);
      for (var a = 0; a < 8; a++) u.drawImage(olMask, Math.round(Math.cos(a * Math.PI / 4) * k), Math.round(Math.sin(a * Math.PI / 4) * k));
      u.globalCompositeOperation = 'source-in'; u.fillStyle = CFG.outlineColor; u.fillRect(0, 0, cw, chh);
      u.globalCompositeOperation = 'destination-out'; u.drawImage(olMask, 0, 0);
      u.globalCompositeOperation = 'destination-in'; u.drawImage(olOcc, 0, 0);
      u.globalCompositeOperation = 'source-over';
      ctx.drawImage(olOut, tx, ty);
    }
    ctx.restore();
  }

  function render(t) {
    var r = S.rock, rp = iso(r.x, r.y);
    var target = { x: rp[0], y: rp[1] - 60 };
    if (!cam) cam = { x: target.x, y: target.y };
    cam.x += (target.x - cam.x) * CFG.cameraEase * 2;
    cam.y += (target.y - cam.y) * CFG.cameraEase * 2;
    cam.x = Math.max(VW / 2, Math.min(WORLD_W - VW / 2, cam.x));
    cam.y = Math.max(VH / 2 + 60, Math.min(WORLD_H - VH / 2, cam.y));
    var night = nightAmount(), isNight = night > 0.5;
    glows.length = 0;
    var rw = CFG.rockPx * 0.7;
    rockBox[0] = rp[0] - rw; rockBox[2] = rp[0] + rw; rockBox[1] = rp[1] - CFG.rockPx * 1.9; rockBox[3] = rp[1];

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2f5a2a'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    var ox = Math.round(VIEW_W / 2 - cam.x * Z), oy = Math.round(VIEW_H / 2 - cam.y * Z);
    ctx.setTransform(1, 0, 0, 1, ox, oy);
    ctx.drawImage(ground, 0, 0);
    ctx.setTransform(Z, 0, 0, Z, ox, oy);
    // water sparkle
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (TOWN.ground[y].charAt(x) === '~') {
      var sp = iso(x + 0.5, y + 0.5), o = Math.sin(t * 1.5 + x * 1.3 + y * 0.7) * 10;
      ctx.beginPath(); ctx.moveTo(sp[0] - 10 + o, sp[1] - 2); ctx.lineTo(sp[0] + 6 + o, sp[1] - 2); ctx.stroke();
    }

    var list = statics.slice();
    S.wander.forEach(function (v, i) { list.push({ x0: v.x - 0.25, y0: v.y - 0.25, x1: v.x + 0.25, y1: v.y + 0.25, kind: 'wander', v: v, idx: i }); });
    var rockItem = { x0: r.x - 0.35, y0: r.y - 0.35, x1: r.x + 0.35, y1: r.y + 0.35, kind: 'rock' };
    list.push(rockItem);
    list.sort(depthCmp);
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.kind === 'b') drawBuilding(d.b, t, isNight);
      else if (d.kind === 'tree') drawTree(d.p[0], d.p[1], t);
      else if (d.kind === 'stone') drawHeadstone(d.p[0], d.p[1]);
      else if (d.kind === 'lamp') drawLamp(d.p[0], d.p[1], isNight);
      else if (d.kind === 'board') drawBoard(d.p[0], d.p[1]);
      else if (d.kind === 'well') drawWell(d.p[0], d.p[1]);
      else if (d.kind === 'giver') {
        var g = TOWN.places[d.place].giver, md = S.mood[d.place];
        drawPeep(g[0] + 0.5, g[1] + 0.5, LOOK[d.place] || WANDER_LOOK[0], t, md && md.until > S.t ? md.kind : null, d.idx);
      } else if (d.kind === 'wander') drawPeep(d.v.x, d.v.y, WANDER_LOOK[d.idx % WANDER_LOOK.length], t, null, d.idx + 2);
      else if (d.kind === 'rock') drawRock(t);
    }
    // Mortimer the ghost, at night
    if (night > 0.3) {
      var gp = iso(TOWN.ghost[0] + 0.5, TOWN.ghost[1] + 0.5);
      ctx.globalAlpha = 0.55 * night;
      ctx.fillStyle = '#e8f4ff';
      var gy = gp[1] - 50 + Math.sin(t * 1.4) * 10;
      ctx.beginPath(); ctx.arc(gp[0], gy, 20, Math.PI, 0); ctx.lineTo(gp[0] + 20, gy + 30);
      for (var wv = 0; wv < 4; wv++) ctx.lineTo(gp[0] + 20 - (wv + 0.5) * 10, gy + (wv % 2 ? 30 : 22));
      ctx.lineTo(gp[0] - 20, gy + 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1a1a2a'; ctx.fillRect(gp[0] - 8, gy - 4, 4, 6); ctx.fillRect(gp[0] + 4, gy - 4, 4, 6);
      ctx.globalAlpha = 1;
    }

    // Night tint and light
    if (night > 0) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'multiply';
      var nd = CFG.nightDark;
      ctx.fillStyle = 'rgba(' + Math.round(255 - nd[0] * night) + ',' + Math.round(255 - nd[1] * night) + ',' + Math.round(255 - nd[2] * night) + ',1)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (var gi = 0; gi < glows.length; gi++) {
        var gl = glows[gi], grd = ctx.createRadialGradient(gl[0], gl[1], 0, gl[0], gl[1], gl[2]);
        grd.addColorStop(0, 'rgba(255,200,90,' + (0.45 * night) + ')'); grd.addColorStop(1, 'rgba(255,200,90,0)');
        ctx.fillStyle = grd; ctx.fillRect(gl[0] - gl[2], gl[1] - gl[2], gl[2] * 2, gl[2] * 2);
      }
      ctx.restore();
    }

    if (S.vis && S.vis.kind === 'rain') {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.strokeStyle = 'rgba(190,210,255,0.45)'; ctx.lineWidth = 2;
      var rt = performance.now() / 1000;
      ctx.beginPath();
      for (var ri = 0; ri < 140; ri++) {
        var rx = (hash(ri, 7) * VIEW_W + rt * 60) % VIEW_W, ry = (hash(ri, 3) * VIEW_H + rt * 900) % VIEW_H;
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 22);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(40,60,100,0.12)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.restore();
    }

    // R.O.C.K. stays behind buildings.  Where one covers him, only his outline shows through it.
    // At night he is drawn again, lit, everywhere nothing covers him.
    var occ = [];
    for (var oi = list.indexOf(rockItem) + 1; oi < list.length; oi++) {
      var od = list[oi];
      if ((od.kind === 'b' || od.kind === 'tree') && boxHits(od, rockBox)) occ.push(od);
    }
    if (occ.length || night > 0) rockOverlay(t, ox, oy, occ, night, isNight);

    // Place names: the current goal stands out
    var hotPlace = S.cur != null && (S.phase === 'walk' || S.phase === 'try' || S.phase === 'result' || S.phase === 'event') ? A.quests[S.cur].at : (S.goal && S.goal.kind === 'board') || S.phase === 'board' ? 'board' : null;
    TOWN.buildings.forEach(function (b) {
      if (!b.place) return;
      var lp = b.kind === 'cave' ? iso(b.x + b.w / 2, b.y + b.d, b.h + 60) : iso(b.x + b.w, b.y + b.d, b.h + 14);
      drawLabel(lp[0], lp[1], A.places[b.place].name, b.place === hotPlace);
    });
    ['board', 'well', 'graveyard', 'pond'].forEach(function (k) {
      var at = k === 'graveyard' ? [3, 1] : k === 'pond' ? [2.5, 17] : TOWN.places[k].prop;
      var lp = iso(at[0] + 0.5, at[1] + 0.5, k === 'board' ? 210 : 100);
      drawLabel(lp[0], lp[1], A.places[k].name, k === hotPlace);
    });

    // Bubbles
    for (var bi = 0; bi < S.bubbles.length; bi++) {
      var bb = S.bubbles[bi], bx, by;
      if (bb.at === 'rock') { bx = rp[0]; by = rp[1] - CFG.rockPx * 1.9; }
      else { var gt = TOWN.places[bb.at] && TOWN.places[bb.at].giver; if (!gt) continue; var gq = iso(gt[0] + 0.5, gt[1] + 0.5); bx = gq[0]; by = gq[1] - 70; }
      drawBubble(bx, by, bb.text, bb.tone);
    }
    // Particles
    var now = performance.now();
    for (var pi = parts.length - 1; pi >= 0; pi--) {
      var pt = parts[pi], age = now - pt.born;
      if (age < 0) continue;
      if (age > pt.life) { parts.splice(pi, 1); continue; }
      var k2 = age / pt.life, base = iso(pt.x, pt.y);
      if (pt.text) {
        ctx.globalAlpha = 1 - k2 * k2;
        ctx.font = 'bold 32px ' + FONT; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#141414';
        var ty = base[1] - CFG.rockPx * 0.5 - k2 * 90;
        ctx.strokeText(pt.text, base[0] + 70, ty); ctx.fillStyle = pt.color; ctx.fillText(pt.text, base[0] + 70, ty);
      } else {
        var s2 = age / 1000;
        ctx.globalAlpha = 1 - k2;
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(base[0] + pt.vx * s2, base[1] - 60 + pt.vy * s2 + 260 * s2 * s2, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // Icons for the inventory and companion slots: drawn once into small canvases, 64 x 64 units.
  // =====================================================================
  function withCtx(c2, fn) { var keep = ctx; ctx = c2; try { fn(); } finally { ctx = keep; } }
  function circ(x, y, r, f, st, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (f) { ctx.fillStyle = f; ctx.fill(); } if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw || 2; ctx.stroke(); } }
  function ell(x, y, rx, ry, rot, f) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); }
  function line(pts, st, lw) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  var INK = '#2b1a0e';
  var ICON = {
    eyes: function () { circ(21, 32, 12, '#fff', INK, 2.5); circ(43, 32, 12, '#fff', INK, 2.5); circ(24, 37, 6, '#111'); circ(40, 27, 6, '#111'); },
    flower: function () { line([[32, 60], [32, 30]], '#3f8a2f', 4); ell(40, 46, 9, 4, -0.5, '#4caf50');
      for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; circ(32 + Math.cos(a) * 10, 22 + Math.sin(a) * 10, 7.5, '#ff8fb1'); } circ(32, 22, 6.5, '#ffd84a'); },
    cape: function () { poly([[18, 12], [46, 12], [58, 56], [6, 56]], '#b8322b', true); poly([[16, 10], [48, 10], [44, 18], [20, 18]], '#e8b830', true);
      line([[26, 22], [20, 54]], '#8a2018', 2); line([[38, 22], [44, 54]], '#8a2018', 2); },
    monocle: function () { circ(26, 26, 15, 'rgba(200,230,255,0.55)', '#c9a24a', 5); ctx.setLineDash([3, 3]); line([[38, 36], [46, 46], [50, 60]], '#c9a24a', 2); ctx.setLineDash([]); line([[18, 20], [24, 16]], '#fff', 2); },
    shield: function () { ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(52, 8); ctx.lineTo(52, 30); ctx.quadraticCurveTo(52, 50, 32, 60); ctx.quadraticCurveTo(12, 50, 12, 30); ctx.closePath();
      ctx.fillStyle = '#3b5aa8'; ctx.fill(); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#e8c04a'; ctx.fillRect(29, 13, 6, 40); ctx.fillRect(16, 25, 32, 6); },
    sword: function () { ctx.save(); ctx.translate(32, 32); ctx.rotate(Math.PI / 4);
      poly([[-4, 8], [-4, -22], [0, -30], [4, -22], [4, 8]], '#d8dde6', true); line([[0, -24], [0, 6]], '#9aa0aa', 1.5);
      ctx.fillStyle = '#e8b830'; ctx.fillRect(-14, 8, 28, 5); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(-3, 13, 6, 12); circ(0, 28, 4.5, '#e8b830'); ctx.restore(); },
    lantern: function () { circ(32, 10, 5, null, '#c9a24a', 3); poly([[20, 16], [44, 16], [40, 12], [24, 12]], '#c9a24a', true);
      ctx.fillStyle = '#c9a24a'; ctx.fillRect(18, 16, 28, 36); ctx.fillStyle = '#ffe08a'; ctx.fillRect(22, 20, 20, 28); circ(32, 34, 7, '#fff6c0');
      line([[32, 20], [32, 48]], '#c9a24a', 2); ctx.fillStyle = '#7a5a22'; ctx.fillRect(16, 52, 32, 6); },
    crown: function () { poly([[8, 50], [8, 20], [20, 34], [32, 12], [44, 34], [56, 20], [56, 50]], '#e8b830', true);
      ctx.fillStyle = '#c99a20'; ctx.fillRect(8, 42, 48, 8); circ(32, 46, 4, '#c8322b'); circ(19, 46, 3.5, '#3b5aa8'); circ(45, 46, 3.5, '#3f8a2f'); circ(32, 12, 3, '#fff6c0'); },
    boot: function () { poly([[18, 8], [36, 8], [36, 38], [54, 42], [56, 56], [16, 56]], '#6b4a2a', true); ctx.fillStyle = '#3a2614'; ctx.fillRect(15, 52, 42, 5);
      line([[18, 14], [36, 14]], '#8a6a3a', 3); circ(48, 18, 3.5, '#7fc8ff'); circ(54, 28, 2.5, '#7fc8ff'); circ(10, 30, 2.5, '#7fc8ff'); },
    cheese: function () { poly([[8, 40], [44, 20], [58, 32], [58, 52], [8, 56]], '#f2c94c', true); poly([[8, 40], [44, 20], [58, 32]], '#ffe28a', true);
      ell(22, 48, 4, 3, 0, '#c99a20'); ell(42, 44, 5, 3.5, 0, '#c99a20'); ell(34, 30, 3.5, 2, 0, '#e0b030'); },
    tooth: function () { poly([[18, 10], [46, 10], [42, 30], [32, 58], [24, 30]], '#f6f0dc', true); line([[24, 16], [28, 30]], '#cfc6a8', 2); },
    letter: function () { ctx.fillStyle = '#efe4c8'; ctx.fillRect(8, 16, 48, 34); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(8, 16, 48, 34);
      line([[8, 16], [32, 36], [56, 16]], INK, 2); circ(32, 37, 6, '#9a2e1e'); },
    spectacles: function () { circ(19, 34, 11, 'rgba(200,230,255,0.5)', '#333', 3); circ(45, 34, 11, 'rgba(200,230,255,0.5)', '#333', 3);
      ctx.beginPath(); ctx.arc(32, 34, 5, Math.PI, 0); ctx.stroke(); line([[8, 32], [2, 26]], '#333', 3); line([[56, 32], [62, 26]], '#333', 3); line([[12, 28], [18, 34], [15, 38], [22, 42]], '#fff', 1.5); },
    turnip: function () { ell(24, 16, 5, 11, -0.4, '#3f8a2f'); ell(40, 16, 5, 11, 0.4, '#4caf50'); circ(32, 38, 17, '#f4efe6');
      ctx.beginPath(); ctx.arc(32, 38, 17, Math.PI, 0); ctx.fillStyle = '#8a3a8a'; ctx.fill(); poly([[29, 54], [35, 54], [32, 63]], '#f4efe6', false);
      line([[22, 38], [29, 41]], '#111', 2.5); line([[42, 38], [35, 41]], '#111', 2.5); circ(27, 44, 2, '#111'); circ(37, 44, 2, '#111'); },
    tail: function () { ctx.beginPath(); ctx.moveTo(10, 50); ctx.bezierCurveTo(26, 64, 30, 20, 44, 30); ctx.bezierCurveTo(54, 36, 56, 18, 50, 10);
      ctx.strokeStyle = '#e89aa0'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(); circ(10, 50, 4, '#c87a80'); },
    book: function () { ctx.fillStyle = '#f1e3bf'; ctx.fillRect(18, 12, 34, 44); ctx.fillStyle = '#8e2a1e'; ctx.fillRect(12, 8, 34, 48);
      ctx.fillStyle = '#e8b830'; ctx.fillRect(12, 14, 34, 3); ctx.fillRect(12, 46, 34, 3); ctx.font = 'bold 18px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('?', 29, 37); },
    spoon: function () { ell(20, 18, 9, 12, -0.6, '#c8ccd4'); ell(20, 18, 5, 8, -0.6, '#e8ecf2'); line([[26, 27], [40, 38], [34, 58]], '#c8ccd4', 5); },
    mushroom: function () { ctx.fillStyle = '#f1e3bf'; ctx.fillRect(25, 32, 14, 24); ctx.beginPath(); ctx.arc(32, 36, 22, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#c8322b'; ctx.fill();
      circ(22, 26, 3.5, '#fff'); circ(36, 20, 4, '#fff'); circ(44, 30, 3, '#fff'); },
    feather: function () { ctx.save(); ctx.translate(32, 32); ctx.rotate(0.6); ell(0, -4, 9, 24, 0, '#9aa0aa'); ell(3, -6, 4, 18, 0, '#b8bec8'); line([[0, -26], [0, 28]], '#4a4e55', 2); ctx.restore(); },
    key: function () { circ(18, 32, 10, null, '#a8642a', 5); line([[28, 32], [56, 32]], '#a8642a', 5); ctx.fillStyle = '#a8642a'; ctx.fillRect(46, 32, 4, 10); ctx.fillRect(52, 32, 4, 7); },
    button: function () { circ(32, 32, 19, '#d8b84a', '#7a5a22', 3); circ(32, 32, 13, null, '#9a7a2a', 2);
      circ(27, 27, 2.5, '#5a3a14'); circ(37, 27, 2.5, '#5a3a14'); circ(27, 37, 2.5, '#5a3a14'); circ(37, 37, 2.5, '#5a3a14'); line([[20, 22], [24, 17]], '#fff6c0', 3); },
    moonstone: function () { ctx.shadowColor = '#bfe6ff'; ctx.shadowBlur = 14; poly([[32, 4], [50, 24], [41, 58], [23, 58], [14, 24]], '#bfe6ff', false); ctx.shadowBlur = 0;
      line([[14, 24], [32, 30], [50, 24]], '#7ab0e0', 2); line([[32, 30], [32, 4]], '#e8f6ff', 2); line([[32, 30], [41, 58]], '#7ab0e0', 2); },
    pebble: function () { ell(32, 42, 16, 12, 0, '#8a8f88'); ell(28, 38, 8, 5, 0, '#a0a59e'); circ(26, 42, 2, '#111'); circ(36, 42, 2, '#111'); line([[28, 48], [34, 48]], '#333', 1.5); }
  };
  // Critters reuse the town drawings: [x, y, scale] puts each one in the middle of its slot.
  var PET_ICON = { bird: [-8, 2, 1.6], frog: [0, 4, 1.7], cat: [2, 0, 1.25], butterfly: [-7, 14, 1.8], squirrel: [-39, 12, 1.5],
    snail: [-43, 8, 1.8], sheep: [-40, 12, 1.5], minirock: [-42, 14, 1.6], kid: [0, 20, 1.1] };
  function paintIcon(cv, id) {
    var c2 = cv.getContext('2d');
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, cv.width, cv.height);
    if (!id) return;
    c2.setTransform(cv.width / 64, 0, 0, cv.height / 64, 0, 0);
    withCtx(c2, function () {
      if (ICON[id]) { ICON[id](); return; }
      var m = PET_ICON[id];
      if (!m) return;
      ctx.translate(32, 32); ctx.scale(m[2], m[2]);
      if (id === 'kid') drawPeepPx([m[0], m[1]], LOOK.pip, 0, null, 3);
      else drawVis(id, 0.3, [m[0], m[1]], 56, 0, true);
    });
  }

  // =====================================================================
  // The panels (DOM), updated only when something changes.
  // Left: the character sheet.  Right: inventory, companions, journal.
  // =====================================================================
  var hud = null, shown = {};
  function card(parent, title, extra) {
    var c = el('section', 'ag-card' + (extra ? ' ' + extra : ''));
    c.appendChild(el('div', 'ag-plaque', title));
    parent.appendChild(c);
    return c;
  }
  function slot(parent) {
    var s2 = el('div', 'ag-slot'), cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    s2.appendChild(cv);
    var n = el('div', 'n'); s2.appendChild(n);
    parent.appendChild(s2);
    return { box: s2, cv: cv, n: n, id: undefined };
  }
  function buildSheet() {
    var L = A.labels, left = $('advSheet'), right = $('advRight');
    left.textContent = ''; right.textContent = '';
    hud = {};
    // Character
    var ch = card(left, L.character, 'ag-lvl');
    hud.lvlCard = ch;
    var hero = el('div', 'ag-hero');
    hud.port = document.createElement('canvas'); hud.port.className = 'ag-port'; hud.port.width = 300; hud.port.height = 320;
    hero.appendChild(hud.port);
    var who = el('div');
    who.appendChild(el('div', 'ag-name', A.hero));
    hud.cls = el('div', 'ag-cls'); who.appendChild(hud.cls);
    hud.title = el('div', 'ag-title'); who.appendChild(hud.title);
    hero.appendChild(who);
    ch.appendChild(hero);
    var xp = el('div', 'ag-xp'), xk = el('div', 'ag-xp-k');
    xk.appendChild(el('span', null, L.xp)); hud.xpText = el('span', 'ag-xp-v'); xk.appendChild(hud.xpText); xp.appendChild(xk);
    var tr = el('div', 'ag-xp-track'); hud.xpFill = el('div', 'ag-xp-fill'); tr.appendChild(hud.xpFill); xp.appendChild(tr);
    ch.appendChild(xp);
    var gd = el('div', 'ag-gold'); gd.appendChild(el('span', null, L.gold)); hud.gold = el('b'); gd.appendChild(hud.gold); ch.appendChild(gd);
    // Abilities
    var ab = card(left, L.abilities);
    hud.stats = {}; hud.statRow = {};
    A.stats.forEach(function (s) {
      var r = el('div', 'ag-stat'); r.appendChild(el('span', null, s.label));
      hud.stats[s.id] = el('b'); r.appendChild(hud.stats[s.id]);
      hud.statRow[s.id] = r; ab.appendChild(r);
    });
    // Quest record
    var rc = card(left, L.record), grid = el('div', 'ag-rec');
    function t2(k, c) { var d = el('div', c, k); var v = el('b'); d.appendChild(v); grid.appendChild(d); return v; }
    hud.acc = t2(L.accepted, 'acc'); hud.done = t2(L.done, 'win'); hud.fail = t2(L.failed, 'fail'); hud.rate = t2(L.rate, 'rate');
    rc.appendChild(grid);
    var nw = card(left, L.now, 'ag-now');
    hud.now = el('div', 'ag-now-v'); nw.appendChild(hud.now);
    // Inventory
    var inv = card(right, L.inventory), ig = el('div', 'ag-grid');
    ig.style.gridTemplateColumns = 'repeat(5,1fr)';
    hud.inv = [];
    for (var i = 0; i < CFG.invSlots; i++) hud.inv.push(slot(ig));
    inv.appendChild(ig);
    hud.latest = el('div', 'ag-latest'); inv.appendChild(hud.latest);
    // Companions
    var cp = card(right, L.companions), cg = el('div', 'ag-grid');
    cg.style.gridTemplateColumns = 'repeat(5,1fr)';
    hud.pets = A.pets.map(function (pt) { var s2 = slot(cg); var q = el('div', 'q', L.unknown); s2.box.appendChild(q); s2.q = q; return s2; });
    cp.appendChild(cg);
    hud.ride = el('div', 'ag-ride'); cp.appendChild(hud.ride);
    // Journal
    var jn = card(right, L.journal, 'ag-journal');
    hud.log = [];
    var ol = el('ol');
    for (var j = 0; j < CFG.logLines; j++) { var li = el('li'); ol.appendChild(li); hud.log.push(li); }
    jn.appendChild(ol);
    shown = {};
  }
  function setText(key, node, text) { if (shown[key] !== text) { shown[key] = text; node.textContent = text; } }
  function setSlot(s2, id, count, on) {
    if (s2.id !== id) { s2.id = id; paintIcon(s2.cv, id); }
    var n = count > 1 ? String(count) : '';
    if (s2.n.textContent !== n) s2.n.textContent = n;
    if (s2.on !== on) { s2.on = on; s2.box.classList.remove('new', 'ride'); if (on) s2.box.classList.add(on); }
  }
  function paintPortrait() {
    var c2 = hud.port.getContext('2d');
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, 300, 320);
    c2.setTransform(2, 0, 0, 2, 0, 0);
    withCtx(c2, function () { ctx.translate(70, 150); drawRockFigure(92, S.cls.id, 0); });
  }
  function updateSheet() {
    var L = A.labels;
    if (shown.port !== S.cls.id + rockImg.complete) { shown.port = S.cls.id + rockImg.complete; paintPortrait(); }
    setText('cls', hud.cls, L.level + ' ' + S.level + ' ' + S.cls.name);
    setText('title', hud.title, S.title ? S.title : A.lines.noTitle);
    setText('gold', hud.gold, String(S.gold));
    var need = xpNeed(S.level);
    setText('xp', hud.xpText, S.xp + ' / ' + need);
    var pct = Math.min(100, S.xp / need * 100).toFixed(1) + '%';
    if (shown.xpw !== pct) { shown.xpw = pct; hud.xpFill.style.width = pct; }
    A.stats.forEach(function (s) {
      setText('st_' + s.id, hud.stats[s.id], String(S.st[s.id]));
      var m = s.id === S.cls.main;
      if (shown['m_' + s.id] !== m) { shown['m_' + s.id] = m; hud.statRow[s.id].classList.toggle('main', m); }
    });
    setText('acc', hud.acc, String(S.acc));
    setText('done', hud.done, String(S.done));
    setText('fail', hud.fail, String(S.fail));
    var tried = S.done + S.fail;
    setText('rate', hud.rate, tried ? Math.round(S.done / tried * 100) + '%' : '--');
    setText('now', hud.now, S.cur != null ? A.quests[S.cur].t : L.none);
    // Inventory: in the order found; the newest glows
    if (shown.invV !== S.invV + ':' + rockImg.complete) {
      shown.invV = S.invV + ':' + rockImg.complete;
      for (var i = 0; i < CFG.invSlots; i++) {
        var id = S.invOrder[i] || null;
        setSlot(hud.inv[i], id, id ? S.inv[id] : 0, id && id === S.latest ? 'new' : '');
      }
      hud.latest.textContent = '';
      if (S.latest) { hud.latest.appendChild(document.createTextNode(L.latest + ' ')); hud.latest.appendChild(el('b', null, itemName(S.latest))); }
      else hud.latest.textContent = L.empty;
    }
    // Companions: unmet ones stay a question mark; whoever is with him now glows
    var withHim = S.vis && S.pets[S.vis.kind] ? S.vis.kind : null;
    var pk = S.petV + ':' + withHim + ':' + rockImg.complete;
    if (shown.pets !== pk) {
      shown.pets = pk;
      A.pets.forEach(function (pt, k) {
        var met = S.pets[pt.id] || 0, sl = hud.pets[k];
        setSlot(sl, met ? pt.id : null, met, pt.id === withHim ? 'ride' : '');
        sl.q.style.display = met ? 'none' : '';
      });
      var name = '';
      A.pets.forEach(function (pt) { if (pt.id === withHim) name = pt.name; });
      hud.ride.textContent = withHim ? (RIDERS[withHim] ? L.riding : L.visiting) + ': ' + name : '';
    }
    for (var j = 0; j < CFG.logLines; j++) {
      var lg = S.log[j], txt = lg ? lg.text : '', cls = lg ? 'lg-' + lg.tone : '';
      setText('log' + j, hud.log[j], txt);
      if (shown['logc' + j] !== cls) { shown['logc' + j] = cls; hud.log[j].className = cls; }
    }
    var flash = S.t - S.levelFlash < 2.5 && S.levelFlash > 0;
    if (shown.flash !== flash) { shown.flash = flash; hud.lvlCard.classList.toggle('flash', flash); }
    if (shown.capId !== S.capId && S.cap) {
      shown.capId = S.capId;
      $('advCapH').textContent = S.cap.head;
      $('advCapT').textContent = S.cap.text;
      $('advCap').className = 'ag-cap tone-' + S.cap.tone;
    }
    setText('tag', $('advTag'), A.dayWord + ' ' + S.day + (S.night ? '  ·  ' + A.nightWord : ''));
  }

  // =====================================================================
  // The game around the game: title screen and character creation, drawn on a canvas over everything.
  // Driven by S.t, so the TV and the preview agree.  R.O.C.K. sits bottom right with a tiny controller.
  // =====================================================================
  var icv = null, ictx = null, introShown = null;
  var IC = { wood: '#2b1a0e', brass: '#c9a24a', hi: '#f0d58a', lo: '#7a5a22', parch: '#f1e3bf', parch2: '#e3cf9f', ink: '#3a2614', dim: '#7a6040', wax: '#9a2e1e' };
  var ANCESTRY_LOOK = {
    human: { body: '#3b6aa8', hair: '#6b3a1e' },
    elf: { body: '#2f8a5a', hair: '#f0e08a', ears: true },
    dwarf: { body: '#8a5a3a', hair: '#c8642a', hat: 'helm', beard: true },
    halfling: { body: '#c8a040', hair: '#6b3a1e', small: true }
  };
  function itext(text, x, y, size, color, align, weight, italic) {
    ctx.font = (italic ? 'italic ' : '') + (weight || 'bold') + ' ' + size + 'px ' + FONT;
    ctx.textAlign = align || 'center'; ctx.fillStyle = color; ctx.fillText(text, x, y);
  }
  function frameBox(x, y, w, h, fillCol) {
    ctx.fillStyle = fillCol || IC.parch; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = IC.wood; ctx.lineWidth = 10; ctx.strokeRect(x - 5, y - 5, w + 10, h + 10);
    ctx.strokeStyle = IC.brass; ctx.lineWidth = 5; ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
    ctx.strokeStyle = IC.lo; ctx.lineWidth = 2; ctx.strokeRect(x - 11, y - 11, w + 22, h + 22);
  }
  function plaque(text, cx, y, w) {
    var g = ctx.createLinearGradient(0, y - 30, 0, y + 30);
    g.addColorStop(0, IC.hi); g.addColorStop(0.55, IC.brass); g.addColorStop(1, IC.lo);
    ctx.fillStyle = g; ctx.fillRect(cx - w / 2, y - 32, w, 64);
    ctx.strokeStyle = IC.wood; ctx.lineWidth = 4; ctx.strokeRect(cx - w / 2, y - 32, w, 64);
    itext(text, cx, y + 14, 40, IC.wood);
  }
  function scenery(t) {
    var g = ctx.createLinearGradient(0, 0, 0, 1080);
    g.addColorStop(0, '#141c33'); g.addColorStop(0.55, '#3a2a40'); g.addColorStop(1, '#2b1a0e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    for (var i = 0; i < 90; i++) {
      var tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 7.1);
      ctx.fillStyle = 'rgba(255,246,210,' + (0.25 + 0.6 * tw) + ')';
      ctx.fillRect(hash(i, 11) * 1920, hash(i, 29) * 560, 3, 3);
    }
    circ(1800, 110, 46, '#f6ecc8'); circ(1820, 96, 42, '#18203a');
    ctx.fillStyle = '#1f2a1c';
    ctx.beginPath(); ctx.moveTo(0, 820);
    for (var x = 0; x <= 1920; x += 40) ctx.lineTo(x, 760 + Math.sin(x / 210) * 50 + Math.sin(x / 77) * 14);
    ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080); ctx.fill();
    // rooftops of Mossbottom, far away
    ctx.fillStyle = '#141a12';
    [[200, 70, 60], [300, 90, 80], [430, 60, 50], [520, 110, 90], [700, 70, 70], [820, 60, 120], [980, 80, 60], [1120, 100, 80], [1260, 70, 60]].forEach(function (b) {
      ctx.fillRect(b[0], 860 - b[2], b[1], b[2] + 40); poly([[b[0] - 8, 860 - b[2]], [b[0] + b[1] / 2, 860 - b[2] - 40], [b[0] + b[1] + 8, 860 - b[2]]], '#141a12', false);
      ctx.fillStyle = 'rgba(255,200,90,' + (0.6 + 0.3 * Math.sin(t * 1.7 + b[0])) + ')'; ctx.fillRect(b[0] + b[1] / 2 - 6, 880 - b[2] + 10, 12, 16); ctx.fillStyle = '#141a12';
    });
    ctx.fillStyle = '#0f120d'; ctx.fillRect(0, 900, 1920, 180);
  }
  function controller(x, y, press) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12);
    ctx.fillStyle = '#3a3a46'; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-46, -18, 92, 36, 16); else ctx.rect(-46, -18, 92, 36);
    ctx.fill(); ctx.strokeStyle = '#15151c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#15151c'; ctx.fillRect(-34, -4, 20, 7); ctx.fillRect(-27, -11, 7, 21);
    circ(22, -4, 5.5, press === 1 ? '#ffe08a' : '#c8322b'); circ(33, 4, 5.5, press === 2 ? '#ffe08a' : '#3f8a2f');
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(10, -60, -30, -70); ctx.strokeStyle = '#15151c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  function player(t, press, clsId) {
    var x = 1720, y = 1050, w = 230;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x, y, w * 0.45, w * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t * 2)) * 4); ctx.scale(-1, 1); drawRockFigure(w, clsId, t); ctx.restore();
    controller(x - 40, y - 70, press);
    itext(A.game.player, x, y - w * 1.25 - (clsId ? 60 : 0), 26, IC.hi);
  }
  function stepHead(title, n) {
    frameBox(170, 120, 1360, 820, IC.parch);
    plaque(title, 850, 132, 760);
    itext(fill(A.game.stepOf, { n: n, m: 5 }), 850, 222, 24, IC.dim);
  }
  function cardBox(x, y, w, h, hot) {
    ctx.fillStyle = hot ? '#fff3c8' : IC.parch2; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = hot ? IC.wax : IC.lo; ctx.lineWidth = hot ? 7 : 3; ctx.strokeRect(x, y, w, h);
    if (hot) { ctx.strokeStyle = IC.hi; ctx.lineWidth = 2; ctx.strokeRect(x - 8, y - 8, w + 16, h + 16); }
  }
  function cursorArrow(x, y, t) {
    var b = Math.sin(t * 10) * 6;
    poly([[x - 18, y - 46 + b], [x + 18, y - 46 + b], [x, y - 20 + b]], IC.wax, false);
  }
  function stamp(text, x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.18); var sc = 1 + Math.max(0, 1 - k * 4) * 0.8; ctx.scale(sc, sc);
    ctx.strokeStyle = IC.wax; ctx.lineWidth = 5; ctx.font = 'bold 44px ' + FONT;
    var w = ctx.measureText(text).width + 34; ctx.strokeRect(-w / 2, -34, w, 56);
    itext(text, 0, 8, 44, IC.wax); ctx.restore();
  }
  function ancestryPortrait(id, cx, by, t) {
    if (id === 'rock') { ctx.save(); ctx.translate(cx, by); drawRockFigure(130, null, t); ctx.restore(); return; }
    var look = ANCESTRY_LOOK[id];
    ctx.save(); ctx.translate(cx, by); ctx.scale(2.6, 2.6);
    drawPeepPx([0, 0], look, t, null, id === 'dwarf' ? 1 : 0);
    var sc = look.small ? 0.75 : 1, hy = -46 * sc;
    if (look.beard) poly([[-10, hy + 3], [10, hy + 3], [0, hy + 24]], '#c8642a', false);
    if (look.ears) { poly([[-10, hy], [-20, hy - 8], [-11, hy + 4]], SKIN[0], false); poly([[10, hy], [20, hy - 8], [11, hy + 4]], SKIN[0], false); }
    ctx.restore();
  }

  function drawIntro(t) {
    var G = A.game, a, T = 0, press = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    scenery(t);
    var clsShown = null;
    if (t < (T += INTRO.title)) {
      a = t;
      var g = ctx.createLinearGradient(0, 180, 0, 330);
      g.addColorStop(0, '#fff2b8'); g.addColorStop(0.5, IC.brass); g.addColorStop(1, IC.lo);
      ctx.font = 'bold 150px ' + FONT; ctx.textAlign = 'center';
      ctx.lineWidth = 12; ctx.strokeStyle = IC.wood; ctx.strokeText(G.title, 850, 320);
      ctx.fillStyle = g; ctx.fillText(G.title, 850, 320);
      itext(G.sub, 850, 400, 46, IC.parch, 'center', 'normal', true);
      var pressed = a > INTRO.title - 1.3;
      G.menu.forEach(function (m, i) {
        var y = 540 + i * 76, hot = i === 0;
        if (hot && pressed && Math.floor(a * 8) % 2) return;
        itext(m, 850, y, hot ? 52 : 44, hot ? IC.hi : 'rgba(241,227,191,0.45)');
        if (hot) { poly([[650, y - 36], [680, y - 18], [650, y]], IC.hi, false); poly([[1050, y - 36], [1020, y - 18], [1050, y]], IC.hi, false); }
      });
      if (Math.floor(a * 1.5) % 2 === 0) itext(G.footer, 850, 1010, 30, IC.parch, 'center', 'normal', true);
      press = pressed && a < INTRO.title - 1.1 ? 1 : 0;
    } else if (t < (T += INTRO.ancestry)) {
      a = t - (T - INTRO.ancestry);
      stepHead(G.steps.ancestry, 1);
      var pickA = a < 1 ? 0 : a < 2 ? 1 : a < 3 ? 2 : a < 3.8 ? 3 : 4;
      G.ancestries.forEach(function (an, i) {
        var x = 230 + i * 252, hot = i === pickA;
        cardBox(x, 290, 220, 400, hot);
        ancestryPortrait(an.id, x + 110, 610, t);
        itext(an.name, x + 110, 670, 34, hot ? IC.wax : IC.ink);
        if (hot) cursorArrow(x + 110, 290, t);
      });
      itext(G.ancestries[pickA].desc, 850, 790, 44, IC.ink, 'center', 'normal', true);
      if (a > 4.3) stamp(G.chosen, 230 + 4 * 252 + 110, 360, a - 4.3);
      press = (a % 1 < 0.15 && a > 0.9 && a < 4) || (a > 4.3 && a < 4.45) ? 1 : 0;
    } else if (t < (T += INTRO.cls)) {
      a = t - (T - INTRO.cls);
      stepHead(G.steps.cls, 2);
      var chosen = A.classes.indexOf(S.cls), pickC = a < 1 ? 0 : a < 2 ? 1 : a < 3 ? 2 : chosen;
      A.classes.forEach(function (c, i) {
        var x = 290 + i * 390, hot = i === pickC;
        cardBox(x, 290, 340, 430, hot);
        ctx.save(); ctx.translate(x + 170, 610); drawRockFigure(150, c.id, t); ctx.restore();
        itext(c.name, x + 170, 690, 40, hot ? IC.wax : IC.ink);
        if (hot) cursorArrow(x + 170, 290, t);
      });
      itext(G.classDesc[A.classes[pickC].id], 850, 810, 42, IC.ink, 'center', 'normal', true);
      if (a > 3.5) stamp(G.chosen, 290 + chosen * 390 + 170, 350, a - 3.5);
      press = (a % 1 < 0.15 && a > 0.9 && a < 3.2) || (a > 3.5 && a < 3.65) ? 2 : 0;
      clsShown = a > 3.5 ? S.cls.id : null;
    } else if (t < (T += INTRO.name)) {
      a = t - (T - INTRO.name);
      clsShown = S.cls.id;
      stepHead(G.steps.name, 3);
      var nm = G.heroName, n = Math.max(0, Math.min(nm.length, Math.floor((a - 0.3) / 0.32) + 1));
      ctx.fillStyle = '#fffaf0'; ctx.fillRect(480, 300, 740, 110); ctx.strokeStyle = IC.lo; ctx.lineWidth = 4; ctx.strokeRect(480, 300, 740, 110);
      itext(nm.slice(0, n) + (Math.floor(a * 3) % 2 ? '_' : ' '), 850, 378, 72, IC.ink);
      var next = n < nm.length ? nm.charAt(n) : null, done = !next && a > 3;
      G.keys.forEach(function (row, r) {
        row.split('').forEach(function (k, i) {
          var x = 850 - row.length * 36 + i * 72 + 36, y = 520 + r * 84, hot = k === next;
          ctx.fillStyle = hot ? IC.wax : IC.parch2; ctx.fillRect(x - 30, y - 50, 60, 66);
          ctx.strokeStyle = IC.lo; ctx.lineWidth = 2; ctx.strokeRect(x - 30, y - 50, 60, 66);
          itext(k, x, y, 40, hot ? '#fff6e0' : IC.ink);
        });
      });
      ctx.fillStyle = done ? IC.wax : IC.parch2; ctx.fillRect(1000, 638, 160, 66); ctx.strokeStyle = IC.lo; ctx.strokeRect(1000, 638, 160, 66);
      itext(G.end, 1080, 688, 38, done ? '#fff6e0' : IC.ink);
      press = (a - 0.3) % 0.32 < 0.08 && n < nm.length ? 1 : done ? 2 : 0;
    } else if (t < (T += INTRO.abilities)) {
      a = t - (T - INTRO.abilities);
      clsShown = S.cls.id;
      stepHead(G.steps.abilities, 4);
      A.stats.forEach(function (s, i) {
        var y = 330 + i * 92, lock = a > 0.5 + i * 0.5;
        itext(s.label, 540, y + 40, 44, s.id === S.cls.main ? IC.wax : IC.ink, 'left');
        ctx.fillStyle = '#fffaf0'; ctx.fillRect(1000, y - 6, 150, 66); ctx.strokeStyle = IC.lo; ctx.lineWidth = 3; ctx.strokeRect(1000, y - 6, 150, 66);
        var v = lock ? S.cls.start[s.id] || 0 : 1 + Math.floor(hash(i, Math.floor(t * 18)) * 20);
        itext(String(v), 1075, y + 44, 50, lock ? IC.ink : IC.dim);
        if (lock && s.id === 'rockness') stamp(G.maxed, 1250, y + 24, a - (0.5 + i * 0.5));
      });
      itext(G.dice, 850, 820, 34, IC.dim, 'center', 'normal', true);
      var acc = a > 3.3;
      [[G.reroll, 620, false], [G.accept, 1080, acc]].forEach(function (b) {
        ctx.fillStyle = b[2] ? IC.wax : IC.parch2; ctx.fillRect(b[1] - 130, 850, 260, 66); ctx.strokeStyle = IC.lo; ctx.strokeRect(b[1] - 130, 850, 260, 66);
        itext(b[0], b[1], 897, 36, b[2] ? '#fff6e0' : IC.ink);
      });
      press = acc && a < 3.45 ? 1 : 0;
    } else {
      a = t - T;
      clsShown = S.cls.id;
      var dn = a > 0.35, pulse = 1 + Math.sin(t * 6) * 0.03;
      ctx.save(); ctx.translate(850, 520); ctx.scale(dn ? 0.96 : pulse, dn ? 0.96 : pulse);
      frameBox(-420, -70, 840, 140, dn ? '#fff3c8' : IC.parch);
      itext(G.steps.begin, 0, 22, 56, IC.wax);
      ctx.restore();
      press = dn && a < 0.5 ? 2 : 0;
      if (a > 0.6) { ctx.fillStyle = 'rgba(255,246,220,' + Math.min(1, (a - 0.6) / 0.6) + ')'; ctx.fillRect(0, 0, 1920, 1080); }
    }
    if (t < INTRO_END) player(t, press, clsShown);
  }

  // The player during play: R.O.C.K. over the bottom right of the journal, VTuber style, with his tiny controller, reacting to his own game.
  var ccv = null, cctx = null;
  function drawCam(t) {
    var C = CFG.cam, w = C.width, h = C.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    // How he takes his own game
    var win = S.phase === 'result' && S.cap && S.cap.tone === 'win', lose = S.phase === 'result' && S.cap && S.cap.tone === 'fail';
    var rest = S.phase === 'rest', lvl = S.levelFlash > 0 && S.t - S.levelFlash < 2.5;
    var hop = win || lvl ? Math.abs(Math.sin(t * 9)) * 16 : 0, tilt = lose ? -0.16 : 0, bob = rest ? 0 : Math.sin(t * 2) * 2;
    var rate = S.phase === 'try' ? 9 : S.phase === 'walk' ? 2.5 : rest ? 0 : 1.2;
    var press = rate && (t * rate) % 1 < 0.18 ? (Math.floor(t * rate) % 2 ? 1 : 2) : 0;
    var x = w * 0.5, y = h - 12;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x, y, C.rockPx * 0.42, C.rockPx * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y - hop - bob); ctx.rotate(tilt); ctx.scale(-1, 1);
    drawRockFigure(C.rockPx, null, t);
    ctx.restore();
    ctx.save(); ctx.translate(x - C.rockPx * 0.17, y - C.rockPx * 0.3 - hop - bob); ctx.scale(C.rockPx / 230, C.rockPx / 230); controller(0, 0, press); ctx.restore();
    if (rest) for (var z = 0; z < 3; z++) { var ph = (t * 0.5 + z / 3) % 1; ctx.globalAlpha = 1 - ph; itext('z', w * 0.78 + ph * 20, h * 0.45 - ph * 50, 28, '#e8f0ff'); ctx.globalAlpha = 1; }
    if (win || lvl) itext('!', w * 0.2, h * 0.42 - Math.abs(Math.sin(t * 9)) * 8, 44, IC.hi);
    if (lose) { ctx.fillStyle = '#7fc8ff'; ctx.beginPath(); ctx.ellipse(w * 0.27, h * 0.5 + (t * 30 % 20), 5, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  function updateIntro(t) {
    var fadeEnd = INTRO_END + CFG.introFade;
    var mode = t < INTRO_END ? 'on' : t < fadeEnd ? 'fade' : 'off';
    if (mode === 'off') { if (introShown !== 'off') { introShown = 'off'; icv.style.display = 'none'; } return; }
    if (introShown === 'off' || introShown === null) icv.style.display = '';
    introShown = mode;
    if (mode === 'fade') {
      icv.style.opacity = String(1 - (t - INTRO_END) / CFG.introFade);
      withCtx(ictx, function () { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff6dc'; ctx.fillRect(0, 0, 1920, 1080); });
      return;
    }
    icv.style.opacity = '1';
    withCtx(ictx, function () { drawIntro(t); });
  }

  // =====================================================================
  // Loop
  // =====================================================================
  var raf = 0, runStart = 0, lastFrame = 0, lastHud = 0;
  var DT = 1 / CFG.simHz;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (PREVIEW && now - lastFrame < 1000 / CFG.previewFps) return;
    lastFrame = now;
    var target = (Date.now() - runStart) / 1000;
    var steps = Math.floor((target - S.t) / DT);
    if (steps > CFG.maxCatchUpSteps) steps = CFG.maxCatchUpSteps;
    S.catching = steps > 10;
    for (var i = 0; i < steps; i++) step(DT);
    S.catching = false;
    if (S.t > INTRO_END - 0.5) render(S.t);      // the town waits under the title screen
    updateIntro(S.t);
    if (S.t > INTRO_END - 0.5) withCtx(cctx, function () { drawCam(S.t); });
    if (now - lastHud > 100) { lastHud = now; updateSheet(); }
  }
  function start() { if (!raf) { lastFrame = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  function setup() {
    if (canvas) return;
    canvas = $('advCanvas');
    canvas.width = VIEW_W; canvas.height = VIEW_H;
    ctx = canvas.getContext('2d');
    buildGround();
    buildStatics();
    icv = $('advIntro');
    icv.width = STAGE.width; icv.height = STAGE.height;
    ictx = icv.getContext('2d');
    ccv = $('advCam');
    ccv.width = CFG.cam.width; ccv.height = CFG.cam.height;
    cctx = ccv.getContext('2d');
    buildSheet();
    var r = $('advScreen').style;
    r.setProperty('--ag-left', CFG.leftWidth + 'px');
    r.setProperty('--ag-right', CFG.rightWidth + 'px');
    r.setProperty('--ag-top', CFG.topHeight + 'px');
    r.setProperty('--ag-cap', CFG.captionHeight + 'px');
  }

  // Called by display.js on every state.  screen = the screen actually showing.
  OMS.drawAdventure = function (s, screen) {
    if (screen !== 'adventure') { stop(); return; }
    setup();
    var adv = s.adventure || { id: 0, seed: 1, t: 0 };
    var key = adv.id + ':' + adv.seed;
    if (key !== runKey) {
      runKey = key;
      runStart = adv.t || Date.now();
      newRun(adv.seed);
      parts.length = 0; cam = null; introShown = null;
      buildSheet();
    }
    start();
  };

  // For tests: run the simulation headless for a number of seconds and return the numbers.
  OMS.adventureSim = function (seed, seconds) {
    var keep = S;
    newRun(seed);
    S.catching = true;
    var n = Math.floor(seconds / DT);
    for (var i = 0; i < n; i++) step(DT);
    var out = { vis: S.vis ? S.vis.kind : null, phase: S.phase, items: S.items.length, title: S.title, events: S.events, level: S.level, xp: S.xp, gold: S.gold, acc: S.acc, done: S.done, fail: S.fail, day: S.day, cls: S.cls.id, inv: S.invOrder.length, pets: Object.keys(S.pets).length, log: S.log.length, bubbles: S.bubbles.length, st: S.st };
    S = keep;
    return out;
  };
})();
