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
  var VIEW_W = STAGE.width - CFG.panelWidth, VIEW_H = STAGE.height - 96 - CFG.captionHeight;
  var Z = CFG.zoom, VW = VIEW_W / Z, VH = VIEW_H / Z;      // the view in world pixels
  var OX = H * TW / 2, OY = 260;                        // world origin of tile (0,0)'s top corner
  var WORLD_W = (W + H) * TW / 2, WORLD_H = OY + (W + H) * TH / 2 + 40;
  var FONT = '"Roboto Mono","DejaVu Sans Mono","Liberation Mono",monospace';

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
      if (!S.catching) fx.burst(S.rock.x, S.rock.y, '#8affa0');
      addGold(rint(gr[0], gr[1]));
      addXp(rint(xr[0], xr[1]));
    } else {
      S.fail++;
      caption(A.lines.fail, q.lose, 'fail');
      bubble(place, q.boo || pick(A.angry), 'angry', CFG.resultSeconds);
      S.mood[place] = { kind: 'angry', until: S.t + CFG.resultSeconds };
      log('\u2717 ' + q.t, 'fail');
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
    caption('MEANWHILE', ev.t, 'event');
    applyFx(ev.fx);
    S.phase = 'event'; S.timer = CFG.eventSeconds;
  }

  var RIDERS = { bird: 1, frog: 1, cat: 1, butterfly: 1, minirock: 1, kid: 1 };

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

  function drawPeep(x, y, look, t, mood, idx) {
    var p = iso(x, y), sc = look.small ? 0.75 : 1;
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
  function drawRock(t, ghost) {
    var r = S.rock, p = iso(r.x, r.y), w = CFG.rockPx, h = w * (rockImg.naturalHeight || 694) / (rockImg.naturalWidth || 640);
    var bob = Math.sin(t * 2.4) * 5, tilt = 0, hop = 0;
    if (r.moving) tilt = Math.sin(t * 9) * 0.07;
    if (S.phase === 'try') tilt = Math.sin(t * 16) * 0.05;
    if (S.phase === 'result' && S.cap && S.cap.tone === 'win') hop = Math.abs(Math.sin(t * 7)) * 18;
    if (S.phase === 'rest') { bob = 0; }
    if (!ghost) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], w * 0.42, w * 0.16, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,216,74,' + (0.75 + Math.sin(t * 3) * 0.25) + ')'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], w * 0.5, w * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(p[0], p[1] - 2 - (bob + hop) * w / 128);
    ctx.rotate(tilt);
    ctx.scale(r.face, 1);
    var u = w / 128, has = function (id) { return S.items.indexOf(id) !== -1; };
    if (has('cape')) {                  // behind him
      var wv = Math.sin(t * 5) * 6 * u;
      poly([[-0.05 * w, -0.72 * h], [0.1 * w, -0.7 * h], [-0.3 * w + wv, -0.08 * h], [-0.62 * w + wv, -0.18 * h]], '#c8322b');
    }
    if (rockImg.complete && rockImg.naturalWidth) ctx.drawImage(rockImg, -w / 2, -h, w, h);
    else { ctx.fillStyle = '#7d9a7a'; ctx.beginPath(); ctx.arc(0, -h / 2, w / 2.4, 0, Math.PI * 2); ctx.fill(); }
    drawGear(t, w, h, u, has);
    // Hat sits on the rock's crown, about 60% across and 30% down the token.
    var hk = w / 128;   // hats were drawn for a 128 px rock; scale them with him
    ctx.translate(w * 0.12, -h * 0.66); ctx.scale(hk, hk);
    var hx = 0, hy = 0;
    var id = S.cls.id;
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
    ctx.restore();
    if (has('pebble')) {                // the pet pebble trots behind him
      var pb = Math.abs(Math.sin(t * 7)) * 6 * u, px = p[0] - r.face * w * 0.62;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px, p[1] + 2, 9 * u * 1.6, 4 * u * 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9a9488'; ctx.beginPath(); ctx.ellipse(px, p[1] - 6 * u - pb, 11 * u * 1.4, 8 * u * 1.4, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1a1a'; ctx.fillRect(px + r.face * 4 * u, p[1] - 10 * u - pb, 3, 3);
    }
    if (has('lantern') && !ghost) glows.push([p[0] + r.face * 0.48 * w, p[1] - 0.3 * h, 70]);
    if (S.vis) drawVis(S.vis.kind, t, p, w, h, ghost);
    var baseAlpha = ctx.globalAlpha;
    if (S.phase === 'rest') {
      ctx.font = 'bold 26px ' + FONT; ctx.fillStyle = '#e8f0ff'; ctx.textAlign = 'center';
      for (var z = 0; z < 3; z++) { var ph = (t * 0.5 + z / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.fillText('z', p[0] + 16 + ph * 24, p[1] - h - 6 - ph * 50); }
      ctx.globalAlpha = baseAlpha;
    }
  }

  // Gear from the shop, in his own coordinates (he faces +x; y runs from -h at the top to 0 at his feet).
  function drawGear(t, w, h, u, has) {
    if (has('sword')) {                 // stuck in his back
      ctx.strokeStyle = '#d9dde4'; ctx.lineWidth = 5 * u * 1.4;
      ctx.beginPath(); ctx.moveTo(-0.18 * w, -0.62 * h); ctx.lineTo(-0.42 * w, -1.05 * h); ctx.stroke();
      ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 6 * u * 1.4;
      ctx.beginPath(); ctx.moveTo(-0.3 * w, -0.8 * h); ctx.lineTo(-0.16 * w, -0.86 * h); ctx.stroke();
    }
    if (has('shield')) {                // leaning on his side
      ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.arc(-0.36 * w, -0.24 * h, 17 * u * 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#c9ccd2'; ctx.beginPath(); ctx.arc(-0.36 * w, -0.24 * h, 5 * u * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    if (has('eyes')) {
      var jx = Math.sin(t * 11) * 2 * u, jy = Math.cos(t * 7) * 2 * u;
      [0.16, 0.36].forEach(function (ex) {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex * w, -0.5 * h, 9 * u * 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(ex * w + jx, -0.5 * h + jy, 4 * u * 1.4, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (has('monocle')) {
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0.36 * w, -0.5 * h, 12 * u * 1.4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.36 * w, -0.5 * h + 12 * u * 1.4); ctx.quadraticCurveTo(0.3 * w, -0.2 * h, 0.2 * w, -0.25 * h); ctx.stroke();
    }
    if (has('lantern')) {
      var lx = 0.48 * w, ly = -0.3 * h + Math.sin(t * 4) * 2;
      ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly - 12 * u); ctx.lineTo(lx, ly - 4 * u); ctx.stroke();
      ctx.fillStyle = '#ffe28a'; ctx.fillRect(lx - 6 * u * 1.4, ly - 4 * u, 12 * u * 1.4, 14 * u * 1.4);
      ctx.strokeStyle = '#3a3a3a'; ctx.strokeRect(lx - 6 * u * 1.4, ly - 4 * u, 12 * u * 1.4, 14 * u * 1.4);
    }
    if (has('flower')) {
      var fx0 = -0.3 * w, fy0 = -0.78 * h;
      ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.lineTo(fx0 - 4 * u, fy0 - 22 * u); ctx.stroke();
      ctx.fillStyle = '#ff8fb1';
      for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2 + t; ctx.beginPath(); ctx.arc(fx0 - 4 * u + Math.cos(a) * 7 * u, fy0 - 22 * u + Math.sin(a) * 7 * u, 5 * u * 1.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.arc(fx0 - 4 * u, fy0 - 22 * u, 4 * u * 1.3, 0, Math.PI * 2); ctx.fill();
    }
    if (has('crown')) {                 // perched on top of whatever hat he has
      var cx = 0.12 * w, cy = -h * 0.66 - 64 * u;
      poly([[cx - 16 * u, cy], [cx + 16 * u, cy], [cx + 18 * u, cy - 18 * u], [cx + 8 * u, cy - 8 * u], [cx, cy - 22 * u], [cx - 8 * u, cy - 8 * u], [cx - 18 * u, cy - 18 * u]], '#ffd84a');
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
      drawPeep(S.rock.x + 0.7, S.rock.y + 0.35, LOOK.pip, t, 'happy', 3);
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
  var BUBBLE_TONE = { angry: ['#fff1ee', '#c8322b'], happy: ['#effff1', '#2f8a3f'], level: ['#fff6cc', '#b8860b'], acc: ['#fff6e0', '#b86a00'], 'class': ['#f4f0ff', '#4b2a8a'] };
  function drawBubble(x, y, text, tone) {
    ctx.font = 'bold 26px ' + FONT;
    var lines = wrap(text, 380), lh = 32, bw = 0;
    lines.forEach(function (l) { bw = Math.max(bw, ctx.measureText(l).width); });
    bw += 32; var bh = lines.length * lh + 20;
    var bx = Math.max(cam.x - VW / 2 + 10, Math.min(cam.x + VW / 2 - bw - 10, x - bw / 2));
    var by = Math.max(cam.y - VH / 2 + 10, y - bh - 18);
    var col = BUBBLE_TONE[tone] || ['#ffffff', '#333333'];
    ctx.fillStyle = col[0]; ctx.strokeStyle = col[1]; ctx.lineWidth = 4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 14); else ctx.rect(bx, by, bw, bh);
    ctx.fill(); ctx.stroke();
    var tx = Math.max(bx + 20, Math.min(bx + bw - 20, x));
    ctx.beginPath(); ctx.moveTo(tx - 12, by + bh - 2); ctx.lineTo(tx, by + bh + 16); ctx.lineTo(tx + 12, by + bh - 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 12, by + bh); ctx.lineTo(tx, by + bh + 16); ctx.lineTo(tx + 12, by + bh); ctx.stroke();
    ctx.fillStyle = '#1a1a22'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach(function (l, i) { ctx.fillText(l, bx + 16, by + 12 + i * lh); });
    ctx.textBaseline = 'alphabetic';
  }
  var rockBox = [0, 0, 0, 0];   // R.O.C.K.'s sprite on screen this frame; labels over him fade out
  function drawLabel(x, y, text, hot) {
    ctx.font = (hot ? 'bold 24px ' : 'bold 18px ') + FONT;
    var w = ctx.measureText(text).width + 20, h = hot ? 34 : 26;
    var over = x + w / 2 > rockBox[0] && x - w / 2 < rockBox[2] && y > rockBox[1] && y - h < rockBox[3];
    ctx.globalAlpha = over ? 0.2 : 1;
    ctx.fillStyle = hot ? 'rgba(255,176,0,0.92)' : 'rgba(20,24,20,0.6)';
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = hot ? '#1a1206' : '#f3ecd8'; ctx.textAlign = 'center';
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
    list.push({ x0: r.x - 0.35, y0: r.y - 0.35, x1: r.x + 0.35, y1: r.y + 0.35, kind: 'rock' });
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

    // R.O.C.K. once more on top, see-through: he shows through buildings, and stays lit at night.
    // Where nothing covers him this lands on his own pixels, so it changes nothing.
    ctx.globalAlpha = Math.max(CFG.ghostAlpha, night * CFG.nightRockAlpha);
    drawRock(t, true);
    ctx.globalAlpha = 1;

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
  // The hero sheet (DOM), updated only when something changes
  // =====================================================================
  var hud = null, shown = {};
  function buildSheet() {
    var sheet = $('advSheet'), L = A.labels;
    sheet.textContent = '';
    hud = {};
    var top = el('div', 'as-hero');
    hud.name = el('div', 'as-name', A.hero);
    hud.cls = el('div', 'as-cls');
    top.appendChild(hud.name); top.appendChild(hud.cls);
    sheet.appendChild(top);
    hud.title = el('div', 'as-title');
    sheet.appendChild(hud.title);
    var lv = el('div', 'as-lvl');
    lv.appendChild(el('div', 'as-k', L.level));
    hud.level = el('div', 'as-lvl-n');
    lv.appendChild(hud.level);
    var gd = el('div', 'as-gold');
    gd.appendChild(el('div', 'as-k', L.gold));
    hud.gold = el('div', 'as-gold-n');
    gd.appendChild(hud.gold);
    var row = el('div', 'as-row'); row.appendChild(lv); row.appendChild(gd); sheet.appendChild(row);
    var xp = el('div', 'as-xp');
    var xk = el('div', 'as-xp-k'); xk.appendChild(el('span', null, L.xp)); hud.xpText = el('span', 'as-xp-v'); xk.appendChild(hud.xpText);
    xp.appendChild(xk);
    var tr = el('div', 'as-xp-track'); hud.xpFill = el('div', 'as-xp-fill'); tr.appendChild(hud.xpFill); xp.appendChild(tr);
    sheet.appendChild(xp);
    var stats = el('div', 'as-stats');
    hud.stats = {};
    A.stats.forEach(function (s) {
      var c = el('div', 'as-stat');
      c.appendChild(el('div', 'as-k', s.label));
      hud.stats[s.id] = el('div', 'as-stat-v');
      c.appendChild(hud.stats[s.id]);
      stats.appendChild(c);
    });
    sheet.appendChild(stats);
    var tally = el('div', 'as-tally');
    function t2(k, cls) { var c = el('div', 'as-t ' + cls); c.appendChild(el('div', 'as-k', k)); var v = el('div', 'as-t-v'); c.appendChild(v); tally.appendChild(c); return v; }
    hud.acc = t2(L.accepted, 'acc'); hud.done = t2(L.done, 'win'); hud.fail = t2(L.failed, 'fail'); hud.rate = t2(L.rate, 'rate');
    sheet.appendChild(tally);
    var now = el('div', 'as-now');
    now.appendChild(el('div', 'as-k', L.now));
    hud.now = el('div', 'as-now-v');
    now.appendChild(hud.now);
    sheet.appendChild(now);
    var lg = el('div', 'as-log');
    lg.appendChild(el('div', 'as-k', L.log));
    hud.log = [];
    var ol = el('ol');
    for (var i = 0; i < CFG.logLines; i++) { var li = el('li'); ol.appendChild(li); hud.log.push(li); }
    lg.appendChild(ol);
    sheet.appendChild(lg);
    shown = {};
  }
  function setText(key, node, text) { if (shown[key] !== text) { shown[key] = text; node.textContent = text; } }
  function updateSheet() {
    setText('cls', hud.cls, S.cls.name);
    setText('title', hud.title, S.title ? A.lines.titleLead + S.title : A.lines.noTitle);
    setText('level', hud.level, String(S.level));
    setText('gold', hud.gold, String(S.gold));
    var need = xpNeed(S.level);
    setText('xp', hud.xpText, S.xp + ' / ' + need);
    var pct = Math.min(100, S.xp / need * 100).toFixed(1) + '%';
    if (shown.xpw !== pct) { shown.xpw = pct; hud.xpFill.style.width = pct; }
    A.stats.forEach(function (s) { setText('st_' + s.id, hud.stats[s.id], String(S.st[s.id])); });
    setText('acc', hud.acc, String(S.acc));
    setText('done', hud.done, String(S.done));
    setText('fail', hud.fail, String(S.fail));
    var tried = S.done + S.fail;
    setText('rate', hud.rate, tried ? Math.round(S.done / tried * 100) + '%' : '--');
    var nowText = S.cur != null ? A.quests[S.cur].t : A.labels.none;
    setText('now', hud.now, nowText);
    for (var i = 0; i < CFG.logLines; i++) {
      var L = S.log[i], txt = L ? L.text : '', cls = L ? 'lg-' + L.tone : '';
      setText('log' + i, hud.log[i], txt);
      if (shown['logc' + i] !== cls) { shown['logc' + i] = cls; hud.log[i].className = cls; }
    }
    var flash = S.t - S.levelFlash < 2.5 && S.levelFlash > 0;
    if (shown.flash !== flash) { shown.flash = flash; hud.level.parentNode.classList.toggle('flash', flash); }
    if (shown.capId !== S.capId && S.cap) {
      shown.capId = S.capId;
      $('advCapH').textContent = S.cap.head;
      $('advCapT').textContent = S.cap.text;
      $('advCap').className = 'adv-cap tone-' + S.cap.tone;
    }
    var tag = A.town + ' // ' + A.dayWord + ' ' + S.day + (S.night ? ' // ' + A.nightWord : '');
    setText('tag', $('advTag'), tag);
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
    render(S.t);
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
    buildSheet();
    var r = document.documentElement.style;
    r.setProperty('--adv-panel', CFG.panelWidth + 'px');
    r.setProperty('--adv-cap', CFG.captionHeight + 'px');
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
      parts.length = 0; cam = null;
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
    var out = { vis: S.vis ? S.vis.kind : null, phase: S.phase, items: S.items.length, title: S.title, events: S.events, level: S.level, xp: S.xp, gold: S.gold, acc: S.acc, done: S.done, fail: S.fail, day: S.day, cls: S.cls.id, log: S.log.length, bubbles: S.bubbles.length, st: S.st };
    S = keep;
    return out;
  };
})();
