/* BOOTY OR BUST! (booty.html): the pirate game show, drawn on one canvas.  No image files.
   Style test: a scripted cut of Hull Hopper.  The course is a pure function of world time, so a replay is the
   same world drawn again at another time, speed, and camera.  Numbers: `booty` in js/config.js.
   Words: js/booty-content.js. */
(function () {
  'use strict';
  var OMS = window.OMS, B = OMS.CONFIG.booty, C = OMS.BOOTY, ST = OMS.CONFIG.stage;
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

  // ---------- the show clock ----------
  var L1 = B.live1, T = {};
  T.event = B.introSeconds;
  T.live1 = T.event + B.eventSeconds;
  T.freeze = T.live1 + L1.freezeAt;
  T.unfreeze = T.freeze + L1.freezeSeconds;
  T.fall = T.unfreeze + (fallWorldTime() - L1.freezeAt);
  T.replay = T.unfreeze + (L1.until - L1.freezeAt);
  T.takes = []; var acc = T.replay;
  B.replays.forEach(function (r) { T.takes.push(acc); acc += (r.to - r.from) / r.speed; });
  T.live2 = acc;
  T.live3 = T.live2 + (B.live2.to - B.live2.from);
  T.end = T.live3 + (B.live3.to - B.live3.from);
  T.loop = T.end + B.endSeconds;
  window.OMS_BOOTY_LOOP_SECONDS = T.loop;

  function fallWorldTime() { var r = B.runs[0]; return r.t0 + (r.stopAt - 1) * (r.hop + r.pause) + r.hop + r.wobble; }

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
    var run = B.runs[0];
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
    var o = { x: 0, y: 0, rot: 0, sc: 1, air: 0, land: 9, face: 'grin', arms: 'swing', gone: false };
    if (u < 0) { var s0 = stop(0, wt); o.x = s0.x; o.y = s0.y - Math.abs(Math.sin(wt * 7)) * 10; return o; }
    var n = Math.floor(u / step), f = u - n * step;
    if (n < last) {
      var a = stop(n, wt), b = stop(n + 1, wt);
      if (f < r.hop) { var p = f / r.hop; o.x = lerp(a.x, b.x, p); o.y = lerp(a.y, b.y, p) - B.hopArc * 4 * p * (1 - p); o.air = 1; o.arms = 'up'; }
      else { o.x = b.x; o.y = b.y; o.land = f - r.hop; }
      return o;
    }
    var v = u - ((last - 1) * step + r.hop), at = stop(last, wt);
    o.x = at.x; o.y = at.y; o.land = v;
    if (r.fate === 'fall') {
      if (v < r.wobble) {
        o.rot = lean(r, v); o.face = v / r.wobble < 0.45 ? 'worry' : 'panic'; o.arms = 'flail';
        o.x += Math.sin(o.rot) * 30;
      } else {
        var d = v - r.wobble; o.rot = 0.62 + d * 7; o.x += 18 + d * 150; o.y += 0.5 * B.gravity * d * d - 60 * d;
        o.face = 'scream'; o.arms = 'flail'; o.air = 1; o.gone = o.y > H + 400;
      }
    } else if (r.fate === 'win') {
      if (v > 0.25) { o.y -= Math.abs(Math.sin((v - 0.25) * 7.5)) * 70; o.face = 'joy'; o.arms = 'up'; o.air = 0.5; }
    } else {
      if (v > r.pause) {
        var w = v - r.pause; o.x += r.driftX * w + 40 * Math.min(w, 0.4); o.y -= r.driftY * w + 60 * Math.min(w, 0.4);
        o.rot = w * 0.85; o.sc = 1 / (1 + w * 0.2); o.air = 1; o.arms = w < 1.1 ? 'up' : 'wave'; o.face = w < 1.1 ? 'grin' : 'blank';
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
  function chibi(G, o, t) {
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
    var k = clamp(o.sc || 1, 0.5, 1), y = o.y - 205 * k * B.chibiScale, name = G.name;
    g.save(); g.translate(o.x, y); g.scale(k, k);
    g.font = '24px ' + FONT; var w = g.measureText(name).width + 74;
    rr(-w / 2, -22, w, 44, 10); g.fillStyle = WHITE; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    rr(-w / 2, -22, 50, 44, [10, 0, 0, 10]); g.fillStyle = G.suit; g.fill(); g.stroke();
    g.fillStyle = WHITE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(G.num, -w / 2 + 25, 2);
    g.fillStyle = INK; g.textAlign = 'left'; g.fillText(name, -w / 2 + 60, 2);
    g.beginPath(); g.moveTo(-10, 22); g.lineTo(0, 38); g.lineTo(10, 22); g.fillStyle = WHITE; g.fill();
    g.restore();
  }

  // ---------- drawing: space and the course ----------
  var stars = (function () { var r = makeRng(99), a = []; for (var i = 0; i < B.stars; i++) a.push([r() * 2400 - 240, r() * 1400 - 160, 0.6 + r() * 2.2, r()]); return a; })();
  function sky(cam, t) {
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1b1147'); gr.addColorStop(0.55, '#3a1560'); gr.addColorStop(1, '#0a0418');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var px = (cam.cx - W / 2) * 0.12, py = (cam.cy - H / 2) * 0.12;
    [[420, 300, 520, 'rgba(255,63,164,.22)'], [1500, 420, 620, 'rgba(47,230,255,.16)'], [980, 980, 700, 'rgba(120,60,255,.25)']].forEach(function (n) {
      var rg = g.createRadialGradient(n[0] - px, n[1] - py, 0, n[0] - px, n[1] - py, n[2]); rg.addColorStop(0, n[3]); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    });
    for (var i = 0; i < stars.length; i++) { var s = stars[i]; g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.6 + s[3]) + s[3] * 40)); g.fillStyle = s[3] > 0.85 ? YEL : WHITE; g.fillRect(s[0] - px * (0.5 + s[3]), s[1] - py * (0.5 + s[3]), s[2], s[2]); }
    g.globalAlpha = 1;
  }
  function hazard(x, y, w, h) {   // yellow and black stripes
    g.save(); rr(x, y, w, h, 4); g.clip(); g.fillStyle = YEL; g.fillRect(x, y, w, h); g.fillStyle = INK;
    for (var i = -h; i < w + h; i += 28) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + 14, y + h); g.lineTo(x + i + 14 + h, y); g.lineTo(x + i + h, y); g.fill(); }
    g.restore();
  }
  function deck(x, w, right, t) {
    var y = B.deckY;
    rr(x, y, w, 520, 14); outline('#4a5368'); hazard(x + 6, y + 6, w - 12, 22);
    g.fillStyle = '#353c4f'; for (var i = 0; i < 4; i++) { rr(x + 30 + i * 62, y + 70, 40, 40, 8); g.fill(); }
    // mast and flag
    var mx = right ? x + w - 70 : x + 60;
    g.fillStyle = '#8a6a48'; rr(mx - 7, y - 330, 14, 332, 4); outline('#8a6a48');
    g.beginPath(); var wv = Math.sin(t * 4) * 8, dir = right ? -1 : 1;
    g.moveTo(mx, y - 326); g.quadraticCurveTo(mx + dir * 70, y - 336 + wv, mx + dir * 140, y - 318 - wv); g.lineTo(mx + dir * 140, y - 238 - wv); g.quadraticCurveTo(mx + dir * 70, y - 256 + wv, mx, y - 246); g.closePath();
    outline(right ? YEL : INK);
    g.font = '30px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = right ? INK : WHITE;
    g.fillText(right ? C.booty : C.start, mx + dir * 72, y - 284);
    if (right) chest(x + 110, y, 0);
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
  function world(wt, t) {
    bunting(wt);
    deck(-40, B.deckWidth + 40, false, wt); deck(W - B.deckWidth, B.deckWidth + 40, true, wt);
    // the void sign
    g.save(); g.translate(W / 2, B.deckY + 250); g.rotate(Math.sin(wt * 1.1) * 0.05); rr(-120, -44, 240, 88, 12); g.fillStyle = 'rgba(23,11,46,.8)'; g.fill(); g.lineWidth = 5; g.strokeStyle = RED; g.stroke();
    g.font = '50px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText('↓ ' + C.voidSign + ' ↓', 0, 4); g.restore();
    for (var i = 0; i < P; i++) plate(i, wt);
    goons.forEach(function (G) {
      if (wt < G.run.from || wt > G.run.to) return;
      var o = goonAt(G, wt);
      if (o.gone) return;
      chibi(G, o, wt); nameTag(G, o);
    });
    // coins from the chest when run two wins
    var r2 = B.runs[1], wonAt = r2.t0 + P * (r2.hop + r2.pause) + r2.hop + 0.25, a = wt - wonAt;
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

  // ---------- the always-on corner graphics ----------
  function hud(t, score, wipeFace) {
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
    // crew cam, bottom right: one of the crew reacting
    var wp = B.wipe;
    g.save(); g.beginPath(); g.arc(wp.x, wp.y, wp.r, 0, TAU); g.fillStyle = PINK; g.fill(); g.save(); g.clip();
    g.translate(wp.x, wp.y); g.rotate(t * 0.3); g.fillStyle = 'rgba(255,255,255,.28)'; for (var i = 0; i < 10; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 200, i / 10 * TAU, (i + 0.5) / 10 * TAU); g.fill(); }
    g.rotate(-t * 0.3); g.translate(-wp.x, -wp.y);
    var bob = wipeFace === 'joy' ? Math.abs(Math.sin(t * 9)) * 16 : wipeFace === 'scream' ? Math.sin(t * 40) * 3 : 0;
    g.translate(wp.x, wp.y + 170 - bob); g.scale(1.25, 1.25);
    chibi(fan, { x: 0, y: 0, rot: 0, sc: 1 / B.chibiScale, air: 0, land: 9, face: wipeFace, arms: wipeFace === 'joy' ? 'up' : wipeFace === 'grin' ? 'swing' : 'flail' }, t);
    g.restore(); g.lineWidth = 9; g.strokeStyle = YEL; g.stroke(); g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(wp.x, wp.y, wp.r + 6, 0, TAU); g.stroke(); g.restore();
    telop(C.crewCam, wp.x, wp.y + wp.r + 2, { size: 26, fill: WHITE, edge: PINK, skew: 0 });
  }
  function caption(t) {
    for (var i = 0; i < C.captions.length; i++) {
      var c = C.captions[i];
      if (t >= c.at && t < c.to) { telop(c.text, W / 2 - 60, B.captionY, { size: 46, fill: YEL, edge: INK, skew: 0, sc: 1 + 0.12 * Math.exp(-(t - c.at) * 14) }); return; }
    }
  }

  // ---------- camera ----------
  function shakeAt(t) {
    var ev = [[T.fall, B.shake.bust], [B.logoStampAt[0], B.shake.stamp], [B.logoStampAt[1], B.shake.stamp], [B.logoStampAt[2], B.shake.stamp * 1.6], [T.event + B.eventStampAt, B.shake.stamp * 1.4], [T.live2 + B.winAt + 0.5, B.shake.stamp]];
    var x = 0, y = 0;
    ev.forEach(function (e) { var a = t - e[0]; if (a >= 0 && a < B.shake.seconds) { var k = e[1] * (1 - a / B.shake.seconds); x += Math.sin(a * 91) * k; y += Math.cos(a * 77) * k; } });
    return [x, y];
  }
  function withCamera(cam, t, draw) {
    var sh = shakeAt(t);
    g.save(); g.translate(W / 2 + sh[0], H / 2 + sh[1]); g.rotate(cam.rot || 0); g.scale(cam.zoom, cam.zoom); g.translate(-cam.cx, -cam.cy);
    draw(); g.restore();
  }
  function toScreen(cam, x, y) {   // world point to screen point (ignores tilt and shake)
    return [W / 2 + (x - cam.cx) * cam.zoom, H / 2 + (y - cam.cy) * cam.zoom];
  }
  function keepIn(cam) {   // don't show past the ends of the course when zoomed out
    var hw = W / 2 / cam.zoom; cam.cx = clamp(cam.cx, Math.min(hw, W / 2), Math.max(W - hw, W / 2)); return cam;
  }

  // ---------- the scenes ----------
  function introCard(t) {
    sunburst(t, '#ff3b2f', '#ff8a1f', 16);
    skull(W / 2, 420, 2.5 + Math.sin(t * 3) * 0.04);
    g.globalAlpha = 0.5; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    telop(C.network, W / 2, 120, { size: 42, fill: WHITE, edge: INK, skew: 0 });
    var s = B.logoStampAt;
    if (t > s[2]) burst(W / 2 + 150, 640, 420 + Math.sin(t * 9) * 14, t, YEL, WHITE, 20);
    stamp(C.show[0], W / 2 - 60, 330, t - s[0], { size: 240, fill: [YEL, '#ff9a00'], rot: -0.06 });
    stamp(C.show[1], W / 2 - 560, 610, t - s[1], { size: 120, fill: [WHITE, CYAN], rot: -0.1 });
    stamp(C.show[2], W / 2 + 150, 640, t - s[2], { size: 270, fill: ['#ff5a5a', '#c40018'], rot: -0.05 });
    // goons bouncing along the bottom
    goons.concat([fan]).forEach(function (G, i) {
      var x = 300 + i * 440, hop = Math.abs(Math.sin(t * 5 + i * 1.3));
      g.save(); g.translate(x, H - 20 - hop * 60); g.scale(1.5, 1.5);
      chibi(G, { x: 0, y: 0, rot: Math.sin(t * 5 + i) * 0.12, sc: 1 / B.chibiScale, air: hop > 0.3 ? 1 : 0, land: 9, face: 'joy', arms: 'up' }, t); g.restore();
    });
    caption(t);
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
    caption(t);
  }

  function liveScene(t, wt, cam, o) {   // o: score, wipeFace, gray
    sky(cam, t);
    if (o.gray) g.filter = 'grayscale(1) contrast(1.15) brightness(.82)';
    withCamera(cam, t, function () { world(wt, t); });
    g.filter = 'none';
  }

  function run1(t) {
    var a = t - T.live1, frozen = t >= T.freeze && t < T.unfreeze;
    var wt = t < T.freeze ? a : frozen ? L1.freezeAt : L1.freezeAt + (t - T.unfreeze);
    var G = goons[0], o = goonAt(G, wt), fell = t >= T.fall;
    var zoom = 1; B.punchIn.forEach(function (pz) { if (wt >= pz[0]) zoom = pz[1]; });
    var cam;
    if (fell) { var d = t - T.fall; cam = keepIn({ cx: lerp(o.x, W / 2, ease(d * 5)), cy: lerp(o.y - 90, H / 2 + 60, ease(d * 5)), zoom: lerp(zoom, B.fallZoom, ease(d * 6)) }); }
    else if (frozen) cam = { cx: o.x + 60, cy: o.y - 100, zoom: lerp(zoom, B.freezeZoom, ease((t - T.freeze) * 9)), rot: -0.05 };
    else if (zoom > 1) cam = { cx: o.x + Math.sin(t * 13) * 3, cy: Math.min(o.y, B.deckY) - 100 + Math.cos(t * 11) * 3, zoom: zoom };
    else cam = { cx: W / 2, cy: H / 2, zoom: 1 };
    liveScene(t, wt, cam, { gray: frozen });

    var sp = toScreen(cam, o.x, o.y - 95);
    if (!frozen && !fell && zoom > 1.2 && wt < 3.5) speedLines(sp[0], sp[1], t, 0.2, 'rgba(255,255,255,.55)');
    if (wt >= B.punchIn[0][0] && wt < 3.5) stamp(C.telop.confidence, 560, 440, wt - B.punchIn[0][0], { size: 92, fill: [YEL, '#ff9a00'], rot: -0.08 });
    // OH NO, piling up while he wobbles
    if (wt > 3.75 && !frozen && !fell) {
      [[1380, 300, 150, 0.1], [520, 420, 110, -0.12], [1500, 620, 96, 0.06], [420, 760, 130, 0.08]].forEach(function (q, i) {
        var age = wt - 3.75 - i * 0.38; if (age < 0) return;
        stamp(C.telop.ohno, q[0] + Math.sin(t * 40 + i) * 5, q[1] + Math.cos(t * 37 + i) * 5, age, { size: q[2], fill: [CYAN, '#4b6bff'], rot: q[3] });
      });
    }
    if (frozen) {
      var fa = t - T.freeze;
      g.fillStyle = 'rgba(255,255,255,' + clamp(0.8 - fa * 6, 0, 1) + ')'; g.fillRect(0, 0, W, H);
      // red marker circle, drawn around him, then the arrow and the label
      var cxs = sp[0] - 10, cys = sp[1] + 10, rad = 250, p = ease(fa / 0.35);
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
    hud(t, [0, fell ? 1 : 0], fell ? 'scream' : frozen || wt > 4.3 ? 'panic' : wt > 3.75 ? 'worry' : 'grin');
    caption(t);
  }

  function replay(t) {
    var k = 0; for (var i = 0; i < T.takes.length; i++) if (t >= T.takes[i]) k = i;
    var R = B.replays[k], a = t - T.takes[k], wt = R.from + a * R.speed, G = goons[0], o = goonAt(G, wt);
    var anchor = stop(B.runs[0].stopAt, wt);
    var cam = { zoom: R.zoom, rot: R.tilt * Math.PI / 180, cx: lerp(anchor.x + 40, o.x, R.follow), cy: lerp(anchor.y, o.y - 70, R.follow) + R.below };
    liveScene(t, wt, cam, {});
    var sp = toScreen(cam, o.x, o.y - 95);
    if (R.follow >= 1) speedLines(sp[0], sp[1], t, 1, 'rgba(255,255,255,.75)');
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
    if (k < 2) stamp(line, W / 2, H - 220, a - 0.25, { size: k ? 84 : 100, fill: k ? [WHITE, CYAN] : [YEL, '#ff9a00'], rot: -0.03 });
    else stamp(line, W / 2 + Math.sin(t * 60) * 9, 290 + Math.cos(t * 53) * 9, a - 0.2, { size: 150, fill: ['#ff7a7a', RED], rot: 0.05 });
    caption(t);
  }

  function run2(t) {
    var a = t - T.live2, wt = B.live2.from + a, G = goons[1], o = goonAt(G, wt), won = a >= B.winAt;
    var cam = keepIn({ cx: lerp(W / 2, o.x, ease((a - 0.3) * 2)), cy: lerp(H / 2, B.deckY - 150, ease((a - 0.3) * 2)), zoom: lerp(1, B.live2.zoom, ease((a - 0.3) * 2)) });
    liveScene(t, wt, cam, {});
    var sp = toScreen(cam, o.x, o.y - 95);
    if (!won && a > 0.5) speedLines(sp[0], sp[1], t, 0, 'rgba(255,255,255,.35)');
    if (won) {
      var d = a - B.winAt;
      stamp(C.telop.madeIt, 600, 290, d, { size: 120, fill: [WHITE, CYAN], rot: -0.06 });
      if (d > 0.5) { burst(640, 620, 340 + Math.sin(t * 20) * 14, t, '#ff9a00', YEL, 20); stamp(C.telop.booty, 640, 620, d - 0.5, { size: 230, fill: ['#fff7a0', '#ffb400'], rot: -0.05 }); }
    }
    hud(t, [won ? 1 : 0, 1], won ? 'joy' : 'grin');
    caption(t);
  }

  function run3(t) {
    var a = t - T.live3, wt = B.live3.from + a, G = goons[2], o = goonAt(G, wt), gone = a >= B.goneAt;
    var cam = { cx: W / 2, cy: H / 2 - ease((a - 2.2) / 2.5) * 210, zoom: 1 };
    liveScene(t, wt, cam, {});
    if (gone) {
      var d = a - B.goneAt, sp = toScreen(cam, o.x, o.y - 100);
      telop(C.telop.gone, W / 2, 745, { size: 70, fill: WHITE, edge: INK, skew: 0, alpha: clamp(d * 3, 0, 1) });
      if (d > 1) {   // a small arrow that keeps tracking him
        g.save(); g.strokeStyle = YEL; g.fillStyle = YEL; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(sp[0] - 250, sp[1] + 60); g.lineTo(sp[0] - 120, sp[1] + 14); g.stroke();
        g.beginPath(); g.moveTo(sp[0] - 96, sp[1] + 4); g.lineTo(sp[0] - 138, sp[1] - 6); g.lineTo(sp[0] - 124, sp[1] + 36); g.fill(); g.restore();
        telop(C.telop.stillGoing, sp[0] - 380, sp[1] + 80, { size: 44, fill: YEL, edge: INK, rot: -0.05 });
      }
    }
    hud(t, [1, gone ? 2 : 1], gone ? 'blank' : a > 1.9 ? 'worry' : 'grin');
    caption(t);
  }

  function endCard(t, a) {
    sunburst(t, '#12b886', '#0b7a8a', 16);
    telop(C.telop.results, W / 2, 100, { size: 80, fill: WHITE, edge: INK });
    var fates = [C.bust, C.booty, C.bust];
    goons.forEach(function (G, i) {
      var x = 400 + i * 560, win = fates[i] === C.booty, age = a - 0.3 - i * 0.35;
      if (age < 0) return;
      g.save(); g.translate(x, 600); g.scale(1.7, 1.7); chibi(G, { x: 0, y: -Math.abs(Math.sin(t * 6)) * (win ? 30 : 0), rot: win ? 0 : 0.25, sc: 1 / B.chibiScale, air: 0, land: age, face: win ? 'joy' : i ? 'blank' : 'scream', arms: win ? 'up' : 'swing' }, t); g.restore();
      telop(G.name, x, 660, { size: 40, fill: WHITE, edge: INK, skew: 0 });
      stamp(fates[i], x + 150, 250, age - 0.25, { size: 96, fill: win ? ['#fff7a0', '#ffb400'] : ['#ff7a7a', RED], rot: -0.16 });
    });
    if (a > 2) {
      g.save(); g.translate(W / 2, 770); rr(-190, -34, 380, 68, 12); g.fillStyle = YEL; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.font = '42px ' + FONT; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(C.telop.nextKicker, 0, 3); g.restore();
      stamp(C.telop.nextName, W / 2, 900, a - 2.6, { size: 124, fill: [WHITE, YEL], rot: -0.03 });
    }
    caption(t);
  }

  // ---------- one frame ----------
  function draw(t) {
    t = ((t % T.loop) + T.loop) % T.loop;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
    if (t < T.event) introCard(t);
    else if (t < T.live1) eventCard(t, t - T.event);
    else if (t < T.replay) run1(t);
    else if (t < T.live2) replay(t);
    else if (t < T.live3) run2(t);
    else if (t < T.end) run3(t);
    else endCard(t, t - T.end);
    // a quick white pop on every cut
    [T.event, T.live1, T.live2, T.live3, T.end].forEach(function (c) { var a = t - c; if (a >= 0 && a < 0.12) { g.fillStyle = 'rgba(255,255,255,' + (1 - a / 0.12) + ')'; g.fillRect(0, 0, W, H); } });
  }
  window.OMS_BOOTY_DRAW = draw;

  // ---------- sound: announcer lines, if the files are there ----------
  var clips = B.audio.map(function (c) { var a = new Audio(); a.preload = 'auto'; a.src = 'assets/audio/booty/' + c.file + '.mp3'; a.onerror = function () { a.dead = true; }; return { at: c.at, el: a }; });
  var soundOn = false;
  function cue(prev, now) { if (!soundOn) return; clips.forEach(function (c) { if (!c.el.dead && c.at > prev && c.at <= now) { c.el.currentTime = 0; c.el.play().catch(function () {}); } }); }

  // ---------- run ----------
  function fit() { var k = Math.min(window.innerWidth / W, window.innerHeight / H); cv.style.transform = 'translate(' + (window.innerWidth - W * k) / 2 + 'px,' + (window.innerHeight - H * k) / 2 + 'px) scale(' + k + ')'; }
  window.addEventListener('resize', fit); fit();
  var q = new URLSearchParams(location.search), still = q.get('t'), t0 = null, last = -1;
  function restart() { t0 = null; last = -1; clips.forEach(function (c) { c.el.pause(); }); }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'f' || e.key === 'F') { soundOn = true; if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); restart(); }
    if (e.key === 'r' || e.key === 'R') restart();
  });
  window.addEventListener('click', function () { soundOn = true; restart(); });
  function frame(now) {
    if (t0 == null) t0 = now;
    var t = ((now - t0) / 1000) % T.loop;
    if (t < last) last = -1;
    cue(last, t); last = t;
    draw(t); requestAnimationFrame(frame);
  }
  function go() { if (still != null) draw(parseFloat(still)); else if (!q.has('manual')) requestAnimationFrame(frame); }
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Dela Gothic One"').then(go, go); else go();
})();
