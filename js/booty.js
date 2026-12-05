/* BOOTY OR BUST! (booty.html): the pirate game show, drawn on one canvas.
   Style test: a scripted cut of Hull Hopper.  The course and the sky are a pure function of world time, so a
   replay is the same world drawn again at another time, speed, and camera.  The sky is drawn in depth layers
   (the parallax).  Everything is drawn by code except the actors: a contestant with art is a cutout puppet
   (js/booty-puppet.js), and one without is the code-drawn pirate below.  Three hosts call the show: their lines
   are mp3 clips, timed by `booty.script`, with subtitles and a mouth that moves with the voice (js/booty-voice.js).
   booty.html?actor=<name> runs the rehearsal: one actor goes through every move.
   booty.html?cast=1 shows the cast card: every actor side by side.
   Numbers: `booty` in js/config.js.  Words: js/booty-content.js. */
(function () {
  'use strict';
  var OMS = window.OMS, B = OMS.CONFIG.booty, C = OMS.BOOTY, ST = OMS.CONFIG.stage, PUP = OMS.PUPPET, VOICE = OMS.BOOTY_VOICE || { rate: 20, clips: {} };
  var W = ST.width, H = ST.height, TAU = Math.PI * 2;
  var cv = document.getElementById('show'), g = cv.getContext('2d');
  var FONT = '"Dela Gothic One","Arial Black","DejaVu Sans",sans-serif';
  var INK = '#170b2e', YEL = '#ffe500', RED = '#ff2d2d', PINK = '#ff3fa4', CYAN = '#2fe6ff', WHITE = '#ffffff';

  // ---------- small helpers ----------
  function makeRng(seed) {   // mulberry32
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function ease(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }
  function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
  function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

  var q = new URLSearchParams(location.search);
  var REH = PUP.actors[q.get('actor')] ? B.rehearsal : null;   // booty.html?actor=<name>: the rehearsal
  var CAST = !REH && q.has('cast');                            // booty.html?cast=1: the cast card
  // The entrance a run uses: its own, or the one its actor is cast with.
  function swaggerOf(run, actor) { var n = run.swagger || B.casting[actor || run.actor]; return B.swagger[n] && B.swagger[n].seconds ? n : null; }
  var RUNS = B.runs, REH_SWAGGER = null;
  if (REH) {   // the rehearsal's own runs.  Run one starts with the actor's entrance, however long it is
    RUNS = REH.runs.map(function (r) { var c = {}; for (var k in r) c[k] = r[k]; return c; });
    REH_SWAGGER = swaggerOf(RUNS[0], q.get('actor'));
    RUNS[0].t0 = RUNS[0].from + 0.4 + (REH_SWAGGER ? B.swagger[REH_SWAGGER].seconds : 0.6);
  }

  // ---------- the show clock ----------
  function tipWorld(r) { return r.t0 + (r.stopAt - 1) * (r.hop + r.pause) + r.hop; }   // world time a goon lands on the last plate they reach
  function fallWorldTime() { return tipWorld(RUNS[0]) + RUNS[0].wobble; }
  var L1 = B.live1, T = {}, FALL_W = fallWorldTime(), FREEZE_W = FALL_W - L1.freezeBefore;
  var WIN_W = RUNS[1].t0 + B.plates * (RUNS[1].hop + RUNS[1].pause) + RUNS[1].hop + 0.25;   // world time the winner is home
  var DRIFT_W = tipWorld(RUNS[2]) + RUNS[2].pause;                                          // world time the drifter lets go
  T.booth = B.introSeconds;
  T.event = T.booth + B.boothSeconds;
  T.live1 = T.event + B.eventSeconds;
  T.freeze = T.live1 + (FREEZE_W - RUNS[0].from);
  T.unfreeze = T.freeze + L1.freezeSeconds;
  T.fall = T.unfreeze + L1.freezeBefore;
  T.replay = T.fall + L1.bustSeconds;
  T.takes = []; var acc = T.replay;
  B.replays.forEach(function (r) { T.takes.push(acc); acc += (r.to - r.from) / r.speed; });
  T.live2 = acc;
  T.live3 = T.live2 + B.live2.seconds;
  T.end = T.live3 + B.live3.seconds;
  T.loop = T.end + B.endSeconds;
  // The moments the hosts' lines hang on, and the lines with their show times.
  var MOMENT = { intro: 0, booth: T.booth, event: T.event, live1: T.live1, tip: T.live1 + (tipWorld(RUNS[0]) - RUNS[0].from), fall: T.fall,
                 win: T.live2 + (WIN_W - RUNS[1].from), live3: T.live3, drift: T.live3 + (DRIFT_W - RUNS[2].from), end: T.end };
  var LINES = B.script.map(function (s) {
    var clip = VOICE.clips[s.line] || {}, L = C.lines[s.line] || {};
    return { line: s.line, who: L.who, at: MOMENT[s.on] + s.at, seconds: clip.seconds || 0, mouth: clip.mouth || '', cues: s.cues, say: L.say || [], faces: L.faces, react: L.react || {}, hand: L.hand || [] };
  }).filter(function (l) { return B.hosts[l.who]; }).sort(function (a, b) { return a.at - b.at; });
  window.OMS_BOOTY_SCRIPT = LINES.map(function (l) { return { file: l.line, at: l.at, seconds: l.seconds }; });
  window.OMS_BOOTY_CLOCK = T;
  // The rehearsal's clock: one shot after another, then the card with every face.
  var RT = { starts: [], faces: 0, loop: 0 }, SHOTS = [];
  if (REH) {
    SHOTS = REH.shots.map(function (s) {   // shot times are seconds after the run's first hop.  The entrance shot runs from the start of the entrance
      var r = RUNS[s.run], c = {}; for (var k in s) c[k] = s[k];
      if (s.move === 'enter') { c.from = r.from + 0.25; c.to = r.t0; } else { c.from = r.t0 + s.from; c.to = r.t0 + s.to; }
      return c;
    });
    SHOTS.forEach(function (s) { RT.starts.push(RT.faces); RT.faces += (s.to - s.from) / (s.speed || 1); });
    RT.loop = RT.faces + PUP.actors[q.get('actor')].faces.length * REH.faceSeconds;
  }
  var LOOP = REH ? RT.loop : CAST ? B.castCard.seconds * B.castCard.moves.length : T.loop;
  window.OMS_BOOTY_LOOP_SECONDS = LOOP;

  // ---------- contestants: built from random parts ----------
  var SKIN = ['#f2c9a0', '#d9a066', '#a8744a', '#7a4e33', '#f7dcc0', '#9fd88a', '#8fb8e8'];
  var SUIT = ['#e84a4a', '#3d8fe0', '#f0a030', '#8a55d8', '#30b58a', '#e05a9c', '#6b7a8a'];
  var HAT = ['bandana', 'tricorn', 'bubble', 'mohawk', 'horns'];
  var rng0 = makeRng(B.seed), namesLeft = C.names.slice(), hatsLeft = HAT.slice();
  var goons = B.runs.map(function (run, i) {
    var n = namesLeft.splice(Math.floor(rng0() * namesLeft.length), 1)[0];
    return { run: run, name: n, num: 11 + i * 30 + Math.floor(rng0() * 29), skin: pick(rng0, SKIN), suit: pick(rng0, SUIT),
             hat: hatsLeft.splice(Math.floor(rng0() * hatsLeft.length), 1)[0], hatColor: pick(rng0, SUIT),
             patch: rng0() < 0.45, beard: rng0() < 0.4, tall: 0.9 + rng0() * 0.25 };
  });
  // A run with an actor is played by that cutout puppet, under the actor's own name.
  goons.forEach(function (G) { var A = PUP.actors[G.run.actor]; if (A) { G.actor = G.run.actor; G.name = A.name; } });
  if (REH) goons = RUNS.map(function (run, i) { var G = {}; for (var k in goons[i]) G[k] = goons[i][k]; G.run = run; G.actor = q.get('actor'); G.name = PUP.actors[G.actor].name; return G; });
  // The hosts, by actor, and the contestants with art: the title card lines them up in casting order.
  var HOST_OF = {}; Object.keys(B.hosts).forEach(function (id) { HOST_OF[B.hosts[id].actor] = id; });
  var LINEUP = Object.keys(B.casting).filter(function (n) { return PUP.actors[n]; });
  Object.keys(PUP.actors).forEach(function (n) { if (!HOST_OF[n] && LINEUP.indexOf(n) < 0) LINEUP.push(n); });
  var fan = { skin: SKIN[1], suit: SUIT[4], hat: 'bandana', hatColor: RED, patch: true, beard: true, tall: 1, num: 0 };

  // ---------- the course ----------
  var P = B.plates, GAP = (W - 2 * B.deckWidth) / P;
  function plateX(i) { return B.deckWidth + (i + 0.5) * GAP; }
  function plateY(i, wt) { return B.deckY + Math.sin(wt * 1.3 + i * 1.7) * B.plateBob; }
  function stop(n, wt) {
    if (n <= 0) return { x: B.deckWidth - 80, y: B.deckY };
    if (n > P) return { x: W - B.deckWidth + 100, y: B.deckY };
    return { x: plateX(n - 1), y: plateY(n - 1, wt) };
  }
  function lean(run, v) {   // the wobble on the doomed plate: grows, then tips right
    var p = v / run.wobble;
    return Math.sin(v * 8.5) * 0.09 * (1 + p * 2.2) * (1 - ease((p - 0.82) / 0.18)) + ease((p - 0.8) / 0.2) * 0.62;
  }
  function plateTilt(i, wt) {
    var run = RUNS[0];
    if (i !== run.stopAt - 1) return 0;
    var v = wt - (run.t0 + (run.stopAt - 1) * (run.hop + run.pause) + run.hop);
    if (v < 0) return 0;
    if (v < run.wobble) return lean(run, v) * 0.7;
    var a = v - run.wobble;
    return 0.45 * Math.exp(-a * 2.2) * Math.cos(a * 9);
  }

  // Where a goon is at world time wt, and what face they wear.
  function goonAt(G, wt) {
    var r = G.run, u = wt - r.t0, step = r.hop + r.pause;
    var last = r.fate === 'win' ? P + 1 : r.stopAt;
    // act, p, swagger, and e tell a cutout puppet more about the moment than the code-drawn pirate needs: see act() in js/booty-puppet.js
    var o = { x: 0, y: 0, rot: 0, sc: 1, air: 0, land: 9, face: 'grin', arms: 'swing', gone: false, act: 'stand', p: 0 };
    if (u < 0) {
      var s0 = stop(0, wt), name = swaggerOf(r, G.actor), E = name && B.swagger[name];
      o.x = s0.x; o.y = s0.y;
      if (E && r.t0 - r.from >= E.seconds) {   // the entrance: on the way in, then whatever the swagger does at the mark
        var e = u + E.seconds;                 // seconds into the entrance
        if (e < 0) { o.x -= E.from; o.gone = true; return o; }   // not on yet
        o.act = 'enter'; o.swagger = name; o.e = e;
        if (e < E.moveSeconds) {               // o.p: 0 to 1 on the way in, then 1 to 2 at the mark
          var pr = e / E.moveSeconds, sn = pr * E.steps, sk = Math.floor(sn);
          o.p = pr; o.x -= E.from * (1 - (E.steps ? (sk + ease((sn - sk) / 0.7)) / E.steps : pr));
        } else o.p = 1 + (e - E.moveSeconds) / (E.seconds - E.moveSeconds);
        return o;
      }
      o.act = 'wait'; o.y -= Math.abs(Math.sin(wt * 7)) * 10; return o;
    }
    var n = Math.floor(u / step), f = u - n * step;
    if (n < last) {
      var a = stop(n, wt), b = stop(n + 1, wt);
      if (f < r.hop) { var p = f / r.hop; o.x = lerp(a.x, b.x, p); o.y = lerp(a.y, b.y, p) - B.hopArc * 4 * p * (1 - p); o.air = 1; o.arms = 'up'; o.act = 'hop'; o.p = p; }
      else { o.x = b.x; o.y = b.y; o.land = f - r.hop; }
      return o;
    }
    var v = u - ((last - 1) * step + r.hop), at = stop(last, wt);
    o.x = at.x; o.y = at.y; o.land = v;
    if (r.fate === 'fall') {
      if (v < r.wobble) {
        o.rot = lean(r, v); o.face = v / r.wobble < 0.45 ? 'worry' : 'panic'; o.arms = 'flail'; o.act = 'teeter'; o.p = v / r.wobble;
        o.x += Math.sin(o.rot) * 30;
      } else {
        var d = v - r.wobble; o.rot = 0.62 + d * 7; o.x += 18 + d * 150; o.y += 0.5 * B.gravity * d * d - 60 * d;
        o.face = 'scream'; o.arms = 'flail'; o.air = 1; o.gone = o.y > H + 400; o.act = 'fall'; o.p = d;
      }
    } else if (r.fate === 'win') {
      if (v > 0.25) {
        var j = (v - 0.25) * 7.5 / Math.PI, jn = Math.floor(j), every = B.puppet.spinEvery;   // j counts the victory jumps
        o.y -= Math.abs(Math.sin(j * Math.PI)) * 70; o.face = 'joy'; o.arms = 'up'; o.air = 0.5; o.act = 'cheer';
        if (jn % every === every - 1) o.spin = j - jn;
      }
    } else {
      if (v > r.pause) {
        var w = v - r.pause; o.x += r.driftX * w + 40 * Math.min(w, 0.4); o.y -= r.driftY * w + 60 * Math.min(w, 0.4);
        o.rot = w * 0.85; o.sc = 1 / (1 + w * 0.2); o.air = 1; o.arms = w < 1.1 ? 'up' : 'wave'; o.face = w < 1.1 ? 'grin' : 'blank'; o.act = 'float'; o.p = w;
      }
    }
    return o;
  }

  // ---------- drawing: one chibi pirate.  Feet at 0,0, about 150 px tall. ----------
  function outline(fill) { g.fillStyle = fill; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  function face(kind, t) {
    g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round';
    function eye(x, big) {
      if (kind === 'joy') { g.lineWidth = 5; g.beginPath(); g.arc(x, -96, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
      if (big) { g.beginPath(); g.arc(x, -98, 13, 0, TAU); g.fillStyle = WHITE; g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + Math.sin(t * 31 + x) * 3, -98 + Math.cos(t * 27) * 3, 3.5, 0, TAU); g.fill(); return; }
      if (kind === 'blank') { g.beginPath(); g.arc(x, -96, 4, 0, TAU); g.fill(); return; }
      g.beginPath(); g.ellipse(x, -96, 6, 9, 0, 0, TAU); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.arc(x + 2, -100, 2.5, 0, TAU); g.fill(); g.fillStyle = INK;
    }
    var big = kind === 'panic' || kind === 'scream';
    eye(-15, big); eye(17, big);
    g.lineWidth = 4;
    if (kind === 'grin') { g.beginPath(); g.arc(1, -82, 12, 0.15, Math.PI - 0.15); g.closePath(); g.fillStyle = '#7a1f2b'; g.fill(); g.stroke(); }
    else if (kind === 'joy') { g.beginPath(); g.arc(1, -84, 16, 0, Math.PI); g.closePath(); g.fillStyle = '#7a1f2b'; g.fill(); g.stroke(); }
    else if (kind === 'worry') { g.beginPath(); g.moveTo(-12, -76); g.quadraticCurveTo(-6, -82, 0, -76); g.quadraticCurveTo(6, -70, 12, -76); g.stroke(); }
    else if (kind === 'blank') { g.beginPath(); g.moveTo(-8, -78); g.lineTo(10, -78); g.stroke(); }
    else { g.beginPath(); g.ellipse(1, -74, kind === 'scream' ? 13 : 9, kind === 'scream' ? 17 : 10, 0, 0, TAU); g.fillStyle = '#7a1f2b'; g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(1, -66, 7, 5, 0, 0, TAU); g.fill(); }
    if (kind === 'worry' || kind === 'panic') { g.fillStyle = CYAN; g.beginPath(); g.moveTo(34, -122); g.quadraticCurveTo(44, -106, 34, -102); g.quadraticCurveTo(24, -106, 34, -122); g.fill(); g.lineWidth = 2.5; g.stroke(); }
  }
  function hat(G) {
    var c = G.hatColor;
    if (G.hat === 'bandana') { g.beginPath(); g.arc(0, -100, 42, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(0, -128, -42, -103); outline(c); g.beginPath(); g.moveTo(-40, -108); g.lineTo(-66, -96); g.lineTo(-58, -116); g.closePath(); outline(c); }
    else if (G.hat === 'tricorn') { g.beginPath(); g.moveTo(-60, -116); g.quadraticCurveTo(0, -136, 60, -116); g.quadraticCurveTo(34, -170, 0, -150); g.quadraticCurveTo(-34, -170, -60, -116); outline('#2b2540'); g.fillStyle = WHITE; g.beginPath(); g.arc(0, -134, 7, 0, TAU); g.fill(); }
    else if (G.hat === 'bubble') { g.beginPath(); g.arc(0, -96, 54, 0, TAU); g.fillStyle = 'rgba(160,230,255,.22)'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.beginPath(); g.arc(0, -96, 44, Math.PI * 1.15, Math.PI * 1.4); g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(30, -141); g.lineTo(40, -166); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(40, -168, 6, 0, TAU); g.fill(); g.stroke(); }
    else if (G.hat === 'mohawk') { g.beginPath(); g.moveTo(-26, -130); for (var i = 0; i < 5; i++) { g.lineTo(-20 + i * 11, -166 + (i % 2) * 6); g.lineTo(-14 + i * 11, -134); } g.closePath(); outline(c); }
    else { g.beginPath(); g.arc(0, -104, 43, Math.PI, TAU); g.closePath(); outline('#9aa3b5'); [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(s * 34, -128); g.quadraticCurveTo(s * 66, -134, s * 62, -166); g.quadraticCurveTo(s * 46, -146, s * 26, -140); g.closePath(); outline('#f4ecd8'); }); }
  }
  function isPuppet(G) { return !!G.actor && PUP.ready(G.actor); }
  function tallOf(G) { return isPuppet(G) ? PUP.actors[G.actor].tall : 150 * G.tall; }   // px tall, before chibiScale
  function midOf(G) { return isPuppet(G) ? tallOf(G) * B.chibiScale * 0.46 : 95; }       // px from the feet up to the middle, where the cameras aim
  function chibi(G, o, t) {
    if (isPuppet(G)) { g.save(); g.translate(o.x, o.y); PUP.draw(g, G.actor, PUP.act(o, t), B.chibiScale * (o.sc || 1)); g.restore(); return; }
    var k = B.chibiScale * (o.sc || 1) * G.tall;
    var sq = o.air ? 1.06 : 1 - 0.24 * Math.exp(-o.land * 13) * Math.cos(o.land * 22);
    g.save();
    g.translate(o.x, o.y); g.scale(k, k);
    g.translate(0, -62); g.rotate(o.rot); g.translate(0, 62);
    g.scale(2 - sq, sq);
    // legs
    var tuck = o.air ? 8 : 0;
    [-13, 13].forEach(function (x, i) { rr(x - 9, -22 + tuck, 18, 22 - tuck, 6); outline('#2b2540'); });
    // arms
    var aa = o.arms === 'flail' ? [Math.sin(t * 26) * 1.2 - 1.9, Math.cos(t * 23) * 1.2 - 1.2] : o.arms === 'up' ? [-2.3, -0.85] : o.arms === 'wave' ? [2.4, -1.2 + Math.sin(t * 6) * 0.5] : [2.2 + Math.sin(t * 9) * 0.3, 0.9 - Math.sin(t * 9) * 0.3];
    [[-24, aa[0]], [24, aa[1]]].forEach(function (a) { g.save(); g.translate(a[0], -50); g.rotate(a[1]); rr(-7, -7, 34, 14, 7); outline(G.suit); g.beginPath(); g.arc(30, 0, 8, 0, TAU); outline(G.skin); g.restore(); });
    // body and bib
    rr(-27, -64, 54, 46, 16); outline(G.suit);
    if (G.num) { rr(-16, -56, 32, 26, 4); outline(WHITE); g.fillStyle = INK; g.font = '18px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(G.num, 0, -42); }
    // head
    g.beginPath(); g.arc(0, -98, 42, 0, TAU); outline(G.skin);
    if (G.beard) { g.beginPath(); g.arc(0, -98, 42, 0.25, Math.PI - 0.25); g.quadraticCurveTo(0, -66, 40.7, -87.6); outline('#5a3a22'); }
    face(o.face, t);
    if (G.patch) { g.fillStyle = INK; g.beginPath(); g.ellipse(-15, -96, 12, 13, 0, 0, TAU); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -112); g.lineTo(38, -84); g.stroke(); }
    hat(G);
    g.restore();
  }
  function nameTag(G, o) {
    if (o.gone) return;
    var k = clamp(o.sc || 1, 0.5, 1), y = o.y - (isPuppet(G) ? tallOf(G) + 38 : 205) * k * B.chibiScale, name = G.name;
    g.save(); g.translate(o.x, y); g.scale(k, k);
    g.font = '24px ' + FONT; var w = g.measureText(name).width + 74;
    rr(-w / 2, -22, w, 44, 10); g.fillStyle = WHITE; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    rr(-w / 2, -22, 50, 44, [10, 0, 0, 10]); g.fillStyle = G.suit; g.fill(); g.stroke();
    g.fillStyle = WHITE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(G.num, -w / 2 + 25, 2);
    g.fillStyle = INK; g.textAlign = 'left'; g.fillText(name, -w / 2 + 60, 2);
    g.beginPath(); g.moveTo(-10, 22); g.lineTo(0, 38); g.lineTo(10, 22); g.fillStyle = WHITE; g.fill();
    g.restore();
  }

  // ---------- drawing: the sky ----------
  // The arena floats over a gas giant's cloud sea at dusk.  Every piece of sky sits at a depth: 0 = fixed to the
  // screen, 1 = the course, more than 1 = in front of the course.  Far pieces move and grow less than the course
  // when the camera moves and zooms.  That difference is the parallax.  The sky runs on world time, like the
  // course, so a replay shows the same clouds in the same place.
  var S = B.sky, HORIZON = S.bands[0].y + 30;
  var SKY_X = S.spare[0], SKY_Y = S.spare[1];   // spare sky past the screen edges, so a tilted camera never sees the end of it
  function mix(a, b, p) {   // blend two '#rrggbb' colours
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = 0;
    for (var s = 16; s >= 0; s -= 8) o = o * 256 + Math.round(lerp((x >> s) & 255, (y >> s) & 255, p));
    return '#' + ('00000' + o.toString(16)).slice(-6);
  }
  function clear(c) { var v = parseInt(c.slice(1), 16); return 'rgba(' + (v >> 16) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',0)'; }   // the same colour, see-through
  function mix3(list, p) { p = clamp(p, 0, 1) * (list.length - 1); var i = Math.min(Math.floor(p), list.length - 2); return mix(list[i], list[i + 1], p - i); }
  function wrapX(x, mid) { var w = S.cloudWrap; return mid - w / 2 + (((x - mid + w / 2) % w) + w) % w; }   // drifting things come around again
  function glowDot(rgb) {   // a soft round glow, as a small image
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.4, 'rgba(' + rgb + ',.4)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return c;
  }
  var GLOW = glowDot('255,255,255'), GLOW_RED = glowDot('255,96,136'), GLOW_GOLD = glowDot('255,214,110');
  // The sky's fixed pieces are painted once, onto images of their own, and then only copied to the screen.
  // sc: how many image pixels per px, so a piece the camera zooms in on stays sharp.
  function paint(w, h, sc, fn) {
    var c = document.createElement('canvas'), keep = g; c.width = Math.ceil(w * sc); c.height = Math.ceil(h * sc);
    g = c.getContext('2d'); g.scale(sc, sc); fn(); g = keep; return c;
  }

  // One depth layer.  draw gets the box of the layer that can show on screen.
  function layer(cam, t, d, draw) {
    var sh = shakeAt(t), k = Math.min(d, 1.2), z = 1 + (cam.zoom - 1) * d, r = cam.rot || 0;
    var cx = W / 2 + (cam.cx - W / 2) * d, cy = H / 2 + (cam.cy - H / 2) * d, co = Math.abs(Math.cos(r)), si = Math.abs(Math.sin(r));
    var hw = (W / 2 * co + H / 2 * si + 60) / z, hh = (W / 2 * si + H / 2 * co + 60) / z;
    g.save(); g.translate(W / 2 + sh[0] * k, H / 2 + sh[1] * k); g.rotate(r); g.scale(z, z); g.translate(-cx, -cy);
    draw({ x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh });
    g.restore();
  }

  // The far sky, painted once: dusk, stars, the planet's ring, the sun under the horizon, two moons.
  var deep = (function () {
    var c = document.createElement('canvas'); c.width = W + SKY_X * 2; c.height = H + SKY_Y * 2;
    var x = c.getContext('2d'), r = makeRng(B.seed + 7), top = -SKY_Y, span = HORIZON - top, i;
    x.translate(SKY_X, SKY_Y);   // from here on, 0,0 is the top left of the screen
    var gr = x.createLinearGradient(0, top, 0, HORIZON);
    [[top, '#070418'], [0, '#0e072e'], [HORIZON * 0.32, '#1f0f57'], [HORIZON * 0.6, '#46197f'], [HORIZON * 0.8, '#8c2f95'], [HORIZON * 0.93, '#e2589b'], [HORIZON, '#ffab7a']]
      .forEach(function (s) { gr.addColorStop((s[0] - top) / span, s[1]); });
    x.fillStyle = gr; x.fillRect(-SKY_X, top, c.width, c.height);
    [[W * 0.18, HORIZON * 0.3, 560, '255,63,164', 0.13], [W * 0.8, HORIZON * 0.36, 640, '47,230,255', 0.09]].forEach(function (n) {   // two faint colour clouds
      var rg = x.createRadialGradient(n[0], n[1], 0, n[0], n[1], n[2]); rg.addColorStop(0, 'rgba(' + n[3] + ',' + n[4] + ')'); rg.addColorStop(1, 'rgba(' + n[3] + ',0)');
      x.fillStyle = rg; x.fillRect(-SKY_X, top, c.width, c.height);
    });
    for (i = 0; i < S.stars; i++) {   // stars thin out toward the glow at the horizon
      var sx = -SKY_X + r() * c.width, sy = top + Math.pow(r(), 1.5) * (span - 120), sz = 0.8 + r() * r() * 2.6, tint = r();
      x.globalAlpha = (0.3 + 0.7 * r()) * clamp((HORIZON - 160 - sy) / 380, 0, 1); x.fillStyle = tint < 0.12 ? YEL : tint < 0.2 ? CYAN : WHITE; x.fillRect(sx, sy, sz, sz);
    }
    x.globalAlpha = 1;
    [[0, 5, 0.24], [16, 20, 0.13], [36, 8, 0.3], [56, 34, 0.1], [88, 10, 0.22], [104, 4, 0.15]].forEach(function (q) {   // the ring: offset, width, strength
      x.beginPath(); x.moveTo(-SKY_X - 100, HORIZON * 0.86 + q[0]); x.quadraticCurveTo(W * 0.36, HORIZON * 0.16 + q[0], W + SKY_X + 100, q[0] - HORIZON * 0.05);
      x.lineWidth = q[1]; x.strokeStyle = 'rgba(255,214,235,' + q[2] + ')'; x.stroke();
    });
    var sun = x.createRadialGradient(W * 0.3, HORIZON + 30, 0, W * 0.3, HORIZON + 30, 780);
    sun.addColorStop(0, 'rgba(255,230,160,.9)'); sun.addColorStop(0.3, 'rgba(255,165,120,.42)'); sun.addColorStop(1, 'rgba(255,110,160,0)');
    x.fillStyle = sun; x.fillRect(-SKY_X, top, c.width, c.height);
    [[W * 0.6, HORIZON * 0.24, 62], [W * 0.27, HORIZON * 0.13, 20]].forEach(function (m) {   // moons, lit from the sun's side
      var halo = x.createRadialGradient(m[0], m[1], m[2] * 0.8, m[0], m[1], m[2] * 2.6); halo.addColorStop(0, 'rgba(255,225,235,.22)'); halo.addColorStop(1, 'rgba(255,225,235,0)');
      x.fillStyle = halo; x.beginPath(); x.arc(m[0], m[1], m[2] * 2.6, 0, TAU); x.fill();
      x.save(); x.beginPath(); x.arc(m[0], m[1], m[2], 0, TAU); x.fillStyle = '#ffe9dc'; x.fill(); x.clip();
      x.beginPath(); x.arc(m[0] + m[2] * 0.46, m[1] - m[2] * 0.34, m[2] * 1.04, 0, TAU); x.fillStyle = 'rgba(38,18,92,.94)'; x.fill(); x.restore();
    });
    return c;
  })();
  var twinkles = (function () { var r = makeRng(B.seed + 9), a = []; for (var i = 0; i < S.twinkles; i++) a.push([r() * (W + SKY_X * 2) - SKY_X, -SKY_Y + Math.pow(r(), 1.4) * (HORIZON - 220 + SKY_Y), 2.5 + r() * 4.5, r()]); return a; })();
  // Turning that big image on every frame is slow on a machine with no graphics card.  The replay tilts are known
  // ahead of time, so each tilt gets its own copy of the far sky, turned once.
  var FAR_X = Math.ceil((W / 2 + S.overscan) * S.depth), FAR_Y = Math.ceil(H / 2 * S.depth);   // the most the far sky ever slides
  var FAR_PAD = Math.ceil(Math.sqrt(FAR_X * FAR_X + FAR_Y * FAR_Y)) + 2, turned = {};
  B.replays.forEach(function (R) {
    var rot = R.tilt * Math.PI / 180; if (!rot || turned[rot]) return;
    turned[rot] = paint(W + FAR_PAD * 2, H + FAR_PAD * 2, 1, function () { g.translate(FAR_PAD + W / 2, FAR_PAD + H / 2); g.rotate(rot); g.translate(-W / 2, -H / 2); g.drawImage(deep, -SKY_X, -SKY_Y); });
  });
  function farSky(cam, wt) {   // so far away that it never grows; it only slides a little, in whole pixels
    var x = Math.round(clamp((W / 2 - cam.cx) * S.depth, -FAR_X, FAR_X)), y = Math.round(clamp((H / 2 - cam.cy) * S.depth, -FAR_Y, FAR_Y));
    var r = cam.rot || 0, pre = turned[r], co = Math.cos(r), si = Math.sin(r);
    g.save();
    if (pre) g.drawImage(pre, Math.round(x * co - y * si) - FAR_PAD, Math.round(x * si + y * co) - FAR_PAD);
    if (r) { g.translate(W / 2, H / 2); g.rotate(r); g.translate(-W / 2, -H / 2); }
    g.translate(x, y); if (!pre) g.drawImage(deep, -SKY_X, -SKY_Y);
    g.fillStyle = WHITE;
    for (var i = 0; i < twinkles.length; i++) {
      var s = twinkles[i], a = Math.sin(wt * (1.2 + s[3] * 2.6) + s[3] * 40); if (a <= 0) continue;
      var q = s[2] * (0.5 + 0.5 * a); g.globalAlpha = a * a; g.fillRect(s[0] - q, s[1] - 0.7, q * 2, 1.4); g.fillRect(s[0] - 0.7, s[1] - q, 1.4, q * 2);
    }
    g.globalAlpha = 1; g.restore();
  }

  // The cloud sea: banks of puffs, lighter and pinker far away, darker up close.
  var SHADE = ['#a04f9e', '#5c3190', '#1e1148'], BODY = ['#d477b4', '#8448a8', '#301c66'], LIGHT = ['#ffc2c8', '#cf7fc8', '#5e3a9a'];
  var banks = S.bands.map(function (b, i) {
    var r = makeRng(B.seed + 31 * (i + 1)), p = S.bands.length > 1 ? i / (S.bands.length - 1) : 1, puffs = [], x = 0, f1 = r() * TAU, f2 = r() * TAU;
    while (x < S.tile) {
      var rad = b.puff * (0.75 + r() * 0.6), hill = b.puff * (0.45 + 0.3 * Math.sin(x / S.tile * TAU * 3 + f1) + 0.15 * Math.sin(x / S.tile * TAU * 7 + f2));
      puffs.push([x, b.y + hill + rad, rad]); x += b.puff * (0.55 + r() * 0.5);
    }
    var K = { puffs: puffs, shade: mix3(SHADE, p), body: mix3(BODY, p), light: mix3(LIGHT, p), rim: mix(mix3(SHADE, p), INK, 0.4), rimW: 1.5 + 3.5 * p };
    // One strip, S.tile wide, that repeats.  It holds the puffs and the fade to the shadow colour; under it the bank is that one flat colour.
    K.sc = Math.min(2, 1 + b.depth * 1.2); K.top = b.y - K.rimW - 2; K.h = b.puff * S.fade + K.rimW + 2;
    K.img = paint(S.tile + 2, K.h, K.sc, function () {
      function rounds(dx, dy, k) { g.beginPath(); for (var c = -1; c <= 1; c++) puffs.forEach(function (q) { var rad = q[2] * k, px = q[0] + c * S.tile + q[2] * dx, py = q[1] + q[2] * dy; g.moveTo(px + rad, py); g.arc(px, py, rad, 0, TAU); }); }
      g.translate(0, -K.top);
      rounds(0, 0, 1); g.lineWidth = K.rimW * 2; g.strokeStyle = K.rim; g.stroke();   // the fill covers the inner half of this line
      rounds(0, 0, 1);
      g.moveTo(-S.tile, b.y + K.h + 9); for (var c = -1; c <= 1; c++) puffs.forEach(function (q) { g.lineTo(q[0] + c * S.tile, q[1]); }); g.lineTo(S.tile * 2, b.y + K.h + 9); g.closePath();
      var gr = g.createLinearGradient(0, b.y, 0, b.y + b.puff * S.fade); gr.addColorStop(0, K.body); gr.addColorStop(1, K.shade);
      g.fillStyle = gr; g.fill();
      var lit = g.createLinearGradient(0, b.y, 0, b.y + b.puff * S.crown); lit.addColorStop(0, K.light); lit.addColorStop(0.4, K.light); lit.addColorStop(1, clear(K.light));
      rounds(-0.2, -0.22, 0.7); g.fillStyle = lit; g.fill();   // lit crowns, on the sun's side; they fade out lower down
    });
    return K;
  });
  function bankTop(i, x, wt) {   // how high cloud bank i reaches at x
    var b = S.bands[i], u = (((x + wt * b.drift) % S.tile) + S.tile) % S.tile, top = 1e9;
    banks[i].puffs.forEach(function (q) { var dx = Math.abs(u - q[0]); dx = Math.min(dx, S.tile - dx); if (dx < q[2]) top = Math.min(top, q[1] - Math.sqrt(q[2] * q[2] - dx * dx)); });
    return top;
  }
  function bank(i, wt, v) {
    var b = S.bands[i], K = banks[i], off = wt * b.drift, w = K.img.width / K.sc, bottom = K.top + K.h - 1;
    if (K.top > v.y1) return;
    if (K.top + K.h > v.y0) for (var x = Math.floor((v.x0 + off) / S.tile) * S.tile - off; x < v.x1; x += S.tile) g.drawImage(K.img, x, K.top, w, K.img.height / K.sc);
    if (bottom < v.y1) { g.fillStyle = K.shade; g.fillRect(v.x0, Math.max(bottom, v.y0), v.x1 - v.x0, v.y1 - Math.max(bottom, v.y0)); }
  }
  function buoys(i, wt) {   // marker poles standing in bank i
    var b = S.bands[i], K = banks[i];
    S.buoys.forEach(function (q) {
      if (q[1] !== i) return;
      var h = q[2], w = h * 0.13, x = q[0], top = b.y - h + Math.sin(wt * 1.1 + x) * h * 0.03, seg = h / 5, on = Math.sin(wt * 3.2 + x) > 0.1;
      for (var j = 0; j < 9; j++) { g.fillStyle = j % 2 ? K.light : K.rim; g.fillRect(x - w / 2, top + j * seg, w, seg + 0.5); }
      g.fillStyle = K.rim; g.fillRect(x - w, top - w * 0.3, w * 2, w * 0.5);
      g.fillStyle = on ? '#ff6b8a' : K.rim; g.beginPath(); g.arc(x, top - w * 0.9, w * 0.8, 0, TAU); g.fill();
      if (on) { g.globalCompositeOperation = 'lighter'; g.drawImage(GLOW_RED, x - w * 5, top - w * 5.9, w * 10, w * 10); g.globalCompositeOperation = 'source-over'; }
    });
  }

  // Loose clouds in the upper sky: flat on the bottom, puffy on top.
  var CLOUD_BODY = ['#3a1e72', '#5f3096'], CLOUD_LIGHT = ['#63328c', '#c86ab7'];
  var clouds = S.clouds.map(function (c, i) {
    var r = makeRng(B.seed + 97 * (i + 1)), n = 5 + Math.floor(r() * 3), puffs = [], x = 0, lo = 1e9, hi = 0, p = clamp((c[3] - 0.1) / 0.3, 0, 1);
    for (var j = 0; j < n; j++) { var rad = 34 + (1 - Math.abs((j + 0.5) / n - 0.5) * 1.5) * 62 + r() * 14; puffs.push([x, rad]); lo = Math.min(lo, rad); hi = Math.max(hi, rad); if (j < n - 1) x += 50 + r() * 30; }
    var P0 = puffs[0], P1 = puffs[n - 1], foot = lo * 0.9, body = mix(CLOUD_BODY[0], CLOUD_BODY[1], p), K = { left: P0[1] + 6, w: x, up: hi * 2 + 6, sc: c[2] * 1.6 };
    function shape(dx, dy, k, base) {
      g.beginPath();
      puffs.forEach(function (q) { var rad = q[1] * k, px = q[0] + q[1] * dx, py = -q[1] + q[1] * dy; g.moveTo(px + rad, py); g.arc(px, py, rad, 0, TAU); });
      if (base) g.roundRect(P0[0] - P0[1] * 0.6, -foot, x + (P0[1] + P1[1]) * 0.6, foot, foot / 2);
    }
    K.img = paint(K.left + x + P1[1] + 6, K.up + 6, K.sc, function () {
      g.translate(K.left, K.up);
      shape(0, 0, 1, true); g.lineWidth = 4; g.strokeStyle = mix(body, INK, 0.4); g.stroke();
      shape(0, 0, 1, true); g.fillStyle = body; g.fill();
      shape(-0.2, -0.22, 0.7, false); g.fillStyle = mix(CLOUD_LIGHT[0], CLOUD_LIGHT[1], p); g.fill();
    });
    return K;
  });
  function cloud(i, wt, v) {
    var c = S.clouds[i], K = clouds[i], k = c[2] / K.sc;
    g.drawImage(K.img, wrapX(c[0] - wt * c[4], (v.x0 + v.x1) / 2) - (K.left + K.w / 2) * c[2], c[1] - K.up * c[2], K.img.width * k, K.img.height * k);
  }

  // Crowd ships: airships full of pirates who came to watch, with searchlights on the arena.
  var shipImg = paint(350, 232, 1.2, function () {   // 0,0 of the ship sits at 220,184 in this image
    g.translate(220, 184);
    g.strokeStyle = '#1c1045'; g.lineWidth = 5; g.beginPath(); g.moveTo(-64, -12); g.lineTo(-78, -44); g.moveTo(66, -12); g.lineTo(82, -44); g.stroke();   // ropes
    g.fillStyle = '#2b1860'; g.beginPath(); g.moveTo(-132, -88); g.lineTo(-204, -134); g.lineTo(-184, -88); g.lineTo(-204, -42); g.fill();   // tail fins
    g.beginPath(); g.ellipse(0, -88, 160, 56, 0, 0, TAU); g.fill();   // gas bag
    g.fillStyle = '#4a2a8c'; g.beginPath(); g.ellipse(-24, -104, 112, 30, -0.04, 0, TAU); g.fill();
    g.fillStyle = '#c2456e'; g.beginPath(); g.moveTo(0, -142); g.lineTo(0, -176); g.lineTo(44, -162); g.fill();   // pennant
    g.fillStyle = '#1c1045'; g.beginPath(); g.moveTo(-96, -14); g.lineTo(118, -14); g.lineTo(84, 34); g.lineTo(-70, 34); g.fill();   // hull
    g.fillStyle = '#ffd86b'; [-46, -10, 26, 62].forEach(function (px) { g.beginPath(); g.arc(px, 8, 6.5, 0, TAU); g.fill(); });   // lit portholes
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(GLOW_GOLD, -90, -36, 200, 90);
  });
  function ship(i, wt) {
    var q = S.ships[i];
    g.save(); g.translate(q[0], q[1] + Math.sin(wt * 0.9 + i * 2.1) * 6); g.scale(q[2] * q[4], q[2]);
    var a = -1.05 + Math.sin(wt * 0.5 + i * 1.7) * 0.22, L = 1700, beam = g.createLinearGradient(104, -16, 104 + Math.cos(a) * L, -16 + Math.sin(a) * L);
    beam.addColorStop(0, 'rgba(255,240,200,' + S.beamAlpha * 3 + ')'); beam.addColorStop(1, 'rgba(255,240,200,0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = beam;
    g.beginPath(); g.moveTo(104, -16); g.lineTo(104 + Math.cos(a - 0.055) * L, -16 + Math.sin(a - 0.055) * L); g.lineTo(104 + Math.cos(a + 0.055) * L, -16 + Math.sin(a + 0.055) * L); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.drawImage(shipImg, -220, -184, shipImg.width / 1.2, shipImg.height / 1.2);
    g.restore();
  }

  var wispImg = paint(950, 80, 1, function () { g.drawImage(GLOW, 115, 0, 700, 60); g.drawImage(GLOW, 345, 18, 450, 43); g.drawImage(GLOW, 0, 33, 400, 35); });   // half size: it is all blur
  function wisp(i, wt, v) {   // thin cloud that slides past in front of the camera
    var q = S.wisps[i];
    g.globalAlpha = S.wispAlpha; g.drawImage(wispImg, wrapX(q[0] - wt * q[3], (v.x0 + v.x1) / 2) - 950, q[1] - 80, 1900, 160); g.globalAlpha = 1;
  }

  // Where and when the falling goon goes into the clouds, and the puff it kicks up.
  var splash = (function () {
    var bi = -1; S.bands.forEach(function (b, i) { if (bi < 0 && b.depth >= 1) bi = i; });
    if (bi < 0) return null;
    for (var d = 0, w0 = fallWorldTime(); d < 3; d += 1 / 240) { var o = goonAt(goons[0], w0 + d), top = bankTop(bi, o.x, w0 + d); if (o.y - 70 > top) return { wt: w0 + d, x: o.x, y: top, band: bi }; }
    return null;
  })();
  function poof(wt) {
    if (!splash) return;
    var a = wt - splash.wt; if (a < 0 || a > S.poofSeconds) return;
    var p = a / S.poofSeconds, e = 1 - Math.pow(1 - p, 2.4), r = makeRng(77), K = banks[splash.band];
    g.globalAlpha = clamp((1 - p) * 1.7, 0, 1);
    for (var i = 0; i < 12; i++) {
      var ang = -Math.PI * (0.06 + 0.88 * r()), sp = 150 + r() * 330, rad = (22 + r() * 30) * (0.45 + e);
      var x = splash.x + Math.cos(ang) * sp * e, y = splash.y + 20 + Math.sin(ang) * sp * e * 0.8 + 70 * p * p;
      g.beginPath(); g.arc(x, y, rad, 0, TAU); g.lineWidth = K.rimW * 2; g.strokeStyle = K.rim; g.stroke(); g.fillStyle = K.light; g.fill();
      g.beginPath(); g.arc(x - rad * 0.2, y - rad * 0.22, rad * 0.62, 0, TAU); g.fillStyle = '#f6e3ff'; g.fill();
    }
    g.globalAlpha = 1;
  }

  // Everything in the sky, far to near.  The back pass draws what is behind the course, the front pass the rest.
  var skyParts = [];
  S.clouds.forEach(function (c, i) { skyParts.push({ d: c[3], draw: function (wt, v) { cloud(i, wt, v); } }); });
  S.ships.forEach(function (q, i) { skyParts.push({ d: q[3], draw: function (wt) { ship(i, wt); } }); });
  S.bands.forEach(function (b, i) { skyParts.push({ d: b.depth, draw: function (wt, v) { buoys(i, wt); bank(i, wt, v); if (splash && splash.band === i) poof(wt); } }); });
  S.wisps.forEach(function (q, i) { skyParts.push({ d: q[2], draw: function (wt, v) { wisp(i, wt, v); } }); });
  skyParts.sort(function (a, b) { return a.d - b.d; });
  function sky(cam, t, wt, front) {
    if (!front) farSky(cam, wt);
    skyParts.forEach(function (it) { if ((it.d >= 1) === front) layer(cam, t, it.d, function (v) { it.draw(wt, v); }); });
  }

  // ---------- drawing: the course ----------
  function hazard(x, y, w, h) {   // yellow and black stripes
    g.save(); rr(x, y, w, h, 4); g.clip(); g.fillStyle = YEL; g.fillRect(x, y, w, h); g.fillStyle = INK;
    for (var i = -h; i < w + h; i += 28) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + 14, y + h); g.lineTo(x + i + 14 + h, y); g.lineTo(x + i + h, y); g.fill(); }
    g.restore();
  }
  function deck(right, t) {
    var y = B.deckY, edge = right ? W - B.deckWidth : B.deckWidth, far = S.overscan + 420;   // the slab runs well past the edge of the screen
    var x = right ? edge : -far, w = B.deckWidth + far;
    rr(x, y, w, 520, 14); outline('#4a5368'); hazard(x + 6, y + 6, w - 12, 22);
    g.fillStyle = '#353c4f'; for (var i = 0; i * 62 + 114 < w; i++) { rr(right ? edge + 30 + i * 62 : edge - 124 - i * 62, y + 70, 40, 40, 8); g.fill(); }
    // mast and flag
    var mx = right ? W - 30 : 20;
    g.fillStyle = '#8a6a48'; rr(mx - 7, y - 330, 14, 332, 4); outline('#8a6a48');
    g.beginPath(); var wv = Math.sin(t * 4) * 8, dir = right ? -1 : 1;
    g.moveTo(mx, y - 326); g.quadraticCurveTo(mx + dir * 70, y - 336 + wv, mx + dir * 140, y - 318 - wv); g.lineTo(mx + dir * 140, y - 238 - wv); g.quadraticCurveTo(mx + dir * 70, y - 256 + wv, mx, y - 246); g.closePath();
    outline(right ? YEL : INK);
    g.font = '30px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = right ? INK : WHITE;
    g.fillText(right ? C.booty : C.start, mx + dir * 72, y - 284);
    if (right) chest(edge + 110, y, 0);
  }
  function chest(x, y, open) {
    g.save(); g.translate(x, y);
    rr(-48, -52, 96, 52, 6); outline('#9a5a2a'); g.fillStyle = YEL; g.fillRect(-48, -34, 96, 8); g.fillRect(-8, -52, 16, 52);
    g.save(); g.translate(-48, -52); g.rotate(-open * 1.1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(48, -46, 96, 0); g.closePath(); outline('#b56d33'); g.restore();
    g.restore();
  }
  function plate(i, wt) {
    var x = plateX(i), y = plateY(i, wt), w = B.plateWidth, h = B.plateHeight;
    g.save(); g.translate(x, y); g.rotate(plateTilt(i, wt));
    // thruster glow under the plate
    var fl = 26 + Math.sin(wt * 30 + i) * 6; g.fillStyle = 'rgba(47,230,255,.75)'; g.beginPath(); g.moveTo(-18, h); g.lineTo(0, h + fl); g.lineTo(18, h); g.fill();
    rr(-w / 2, 0, w, h, 8); outline('#7d879c'); hazard(-w / 2 + 6, 5, w - 12, 9);
    g.fillStyle = INK; [-w / 2 + 14, w / 2 - 14].forEach(function (rx) { g.beginPath(); g.arc(rx, h - 8, 3.5, 0, TAU); g.fill(); });
    g.restore();
  }
  function bunting(t) {
    var cols = [RED, YEL, CYAN, PINK, WHITE];
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(60, B.deckY - 326); g.quadraticCurveTo(W / 2, B.deckY - 190, W - 70, B.deckY - 326); g.stroke();
    for (var i = 1; i < 24; i++) { var p = i / 24, x = lerp(60, W - 70, p), y = B.deckY - 326 + 272 * p * (1 - p) * 1, s = Math.sin(t * 3 + i) * 3; g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.lineTo(x + s, y + 36); g.closePath(); g.fillStyle = cols[i % 5]; g.fill(); g.lineWidth = 3; g.stroke(); }
  }
  var noTags = false;   // the rehearsal's close camera leaves the name tags out
  function world(wt, t) {
    bunting(wt);
    deck(false, wt); deck(true, wt);
    // the void sign
    g.save(); g.translate(W / 2, B.deckY + 250); g.rotate(Math.sin(wt * 1.1) * 0.05); rr(-120, -44, 240, 88, 12); g.fillStyle = 'rgba(23,11,46,.8)'; g.fill(); g.lineWidth = 5; g.strokeStyle = RED; g.stroke();
    g.font = '50px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText('↓ ' + C.voidSign + ' ↓', 0, 4); g.restore();
    for (var i = 0; i < P; i++) plate(i, wt);
    goons.forEach(function (G) {
      if (wt < G.run.from || wt > G.run.to) return;
      var o = goonAt(G, wt);
      if (o.gone) return;
      chibi(G, o, wt); if (!noTags) nameTag(G, o);
    });
    // coins from the chest when run two wins
    var r2 = RUNS[1], wonAt = r2.t0 + P * (r2.hop + r2.pause) + r2.hop + 0.25, a = wt - wonAt;
    if (a > 0 && wt < r2.to) {
      var cr = makeRng(5), cx = W - B.deckWidth + 110;
      chest(cx, B.deckY, Math.min(1, a * 5));
      for (var c = 0; c < B.coins; c++) {
        var vx = (cr() - 0.5) * 620, vy = -700 - cr() * 700, d = a - cr() * 0.5;
        if (d < 0) continue;
        var x = cx + vx * d, y = B.deckY - 50 + vy * d + 900 * d * d;
        if (y > B.deckY + 600) continue;
        g.save(); g.translate(x, y); g.scale(Math.abs(Math.cos(d * 9 + c)), 1); g.beginPath(); g.arc(0, 0, 13, 0, TAU); outline(YEL); g.restore();
      }
    }
  }

  // ---------- drawing: telops and screen effects ----------
  // Thick outlined variety show text.  o: size, fill (colour or [top, bottom]), rot, skew, sc, align, edge, alpha.
  function telop(text, x, y, o) {
    var size = o.size || 120;
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.transform(1, 0, o.skew == null ? -0.14 : o.skew, 1, 0, 0); g.scale(o.sc || 1, o.sc || 1);
    g.globalAlpha = o.alpha == null ? 1 : o.alpha;
    g.font = size + 'px ' + FONT; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = size * 0.34; g.strokeText(text, size * 0.05, size * 0.07);
    g.strokeStyle = o.edge || WHITE; g.lineWidth = size * 0.2; g.strokeText(text, 0, 0);
    g.strokeStyle = INK; g.lineWidth = size * 0.07; g.strokeText(text, 0, 0);
    var f = o.fill || [YEL, RED];
    if (typeof f !== 'string') { var gr = g.createLinearGradient(0, -size * 0.5, 0, size * 0.5); gr.addColorStop(0.15, f[0]); gr.addColorStop(0.9, f[1]); f = gr; }
    g.fillStyle = f; g.fillText(text, 0, 0);
    g.restore();
  }
  // A telop that slams down: big and faint, then full size with a wobble.  age in seconds; returns false before it starts.
  function stamp(text, x, y, age, o) {
    if (age < 0) return false;
    var d = B.stampSeconds, p = age / d, sc = p < 1 ? lerp(3.4, 1, p * p) : 1 + 0.1 * Math.exp(-(age - d) * 12) * Math.cos((age - d) * 34);
    var q = {}; for (var k in o) q[k] = o[k];
    q.sc = (o.sc || 1) * sc; q.alpha = clamp(p * 1.6, 0, 1);
    telop(text, x, y, q); return true;
  }
  function burst(x, y, r, t, c1, c2, spikes) {   // the spiky star behind a big telop
    spikes = spikes || 18;
    g.save(); g.translate(x, y); g.rotate(t * 0.5);
    var rs = makeRng(spikes);
    g.beginPath(); for (var i = 0; i < spikes * 2; i++) { var a = i / (spikes * 2) * TAU, rad = i % 2 ? r * 0.62 : r * (0.85 + rs() * 0.3); g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } g.closePath();
    g.fillStyle = c1; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
    g.scale(0.72, 0.72); g.fillStyle = c2; g.fill();
    g.restore();
  }
  function sunburst(t, c1, c2, rays) {
    g.fillStyle = c1; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(t * 0.22); g.fillStyle = c2;
    for (var i = 0; i < rays; i++) { var a = i / rays * TAU, b = (i + 0.5) / rays * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 1400, Math.sin(a) * 1400); g.lineTo(Math.cos(b) * 1400, Math.sin(b) * 1400); g.fill(); }
    g.restore();
    var rg = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100); rg.addColorStop(0, 'rgba(255,255,255,.28)'); rg.addColorStop(1, 'rgba(23,11,46,.55)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    // halftone dots along the bottom
    g.fillStyle = 'rgba(23,11,46,.3)'; for (var y = 0; y < 9; y++) for (var x = 0; x < 49; x++) { g.beginPath(); g.arc(x * 40 + (y % 2) * 20, H - y * 34, 2 + (9 - y) * 1.6, 0, TAU); g.fill(); }
  }
  function speedLines(fx, fy, t, strength, col) {
    var r = makeRng(Math.floor(t * B.speedLineFps) + 3);
    g.fillStyle = col || 'rgba(255,255,255,.9)';
    for (var i = 0; i < B.speedLines; i++) {
      var a = r() * TAU, inner = 330 + r() * 260 - strength * 120, wdt = 0.012 + r() * 0.022;
      g.beginPath(); g.moveTo(fx + Math.cos(a) * inner, fy + Math.sin(a) * inner); g.lineTo(fx + Math.cos(a - wdt) * 2400, fy + Math.sin(a - wdt) * 2400); g.lineTo(fx + Math.cos(a + wdt) * 2400, fy + Math.sin(a + wdt) * 2400); g.fill();
    }
  }
  function skull(x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 9;
    [[-1, 1], [1, 1]].forEach(function (d) { g.save(); g.rotate(d[0] * 0.6); rr(-150, 30, 300, 26, 13); outline('#f4ecd8'); g.restore(); });
    g.beginPath(); g.arc(0, -10, 86, 0, TAU); outline('#f4ecd8'); rr(-46, 40, 92, 54, 12); outline('#f4ecd8');
    g.fillStyle = INK; [-32, 32].forEach(function (ex) { g.beginPath(); g.ellipse(ex, -8, 22, 26, 0, 0, TAU); g.fill(); });
    g.beginPath(); g.moveTo(0, 18); g.lineTo(-10, 38); g.lineTo(10, 38); g.fill();
    [-22, 0, 22].forEach(function (tx) { g.fillRect(tx - 2, 58, 4, 34); });
    g.restore();
  }

  // ---------- the hosts: who is talking, the booth cam, the subtitles ----------
  // Who is talking at show time t, or who spoke last.  level: how loud the voice is right now, 0 to 3.
  // line: the line being spoken, if one is.  last: the latest line.  a: seconds since it started.
  function speaker(t) {
    var last = null;
    for (var i = 0; i < LINES.length && t >= LINES[i].at; i++) last = LINES[i];
    if (!last) return { who: LINES.length ? LINES[0].who : Object.keys(B.hosts)[0], level: 0, line: null, last: null, a: 0 };
    var a = t - last.at, on = a < last.seconds;
    return { who: last.who, level: on ? +last.mouth.charAt(Math.floor(a * VOICE.rate)) || 0 : 0, line: on ? last : null, last: last, a: a };
  }
  function phrase(l, a) { var k = 0; l.cues.forEach(function (c, i) { if (a >= c) k = i; }); return k; }   // which subtitle of a line is up
  // What a host is doing: talking with the mouth following the voice, or listening with the face the line asks for.
  function hostAct(id, t, sp, i) {
    var Hh = B.hosts[id], talking = !!sp.line && sp.who === id, pair = (talking && sp.line.faces) || Hh.talk;
    var face = talking ? pair[sp.level >= B.mouthOpen ? 1 : 0] : (sp.line && sp.line.react[id]) || Hh.talk[0];
    return { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: 0, land: 9, act: 'host', talk: talking ? sp.level / 3 : 0, seed: i * 2.1, pface: face,
             gesture: talking ? sp.line.hand[phrase(sp.line, sp.a)] || '' : '' };
  }
  // The booth cam, bottom right: whoever is talking, or whoever spoke last.
  function boothCam(t, sp) {
    var wp = B.wipe, id = sp.who, Hh = B.hosts[id], G = { actor: Hh.actor };
    g.save(); g.beginPath(); g.arc(wp.x, wp.y, wp.r, 0, TAU); g.fillStyle = PINK; g.fill(); g.save(); g.clip();
    g.translate(wp.x, wp.y); g.rotate(t * 0.3); g.fillStyle = 'rgba(255,255,255,.28)'; for (var i = 0; i < 10; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 200, i / 10 * TAU, (i + 0.5) / 10 * TAU); g.fill(); }
    g.rotate(-t * 0.3);
    if (isPuppet(G)) { g.translate(0, wp.feet); g.scale(wp.size, wp.size); chibi(G, hostAct(id, t, sp, 0), t); }
    else { g.translate(0, 170); g.scale(1.25, 1.25); chibi(fan, { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: 0, land: 9, face: sp.line ? 'joy' : 'grin', arms: 'swing' }, t); }   // no art: one of the crew
    g.restore(); g.lineWidth = 9; g.strokeStyle = Hh.color; g.beginPath(); g.arc(wp.x, wp.y, wp.r, 0, TAU); g.stroke();   // the ring, in the colour of whoever is on
    g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(wp.x, wp.y, wp.r + 6, 0, TAU); g.stroke(); g.restore();
    telop(C.booth.hosts[id].name, wp.x, wp.y + wp.r + 2, { size: 26, fill: Hh.color, edge: INK, skew: 0 });
  }
  // ---------- the always-on corner graphics ----------
  function hud(t, score) {
    // show bug, top left
    g.save(); g.translate(40, 34); rr(0, 0, 250, 104, 16); g.fillStyle = RED; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore();
    telop(C.show[0] + ' ' + C.show[1], 165, 68, { size: 34, fill: [WHITE, YEL], skew: -0.1 });
    telop(C.show[2], 165, 110, { size: 44, fill: [YEL, '#ff9a00'], skew: -0.1 });
    // topic box, top right
    g.save(); g.translate(W - 560, 34); rr(0, 0, 520, 150, 16); g.fillStyle = 'rgba(23,11,46,.88)'; g.fill(); g.lineWidth = 6; g.strokeStyle = YEL; g.stroke();
    rr(14, 14, 92, 34, 8); g.fillStyle = RED; g.fill(); g.font = '22px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = WHITE; g.globalAlpha = 0.55 + 0.45 * (Math.sin(t * 6) > 0); g.fillText('● ' + C.live, 60, 32); g.globalAlpha = 1;
    g.fillStyle = YEL; g.textAlign = 'left'; g.font = '30px ' + FONT; g.fillText(C.eventName, 120, 33);
    g.fillStyle = WHITE; g.font = '23px ' + FONT; g.fillText(C.topic, 16, 76);
    g.font = '30px ' + FONT; g.fillStyle = YEL; g.fillText(C.booty + ' ' + score[0], 16, 120); g.fillStyle = '#ff6b6b'; g.fillText(C.bust + ' ' + score[1], 250, 120);
    g.restore();
    boothCam(t, speaker(t));
  }
  // The subtitles: what the host is saying, in the host's colour, under a name plate.  A long subtitle takes two lines.
  function wrap(text, width) {
    if (g.measureText(text).width <= width) return [text];
    var words = text.split(' '), best = null;
    for (var i = 1; i < words.length; i++) {
      var a = words.slice(0, i).join(' '), b2 = words.slice(i).join(' '), w = Math.max(g.measureText(a).width, g.measureText(b2).width);
      if (!best || w < best.w) best = { w: w, lines: [a, b2] };
    }
    return best ? best.lines : [text];
  }
  function caption(t, sp, mid) {   // mid: the middle of the subtitle, for a card with no booth cam in the corner
    sp = sp || speaker(t);
    var l = sp.last, K = B.caption, cx = mid || K.x; if (!l || sp.a >= l.seconds + K.tail) return;
    var k = phrase(l, sp.a), text = l.say[k]; if (!text) return;
    var Hh = B.hosts[l.who], name = C.booth.hosts[l.who].name, age = sp.a - l.cues[k];
    g.font = K.size + 'px ' + FONT;
    var lines = wrap(text, K.width), y0 = B.captionY - (lines.length - 1) * K.lineGap, wide0 = 0;
    lines.forEach(function (s) { wide0 = Math.max(wide0, g.measureText(s).width); });
    g.font = '24px ' + FONT; var nw = g.measureText(name).width + 34, nx = cx - wide0 / 2 - 6, ny = y0 - K.size * 0.5 - 46;
    g.save(); rr(nx, ny, nw, 38, 9); g.fillStyle = Hh.color; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, nx + nw / 2, ny + 21); g.restore();
    lines.forEach(function (s, i) { telop(s, cx, y0 + i * K.lineGap, { size: K.size, fill: Hh.color, edge: INK, skew: 0, sc: 1 + 0.1 * Math.exp(-age * 14) }); });
  }

  // ---------- camera ----------
  function shakeAt(t) {
    if (REH) return [0, 0];
    var ev = [[T.fall, B.shake.bust], [B.logoStampAt[0], B.shake.stamp], [B.logoStampAt[1], B.shake.stamp], [B.logoStampAt[2], B.shake.stamp * 1.6], [T.event + B.eventStampAt, B.shake.stamp * 1.4], [MOMENT.win + B.live2.bootyAfter, B.shake.stamp]];
    var x = 0, y = 0;
    ev.forEach(function (e) { var a = t - e[0]; if (a >= 0 && a < B.shake.seconds) { var k = e[1] * (1 - a / B.shake.seconds); x += Math.sin(a * 91) * k; y += Math.cos(a * 77) * k; } });
    return [x, y];
  }
  function withCamera(cam, t, draw) { layer(cam, t, 1, draw); }
  function toScreen(cam, x, y) {   // world point to screen point (ignores tilt and shake)
    return [W / 2 + (x - cam.cx) * cam.zoom, H / 2 + (y - cam.cy) * cam.zoom];
  }
  function keepIn(cam) {   // don't look too far past the ends of the course
    var hw = W / 2 / cam.zoom, ov = S.overscan; cam.cx = clamp(cam.cx, Math.min(hw - ov, W / 2), Math.max(W - hw + ov, W / 2)); return cam;
  }
  function wide(x, up) {   // the wide shot: glides a little with the goon at x, so the sky slides behind the course
    return keepIn({ cx: W / 2 + (x - W / 2) * S.follow, cy: H / 2 - (up || 0), zoom: S.wideZoom });
  }
  function enterCam(G, o, h) {   // the camera on an entrance: close on the start deck, then out to the wide shot for the first hop.  h: seconds to the first hop, below zero
    var near = keepIn({ cx: o.x + 80, cy: B.deckY - midOf(G) - 30, zoom: B.enterZoom }), far = wide(o.x), e = ease((h + 0.4) / 0.4);
    return { cx: lerp(near.cx, far.cx, e), cy: lerp(near.cy, far.cy, e), zoom: lerp(near.zoom, far.zoom, e) };
  }

  // ---------- the scenes ----------
  function introCard(t) {
    sunburst(t, '#ff3b2f', '#ff8a1f', 16);
    skull(W / 2, 390, 2.4 + Math.sin(t * 3) * 0.04);
    g.globalAlpha = 0.5; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    telop(C.network, W / 2, 84, { size: 42, fill: WHITE, edge: INK, skew: 0 });
    var s = B.logoStampAt;
    if (t > s[2]) burst(W / 2 + 150, 560, 400 + Math.sin(t * 9) * 14, t, YEL, WHITE, 20);
    stamp(C.show[0], W / 2 - 60, 270, t - s[0], { size: 230, fill: [YEL, '#ff9a00'], rot: -0.06 });
    stamp(C.show[1], W / 2 - 560, 530, t - s[1], { size: 116, fill: [WHITE, CYAN], rot: -0.1 });
    stamp(C.show[2], W / 2 + 150, 560, t - s[2], { size: 258, fill: ['#ff5a5a', '#c40018'], rot: -0.05 });
    // the contestants bouncing along the bottom: the whole cast when their art is in, or three goons and a fan
    var cast = LINEUP.filter(function (n) { return PUP.ready(n); }), Q = B.lineup;
    if (cast.length > 3) cast.forEach(function (n, i) {
      var hop = Math.abs(Math.sin(t * 5 + i * 1.3));
      g.save(); g.translate(Q[0] + i * Q[2] * 7 / Math.max(7, cast.length - 1), Q[1] - hop * 40); g.scale(Q[3], Q[3]);
      chibi({ actor: n }, { x: 0, y: 0, rot: Math.sin(t * 5 + i) * 0.1, sc: 1 / B.chibiScale, air: hop > 0.3 ? 1 : 0, land: 9, face: 'joy', arms: 'up', act: 'cheer' }, t + i * 0.37); g.restore();
    });
    else goons.concat([fan]).forEach(function (G, i) {
      var x = 300 + i * 440, hop = Math.abs(Math.sin(t * 5 + i * 1.3));
      g.save(); g.translate(x, Q[1] - hop * 60); g.scale(1.5, 1.5);
      chibi(G, { x: 0, y: 0, rot: Math.sin(t * 5 + i) * 0.12, sc: 1 / B.chibiScale, air: hop > 0.3 ? 1 : 0, land: 9, face: 'joy', arms: 'up' }, t); g.restore();
    });
    caption(t, null, W / 2);
  }
  // The host booth: the three hosts behind their desk.  Whoever is talking gets the starburst.
  function boothCard(t, a) {
    var K = B.booth, sp = speaker(t), ids = Object.keys(K.x);
    sunburst(t, '#a3167f', '#e0358f', 16);
    stamp(C.booth.title, W / 2, 104, a - 0.1, { size: 104, fill: [WHITE, YEL], rot: -0.02 });
    ids.forEach(function (id, i) {
      var Hh = B.hosts[id], G = { actor: Hh.actor }, talking = !!sp.line && sp.who === id, x = K.x[id];
      if (talking) burst(x, K.deskY - K.burst[0], K.burst[1] + Math.sin(t * 9) * 10, t, Hh.color, WHITE, 18);
      if (!isPuppet(G)) return;
      var o = hostAct(id, t, sp, i); o.flip = K.flip.indexOf(id) >= 0;
      g.save(); g.translate(x, K.feet); g.scale(K.size, K.size); chibi(G, o, t); g.restore();
    });
    rr(90, K.deskY, W - 180, 420, 26); outline('#4a5368'); hazard(98, K.deskY + 8, W - 196, 24);   // the desk
    rr(124, K.deskY + 52, W - 248, 360, 18); g.fillStyle = '#353c4f'; g.fill();
    ids.forEach(function (id, i) {   // name plates
      var age = a - K.tagAt - i * K.tagEvery; if (age < 0) return;
      var Hh = B.hosts[id], N = C.booth.hosts[id], pop = 1 + 0.3 * Math.exp(-age * 12) * Math.cos(age * 20);
      g.save(); g.translate(K.x[id], K.deskY + 84); g.scale(pop, pop); g.rotate(-0.02);
      rr(-205, -46, 410, 92, 14); g.fillStyle = Hh.color; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '42px ' + FONT;
      var fit = Math.min(1, 370 / g.measureText(N.name).width);   // a long name is set smaller, so it stays on its plate
      g.font = Math.floor(42 * fit) + 'px ' + FONT; g.fillText(N.name, 0, -11);
      g.font = '21px ' + FONT; g.fillText(N.job, 0, 25); g.restore();
    });
    caption(t, sp, W / 2);
  }
  function eventCard(t, a) {
    sunburst(t, '#2a3bff', '#7a2bff', 16);
    g.save(); g.translate(W / 2, 200); g.rotate(-0.03); rr(-330, -44, 660, 88, 14); g.fillStyle = YEL; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.font = '52px ' + FONT; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(C.eventKicker, 0, 4); g.restore();
    if (a > B.eventStampAt) burst(W / 2, 450, 520 + Math.sin(t * 9) * 14, t, PINK, '#ff9ad0', 22);
    stamp(C.eventName, W / 2, 450, a - B.eventStampAt, { size: 180, fill: [WHITE, YEL], rot: -0.04 });
    stamp(C.rules[0], W / 2 - 380, 730, a - B.ruleAt[0], { size: 84, fill: [CYAN, WHITE], rot: -0.03 });
    stamp(C.rules[1], W / 2 - 120, 860, a - B.ruleAt[1], { size: 84, fill: ['#ff7a7a', RED], rot: 0.02 });
    // a little demo goon hopping in the corner
    var hop = Math.abs(Math.sin(a * 4.2));
    g.save(); g.translate(1690, 800 - hop * 110); g.scale(1.6, 1.6); chibi(goons[0], { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: hop > 0.25 ? 1 : 0, land: 9, face: 'grin', arms: hop > 0.25 ? 'up' : 'swing' }, t); g.restore();
    g.save(); g.translate(1690, 808); rr(-110, 0, 220, 40, 10); outline('#7d879c'); hazard(-104, 6, 208, 11); g.restore();
    caption(t, null, W / 2);
  }

  var frozenShot = null;
  function freezeScene(t, wt, cam) {   // once the zoom has landed, the freeze frame never changes: paint it once and keep it
    var landed = (t - T.freeze) * 9 >= 1;
    if (landed && frozenShot) { g.drawImage(frozenShot, 0, 0); return; }
    liveScene(t, wt, cam, { gray: true });
    if (landed) { frozenShot = document.createElement('canvas'); frozenShot.width = W; frozenShot.height = H; frozenShot.getContext('2d').drawImage(cv, 0, 0); }
  }
  function liveScene(t, wt, cam, o) {   // o.gray: the freeze frame, drained of colour
    sky(cam, t, wt, false);
    withCamera(cam, t, function () { world(wt, t); });
    sky(cam, t, wt, true);
    if (o.gray) {
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000000'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#cfc8dc'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
    }
  }

  function run1(t) {
    var r = RUNS[0], a = t - T.live1, frozen = t >= T.freeze && t < T.unfreeze;
    var wt = t < T.freeze ? r.from + a : frozen ? FREEZE_W : FREEZE_W + (t - T.unfreeze);
    var G = goons[0], o = goonAt(G, wt), fell = t >= T.fall, h = wt - r.t0, tip = tipWorld(r) - r.t0;   // h: seconds after the first hop.  tip: when the last plate starts to go
    var zoom = 1; B.punchIn.forEach(function (pz) { if (h >= pz[0]) zoom = pz[1]; });
    var cam;
    if (fell) { var d = t - T.fall; cam = keepIn({ cx: lerp(o.x, W / 2, ease(d * 5)), cy: lerp(o.y - midOf(G) + 5, H / 2 + 60, ease(d * 5)), zoom: lerp(zoom, B.fallZoom, ease(d * 6)) }); }
    else if (frozen) cam = { cx: o.x + 60, cy: o.y - midOf(G) - 5, zoom: lerp(zoom, B.freezeZoom, ease((t - T.freeze) * 9)), rot: -0.05 };
    else if (h < 0) cam = enterCam(G, o, h);
    else if (zoom > 1) cam = { cx: o.x + Math.sin(t * 13) * 3, cy: Math.min(o.y, B.deckY) - midOf(G) - 5 + Math.cos(t * 11) * 3, zoom: zoom };
    else cam = wide(o.x);
    if (frozen) freezeScene(t, wt, cam); else liveScene(t, wt, cam, {});

    var sp = toScreen(cam, o.x, o.y - midOf(G)), calm = h < tip - 0.05, oh = h - tip - B.ohNo.after;
    if (!frozen && !fell && zoom > 1.2 && calm) speedLines(sp[0], sp[1], t, 0.2, 'rgba(255,255,255,.55)');
    if (h >= B.punchIn[0][0] && calm) stamp(C.telop.confidence, 560, 440, h - B.punchIn[0][0], { size: 92, fill: [YEL, '#ff9a00'], rot: -0.08 });
    // OH NO, piling up while he wobbles
    if (oh > 0 && !frozen && !fell) {
      [[1380, 300, 150, 0.1], [520, 420, 110, -0.12], [1500, 620, 96, 0.06], [420, 760, 130, 0.08]].forEach(function (q, i) {
        var age = oh - i * B.ohNo.every; if (age < 0) return;
        stamp(C.telop.ohno, q[0] + Math.sin(t * 40 + i) * 5, q[1] + Math.cos(t * 37 + i) * 5, age, { size: q[2], fill: [CYAN, '#4b6bff'], rot: q[3] });
      });
    }
    if (frozen) {
      var fa = t - T.freeze;
      g.fillStyle = 'rgba(255,255,255,' + clamp(0.8 - fa * 6, 0, 1) + ')'; g.fillRect(0, 0, W, H);
      // red marker circle, drawn around him, then the arrow and the label
      var cxs = sp[0] - 10, cys = sp[1] + 10, rad = 250 * Math.max(1, midOf(G) / 95), p = ease(fa / 0.35);
      g.save(); g.strokeStyle = RED; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.ellipse(cxs, cys, rad * 1.05, rad, -0.15, -1.2, -1.2 + TAU * 1.06 * p); g.stroke();
      g.lineWidth = 7; g.beginPath(); g.ellipse(cxs + 6, cys - 4, rad * 1.12, rad * 1.04, -0.1, -1.0, -1.0 + TAU * p); g.stroke(); g.restore();
      if (fa > 0.4) {
        var ax = cxs + 640, ay = cys - 130;
        g.save(); g.strokeStyle = RED; g.fillStyle = RED; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax - 40, ay + 60); g.quadraticCurveTo(cxs + 480, cys - 60, cxs + 310, cys - 110); g.stroke();
        g.beginPath(); g.moveTo(cxs + 280, cys - 118); g.lineTo(cxs + 350, cys - 150); g.lineTo(cxs + 340, cys - 72); g.fill(); g.restore();
        stamp(C.telop.thisGuy, ax, ay, fa - 0.4, { size: 130, fill: [WHITE, YEL], edge: RED, rot: 0.06 });
        stamp(G.name, ax - 10, ay + 135, fa - 0.6, { size: 60, fill: WHITE, edge: INK, rot: 0.06 });
        stamp('(' + C.telop.doomed + ')', ax + 10, ay + 225, fa - 0.8, { size: 70, fill: ['#ff7a7a', RED], rot: 0.06 });
      }
    }
    if (fell) {
      var fd = t - T.fall;
      speedLines(W / 2, H / 2, t, 0.6, 'rgba(255,255,255,.5)');
      burst(W / 2, 470, 560 + Math.sin(t * 22) * 20, t, YEL, WHITE, 22);
      stamp(C.telop.bust, W / 2 + Math.sin(t * 50) * 6, 470, fd, { size: 380, fill: ['#ff5a5a', '#b80018'], rot: -0.07 });
      g.fillStyle = 'rgba(255,255,255,' + clamp(1 - fd / B.flashSeconds, 0, 1) + ')'; g.fillRect(0, 0, W, H);
    }
    hud(t, [0, fell ? 1 : 0]);
    caption(t);
  }

  function replay(t) {
    var k = 0; for (var i = 0; i < T.takes.length; i++) if (t >= T.takes[i]) k = i;
    var R = B.replays[k], a = t - T.takes[k], wt = FALL_W + R.from + a * R.speed, G = goons[0], o = goonAt(G, wt);
    var anchor = stop(RUNS[0].stopAt, wt);
    var cam = { zoom: R.zoom, rot: R.tilt * Math.PI / 180, cx: lerp(anchor.x + 40 - (R.aside || 0), o.x, R.follow), cy: lerp(anchor.y, o.y - midOf(G) + 25, R.follow) + R.below };
    if (splash) cam.cy = Math.min(cam.cy, splash.y - S.splashRoom / R.zoom);   // the camera stops at the cloud tops; the goon does not
    liveScene(t, wt, cam, {});
    var sp = toScreen(cam, o.x, o.y - midOf(G));
    if (R.follow >= 1 && !(splash && wt > splash.wt)) speedLines(sp[0], sp[1], t, 1, 'rgba(255,255,255,.75)');
    // tape look: tint, bars, badge
    g.fillStyle = 'rgba(255,63,164,.10)'; g.fillRect(0, 0, W, H);
    g.fillStyle = INK; g.fillRect(0, 0, W, 100); g.fillRect(0, H - 100, W, 100);
    g.strokeStyle = PINK; g.lineWidth = 10; g.strokeRect(5, 105, W - 10, H - 210);
    if (a < 0.14) { g.fillStyle = 'rgba(255,255,255,' + (1 - a / 0.14) + ')'; g.fillRect(0, 0, W, H); }
    g.save(); g.translate(60, 140); g.rotate(-0.04); rr(0, 0, 420, 110, 16); g.fillStyle = RED; g.fill(); g.lineWidth = 7; g.strokeStyle = WHITE; g.stroke(); g.restore();
    telop((Math.sin(t * 9) > -0.2 ? '▶ ' : '▷ ') + C.telop.replay, 270, 190, { size: 62, fill: WHITE, edge: RED, rot: -0.04, skew: -0.1 });
    telop(C.telop.take + ' ' + (k + 1) + ' / ' + B.replays.length, 240, 292, { size: 40, fill: YEL, edge: INK, rot: -0.04 });
    telop(C.telop.slow + ' ×' + R.speed, W - 220, 180, { size: 50, fill: [CYAN, WHITE], edge: INK });
    var line = C.telop.takes[k];
    if (k < 2) stamp(line, R.aside ? 600 : 800, H - 250, a - 0.25, { size: k ? 80 : 92, fill: k ? [WHITE, CYAN] : [YEL, '#ff9a00'], rot: -0.03 });   // a take that looks aside keeps its line clear of the fall, and every line stays clear of the booth cam
    else stamp(line, W / 2 + Math.sin(t * 60) * 9, 290 + Math.cos(t * 53) * 9, a - 0.2, { size: 150, fill: ['#ff7a7a', RED], rot: 0.05 });
    boothCam(t, speaker(t));
    caption(t);
  }

  function run2(t) {
    var r = RUNS[1], a = t - T.live2, wt = r.from + a, G = goons[1], o = goonAt(G, wt), d = wt - WIN_W, won = d >= 0;
    var w0 = wide(o.x), e = ease((a - 0.3) * 2), cam = keepIn({ cx: lerp(w0.cx, Math.min(o.x, B.live2.stopX), e), cy: lerp(w0.cy, B.deckY - 150, e), zoom: lerp(w0.zoom, B.live2.zoom, e) });
    liveScene(t, wt, cam, {});
    var sp = toScreen(cam, o.x, o.y - midOf(G));
    if (!won && a > 0.5) speedLines(sp[0], sp[1], t, 0, 'rgba(255,255,255,.35)');
    if (won) {
      stamp(C.telop.madeIt, 600, 290, d, { size: 120, fill: [WHITE, CYAN], rot: -0.06 });
      if (d > B.live2.bootyAfter) { burst(640, 620, 340 + Math.sin(t * 20) * 14, t, '#ff9a00', YEL, 20); stamp(C.telop.booty, 640, 620, d - B.live2.bootyAfter, { size: 230, fill: ['#fff7a0', '#ffb400'], rot: -0.05 }); }
    }
    hud(t, [won ? 1 : 0, 1]);
    caption(t);
  }

  function run3(t) {
    var r = RUNS[2], L3 = B.live3, a = t - T.live3, wt = r.from + a, G = goons[2], o = goonAt(G, wt), w = wt - DRIFT_W, gone = w >= L3.goneAfter, h = wt - r.t0;
    var cam = h < 0 ? enterCam(G, o, h) : wide(o.x, ease((w - 0.3) / L3.riseSeconds) * L3.rise);
    liveScene(t, wt, cam, {});
    if (gone) {
      var d = w - L3.goneAfter, sp = toScreen(cam, o.x, o.y - midOf(G) - 5);
      telop(C.telop.gone, W / 2, 745, { size: 70, fill: WHITE, edge: INK, skew: 0, alpha: clamp(d * 3, 0, 1) * clamp((4.5 - d) * 2, 0, 1) });
      if (d > L3.arrowAfter) {   // a small arrow that keeps tracking him
        g.save(); g.strokeStyle = YEL; g.fillStyle = YEL; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(sp[0] - 250, sp[1] + 60); g.lineTo(sp[0] - 120, sp[1] + 14); g.stroke();
        g.beginPath(); g.moveTo(sp[0] - 96, sp[1] + 4); g.lineTo(sp[0] - 138, sp[1] - 6); g.lineTo(sp[0] - 124, sp[1] + 36); g.fill(); g.restore();
        telop(C.telop.stillGoing, sp[0] - 380, sp[1] + 80, { size: 44, fill: YEL, edge: INK, rot: -0.05 });
      }
    }
    hud(t, [1, gone ? 2 : 1]);
    caption(t);
  }

  function endCard(t, a) {
    sunburst(t, '#12b886', '#0b7a8a', 16);
    telop(C.telop.results, W / 2, 84, { size: 76, fill: WHITE, edge: INK });
    goons.forEach(function (G, i) {
      var x = 400 + i * 560, win = G.run.fate === 'win', age = a - B.resultAt[0] - i * B.resultAt[1];
      if (age < 0) return;
      g.save(); g.translate(x, 540); g.scale(1.6, 1.6); chibi(G, { x: 0, y: -Math.abs(Math.sin(t * 6)) * (win ? 30 : 0), rot: win ? 0 : 0.25, sc: 1 / B.chibiScale, air: 0, land: age, face: win ? 'joy' : i ? 'blank' : 'scream', pface: B.puppet.results[G.run.fate], arms: win ? 'up' : 'swing' }, t); g.restore();
      telop(G.name, x, 596, { size: 40, fill: WHITE, edge: INK, skew: 0 });
      stamp(win ? C.booty : C.bust, x + 150, 210, age - 0.25, { size: 92, fill: win ? ['#fff7a0', '#ffb400'] : ['#ff7a7a', RED], rot: -0.16 });
    });
    if (a > B.nextAt[0]) {
      g.save(); g.translate(B.caption.x, 690); rr(-190, -34, 380, 68, 12); g.fillStyle = YEL; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.font = '42px ' + FONT; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(C.telop.nextKicker, 0, 3); g.restore();
      stamp(C.telop.nextName, B.caption.x, 812, a - B.nextAt[1], { size: 116, fill: [WHITE, YEL], rot: -0.03 });   // clear of the booth cam and the subtitles
    }
    boothCam(t, speaker(t));
    caption(t);
  }

  // ---------- the rehearsal: one actor goes through every move (booty.html?actor=<name>) ----------
  // Each shot is drawn twice: once wide, as the show frames it, kept as the small picture in the corner, and
  // once close, so the art can be judged.  The column on the left shows which face is on.
  var insetCv = null;
  function rehearsal(t) {
    var G = goons[0], A = PUP.actors[G.actor], R = C.rehearsal, k = -1, face, label, age;
    RT.starts.forEach(function (s, i) { if (t >= s) k = i; });
    if (t >= RT.faces) {
      var n = Math.min(A.faces.length - 1, Math.floor((t - RT.faces) / REH.faceSeconds));
      face = A.faces[n]; label = face.toUpperCase(); age = t - RT.faces - n * REH.faceSeconds;
      sunburst(t, '#2a3bff', '#7a2bff', 16);
      g.save(); g.translate(760, 1010); g.scale(4.3, 4.3);
      chibi(G, { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: 0, land: 9, face: 'grin', pface: face, arms: 'swing' }, t); g.restore();
      burst(1420, 560, 300 + Math.sin(t * 9) * 10, t, PINK, '#ff9ad0', 20);
      telop(R.faces, 1420, 170, { size: 64, fill: WHITE, edge: INK, skew: 0 });
      stamp(label, 1420, 560, age, { size: 120, fill: [WHITE, YEL], rot: -0.04 });
      telop((n + 1) + ' / ' + A.faces.length, 1420, 930, { size: 70, fill: [CYAN, WHITE], edge: INK });
    } else {
      var shot = SHOTS[k], a = t - RT.starts[k], wt = shot.from + a * (shot.speed || 1);
      G = goons[shot.run];
      var o = goonAt(G, wt), up = tallOf(G) * B.chibiScale * 0.5;
      liveScene(t, wt, wide(o.x), {});
      if (!insetCv) { insetCv = document.createElement('canvas'); insetCv.width = REH.inset[2]; insetCv.height = REH.inset[3]; }
      var wsp = toScreen(wide(o.x), o.x, o.y - up), ix0 = clamp(Math.round(wsp[0] - REH.inset[2] / 2), 0, W - REH.inset[2]), iy0 = clamp(Math.round(wsp[1] - REH.inset[3] * 0.56), 0, H - REH.inset[3]);
      insetCv.getContext('2d').drawImage(cv, ix0, iy0, REH.inset[2], REH.inset[3], 0, 0, REH.inset[2], REH.inset[3]);   // a piece of the wide shot at its true size
      var x = 0; for (var i = -2; i <= 2; i++) x += goonAt(G, wt + i * 0.12).x / 5;   // the camera glides: it follows where he was and where he will be
      var o0 = goonAt(G, shot.from), fy = shot.followY == null ? 0.5 : shot.followY;
      var cam = shot.stay ? { cx: o0.x, cy: o0.y - up } : { cx: x, cy: lerp(B.deckY, o.y, fy) - up };
      cam.zoom = shot.zoom / (o.sc || 1); cam.cy += shot.down || 0;   // a goon who shrinks into the distance stays full size in the close shot
      if (shot.speed && splash) cam.cy = Math.min(cam.cy, splash.y - S.splashRoom / shot.zoom);
      noTags = true; liveScene(t, wt, keepIn(cam), {}); noTags = false;
      face = PUP.act(o, wt).face; label = (shot.move === 'enter' && C.swaggers[REH_SWAGGER]) || R.moves[shot.move]; age = a;
      var I = REH.inset;
      rr(I[0] - 9, I[1] - 9, I[2] + 18, I[3] + 18, 14); g.fillStyle = INK; g.fill();
      g.drawImage(insetCv, I[0], I[1]);
      rr(I[0] - 3, I[1] - 3, I[2] + 6, I[3] + 6, 8); g.lineWidth = 6; g.strokeStyle = YEL; g.stroke();
      telop(R.wide, I[0] + I[2] / 2, I[1] + I[3] + 6, { size: 30, fill: WHITE, edge: INK, skew: 0 });
      stamp(label, W / 2, 960, age, { size: 100, fill: [YEL, '#ff9a00'], rot: -0.03 });
      telop((k + 1) + ' / ' + (SHOTS.length + 1), W / 2 + 640, 990, { size: 44, fill: [CYAN, WHITE], edge: INK });
    }
    // the tag, top left
    g.save(); g.translate(150, 30); rr(0, 0, 420, 104, 16); g.fillStyle = RED; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore();
    telop(R.title, 360, 62, { size: 34, fill: [WHITE, YEL], skew: -0.1 });
    telop(A.name, 360, 104, { size: 40, fill: [YEL, '#ff9a00'], skew: -0.1 });
    // every face, down the left edge, with the one that is on picked out
    var Q = REH.strip;
    A.faces.forEach(function (f, i) {
      var on = f === face, cx = Q[0] + Q[2] / 2 + (on ? 16 : 0), cy = Q[1] + i * Q[3], h = Q[2] * (on ? 1.3 : 1);
      if (on) { g.beginPath(); g.arc(cx, cy - 2, h * 0.56, 0, TAU); g.fillStyle = YEL; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
      g.globalAlpha = on ? 1 : 0.6; PUP.icon(g, G.actor, f, cx, cy, h); g.globalAlpha = 1;
      if (on) telop(f.toUpperCase(), cx + h * 0.56 + 14, cy, { size: 28, fill: WHITE, edge: INK, skew: 0, align: 'left' });
    });
  }

  // ---------- the cast card (booty.html?cast=1): every actor side by side, going through the same moves ----------
  function castPose(move, a, i) {   // what contestant number i is doing, a seconds into this move
    var o = { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: 0, land: 9, face: 'grin', arms: 'swing', act: move, p: 0 }, K = B.castCard;
    if (move === 'stand') o.land = a;
    else if (move === 'hop') { var u = (a + i * 0.11) % 0.9; if (u < 0.55) { o.p = u / 0.55; o.air = 1; o.y = -B.hopArc * 4 * o.p * (1 - o.p) / B.chibiScale; } else { o.act = 'stand'; o.land = u - 0.55; } }
    else if (move === 'teeter') { o.p = a / K.seconds; o.rot = Math.sin(a * 8.5 + i) * 0.1 * (1 + o.p * 2); o.face = o.p < 0.45 ? 'worry' : 'panic'; }
    else if (move === 'fall') { o.p = a; o.rot = 0.62 + a * 7; o.face = 'scream'; o.air = 1; o.y = -90; }
    else if (move === 'cheer') { var j = a * 7.5 / Math.PI + i * 0.3; o.y = -Math.abs(Math.sin(j * Math.PI)) * 60; o.face = 'joy'; o.air = 0.5; }
    else if (move === 'float') { o.p = a * 1.6; o.rot = Math.sin(a * 1.2 + i) * 0.3; o.air = 1; o.y = -40; }
    return o;
  }
  function castCard(t) {
    var K = B.castCard, k = Math.floor(t / K.seconds) % K.moves.length, a = t - k * K.seconds, move = K.moves[k];
    var con = LINEUP, hosts = Object.keys(B.booth.x).map(function (id) { return B.hosts[id].actor; }).filter(function (n) { return PUP.actors[n]; });
    sunburst(t, '#2a3bff', '#7a2bff', 16);
    function one(n, x, y, size, o, lower) {
      var G = { actor: n, name: PUP.actors[n].name, tall: 1 };
      g.save(); g.translate(x, y); g.scale(size, size); chibi(G, o, t); g.restore();
      telop(G.name, x, y + 30 + (lower ? 34 : 0), { size: 24, fill: WHITE, edge: INK, skew: 0 });
    }
    hosts.forEach(function (n, i) {
      var Hh = B.hosts[HOST_OF[n]], talk = Math.sin(t * 13 + i * 2) > 0 && Math.sin(t * 2.3 + i * 2) > -0.3 ? 1 : 0;
      one(n, K.hostRow[0] + i * K.hostRow[2], K.hostRow[1], K.hostRow[3], { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: 0, land: 9, act: 'host', talk: talk, gesture: K.gestures[(k + i) % K.gestures.length], seed: i * 2.1, pface: Hh.talk[talk] });
    });
    con.forEach(function (n, i) { one(n, K.row[0] + i * K.row[2], K.row[1], K.row[3], castPose(move, a, i), i % 2); });
    telop(C.cast.title, 330, 62, { size: 64, fill: [YEL, '#ff9a00'], rot: -0.03 });
    stamp(C.cast.moves[move], W / 2 + 200, 66, a, { size: 60, fill: [WHITE, CYAN], rot: -0.02 });
    telop(C.cast.hosts, 250, K.hostRow[1] - 200, { size: 44, fill: WHITE, edge: PINK, rot: -0.05 });
  }

  // ---------- one frame ----------
  function draw(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (REH) { rehearsal(t); return; }
    if (CAST) { castCard(t); return; }
    if (t < T.booth) introCard(t);
    else if (t < T.event) boothCard(t, t - T.booth);
    else if (t < T.live1) eventCard(t, t - T.event);
    else if (t < T.replay) run1(t);
    else if (t < T.live2) replay(t);
    else if (t < T.live3) run2(t);
    else if (t < T.end) run3(t);
    else endCard(t, t - T.end);
    // a quick white pop on every cut
    [T.booth, T.event, T.live1, T.live2, T.live3, T.end].forEach(function (c) { var a = t - c; if (a >= 0 && a < 0.12) { g.fillStyle = 'rgba(255,255,255,' + (1 - a / 0.12) + ')'; g.fillRect(0, 0, W, H); } });
  }
  window.OMS_BOOTY_DRAW = draw;

  // ---------- sound: the hosts' lines, if the files are there ----------
  var clips = REH || CAST ? [] : LINES.map(function (l) { var a = new Audio(); a.preload = 'auto'; a.src = 'assets/audio/booty/' + l.line + '.mp3?v=' + OMS.VERSION; a.onerror = function () { a.dead = true; }; return { at: l.at, el: a }; });
  var soundOn = false;
  function cue(prev, now) { if (!soundOn) return; clips.forEach(function (c) { if (!c.el.dead && c.at > prev && c.at <= now) { c.el.currentTime = 0; c.el.play().catch(function () {}); } }); }

  // ---------- run ----------
  function fit() { var k = Math.min(window.innerWidth / W, window.innerHeight / H); cv.style.transform = 'translate(' + (window.innerWidth - W * k) / 2 + 'px,' + (window.innerHeight - H * k) / 2 + 'px) scale(' + k + ')'; }
  window.addEventListener('resize', fit); fit();
  var still = q.get('t'), t0 = null, last = -1;
  function restart() { t0 = null; last = -1; clips.forEach(function (c) { c.el.pause(); }); if (meter) { meter.last = 0; meter.now = 0; meter.low = 0; } }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'f' || e.key === 'F') { soundOn = true; if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); restart(); }
    if (e.key === 'r' || e.key === 'R') restart();
  });
  window.addEventListener('click', function () { soundOn = true; restart(); });
  // ?fps=1 shows how fast this machine draws the show: frames per second now, and the slowest second so far.
  var meter = q.has('fps') ? { last: 0, since: 0, n: 0, skip: 1, now: 0, low: 0, where: '' } : null;
  function sceneName(t) {
    if (REH) return 'rehearsal'; if (CAST) return 'cast card';
    if (t < T.booth) return 'title'; if (t < T.event) return 'host booth'; if (t < T.live1) return 'event card'; if (t < T.replay) return 'run 1';
    if (t < T.live2) { for (var k = 0, i = 0; i < T.takes.length; i++) if (t >= T.takes[i]) k = i; return 'replay ' + (k + 1); }
    return t < T.live3 ? 'run 2' : t < T.end ? 'run 3' : 'results';
  }
  function measure(now, t) {
    var m = meter, gap = now - m.last; m.last = now;
    if (gap > B.fpsGapMs) { m.since = now; m.n = 0; m.skip = 1; }   // the page just opened or the tab was hidden: start the count over
    else if (++m.n && now - m.since >= 1000) {
      if (m.skip) m.skip--; else { m.now = m.n * 1000 / (now - m.since); if (!m.low || m.now < m.low) { m.low = m.now; m.where = sceneName(t); } }
      m.since = now; m.n = 0;
    }
    var text = m.now ? 'FPS ' + Math.round(m.now) + '   LOWEST ' + Math.round(m.low) + ' (' + m.where + ')' : 'FPS: counting';
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.font = '26px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';   // top middle: clear of the captions and the corner boxes
    var w = g.measureText(text).width + 28; g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(W / 2 - w / 2, 14, w, 46); g.fillStyle = WHITE; g.fillText(text, W / 2, 38);
  }
  function frame(now) {
    if (t0 == null) t0 = now;
    var t = ((now - t0) / 1000) % LOOP;
    if (t < last) last = -1;
    cue(last, t); last = t;
    draw(t); if (meter) measure(now, t); requestAnimationFrame(frame);
  }
  function go() { if (still != null) draw(parseFloat(still)); else if (!q.has('manual')) requestAnimationFrame(frame); }
  // Start once the font and the actors' art are in (or have failed: the show runs without either).
  var waiting = 2, cast = [];
  function one() { if (!--waiting) { window.OMS_BOOTY_READY = true; go(); } }
  goons.forEach(function (G) { if (G.actor && cast.indexOf(G.actor) < 0) cast.push(G.actor); });
  if (CAST) cast = Object.keys(PUP.actors);
  else if (!REH) LINEUP.concat(Object.keys(HOST_OF)).forEach(function (n) { if (PUP.actors[n] && cast.indexOf(n) < 0) cast.push(n); });   // the show: the whole cast for the title card, and the hosts
  PUP.load(cast, one);
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Dela Gothic One"').then(one, one); else one();
})();
