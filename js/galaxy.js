/* OMNISCREEN Galaxy Map (galaxy.html): a standalone store TV page that tells the story of every
   Lancer table on one living galaxy map.  The loop: a title card, then Halas where both tables began,
   then the camera flies each table's route out to its mission, with a trailer card for each, then a
   closing overview.  The map never sits still: stars drift and twinkle, blink gates flicker, ships run
   the lanes, and faction borders breathe.
   Map data: js/galaxy-data.js.  Words: js/galaxy-tables.js.  Numbers: OMS.CONFIG.galaxy in js/config.js.
   URL options: ?hold=N freezes on step N (0 title, 1 start, then each table, then the finale).
   ?fps=1 shows a frame counter.  ?maxfps=N changes the frame cap (0 = none).  ?lite=1 stills the small map motion (ships, twinkles, gates, borders)
   to test whether that motion is what makes a browser stutter.
   Press F for full screen. */
(function () {
  'use strict';
  var OMS = window.OMS, G = OMS.GALAXY, T = OMS.GALAXY_TABLES, C = OMS.CONFIG.galaxy;
  var NS = 'http://www.w3.org/2000/svg';
  var W = OMS.CONFIG.stage.width, H = OMS.CONFIG.stage.height, ASPECT = W / H;
  var stage = document.getElementById('stage');
  var svg = document.getElementById('map');
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Stage fit ----------
  function fit() {
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    stage.style.transform = 'translate(' + (window.innerWidth - W * s) / 2 + 'px,' + (window.innerHeight - H * s) / 2 + 'px) scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  fit();
  document.addEventListener('keydown', function (e) {
    if (e.key === 'f' || e.key === 'F') {
      if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {});
    }
  });

  // ---------- SVG helpers ----------
  function el(name, attrs, parent, text) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  var layer = {};
  ['twinkle', 'regions', 'lanes', 'lines', 'routes', 'worlds', 'ships', 'missions'].forEach(function (k) {
    layer[k] = el('g', { 'class': 'l-' + k }, svg);
  });

  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
  var R0 = rng(C.seed);

  // ---------- Star field: canvases drawn once, then moved only by CSS transforms ----------
  // The browser hands CSS transforms to the graphics card, so the camera and the title spin never
  // redraw the stars.  Far layer for parallax, the spiral arms, and a soft bloom copy for the spin.
  var sky = $('sky'), skyEl = {};
  var q0 = new URLSearchParams(location.search);
  function canvasLayer(draw, key, pad) {
    var S = key === 'far' ? C.farScale : C.starScale, size = Math.round((1932 + pad * 2) * S);
    var cv = document.createElement('canvas');
    cv.width = cv.height = size;
    var g = cv.getContext('2d');
    g.translate(pad * S, pad * S);
    draw(g, S);
    // Glow pass: a soft, blurred copy added back on top, so the arms bloom.
    var q = document.createElement('canvas');
    q.width = q.height = Math.round(size / 4);
    var qg = q.getContext('2d');
    qg.filter = 'blur(' + C.glowBlur + 'px)';
    qg.drawImage(cv, 0, 0, q.width, q.height);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = C.glow;
    g.drawImage(q, 0, 0, size, size);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    cv.className = 'sky-' + key;
    sky.appendChild(cv);
    skyEl[key] = { cv: cv, pad: pad, scale: S };
    if (key === 'near') {
      // Half-size copies for the title spin: the galaxy is small on screen then, and a smaller picture
      // turns faster.  One is plain, one has the extra bloom baked in; the bloom one fades out as it settles.
      ['spin', 'spinGlow'].forEach(function (name) {
        var h = document.createElement('canvas');
        h.width = h.height = Math.round(size / 2);
        var hg = h.getContext('2d');
        hg.drawImage(cv, 0, 0, h.width, h.height);
        if (name === 'spinGlow') {
          hg.globalCompositeOperation = 'lighter';
          hg.globalAlpha = C.spinBloom;
          hg.drawImage(cv, 0, 0, h.width, h.height);
        }
        h.className = 'sky-spin'; sky.appendChild(h); skyEl[name] = { cv: h, pad: 0 };
      });
    }
  }
  var CX = 966, CY = 966;
  canvasLayer(function (g, S) {
    for (var i = 0; i < C.farStars; i++) {
      g.fillStyle = 'rgba(170,190,235,' + (0.12 + R0() * 0.35) + ')';
      g.fillRect((R0() * 2700 - 380) * S, (R0() * 2700 - 380) * S, 1, 1);
    }
  }, 'far', 400);
  canvasLayer(function (g, S) {
    var cx = CX * S, cy = CY * S, R = C.galaxyRadius * S, tanP = Math.tan(C.armPitchDeg * Math.PI / 180);
    var haze = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05);
    haze.addColorStop(0, 'rgba(70,90,160,.22)'); haze.addColorStop(.6, 'rgba(45,60,120,.09)'); haze.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = haze; g.beginPath(); g.arc(cx, cy, R * 1.05, 0, 2 * Math.PI); g.fill();
    for (var i = 0; i < C.stars; i++) {
      var arm = i % C.arms, u = R0();
      var rad = R * (0.16 + 0.84 * Math.pow(u, 0.85));
      var th = arm * 2 * Math.PI / C.arms + C.armWinding * Math.log(rad / (R * 0.16)) / tanP;
      var spread = C.armSpread * rad * 0.45;
      var x = cx + rad * Math.cos(th) + gauss(R0) * spread, y = cy + rad * Math.sin(th) + gauss(R0) * spread;
      if (R0() < 0.14) { var a2 = R0() * 2 * Math.PI, d2 = R * Math.sqrt(R0()); x = cx + d2 * Math.cos(a2); y = cy + d2 * Math.sin(a2); }
      var b = 0.35 + R0() * 0.65, rr = R0();
      if (rr < 0.015) g.fillStyle = 'rgba(255,110,170,' + b + ')';          // glowing gas knots along the arms
      else if (rr < 0.09) g.fillStyle = 'rgba(255,225,190,' + b + ')';     // old yellow stars
      else if (rr < 0.16) g.fillStyle = 'rgba(150,210,255,' + b + ')';     // hot young blue stars
      else g.fillStyle = 'rgba(' + (140 + (rr * 60 | 0)) + ',' + (165 + (rr * 50 | 0)) + ',235,' + b + ')';
      var sz = (R0() < 0.05 ? 2.4 : 1.15) * S * 0.8;
      g.fillRect(x, y, sz, sz);
    }
    var glow = g.createRadialGradient(cx, cy, 0, cx, cy, 260 * S);
    glow.addColorStop(0, 'rgba(255,236,180,.95)'); glow.addColorStop(.12, 'rgba(250,215,140,.55)');
    glow.addColorStop(.45, 'rgba(200,170,110,.14)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, 260 * S, 0, 2 * Math.PI); g.fill();
    for (var j = 0; j < C.bulgeStars; j++) {
      var bd = Math.abs(gauss(R0)) * 95 * S, ba = R0() * 2 * Math.PI;
      g.fillStyle = 'rgba(255,230,180,' + (0.2 + R0() * 0.5) + ')';
      g.fillRect(cx + bd * Math.cos(ba), cy + bd * Math.sin(ba) * 0.9, S * 0.9, S * 0.9);
    }
  }, 'near', 0);
  for (var tw = 0; tw < C.twinkles; tw++) {
    var ta = R0() * 2 * Math.PI, td = C.galaxyRadius * Math.sqrt(R0());
    el('circle', { cx: CX + td * Math.cos(ta), cy: CY + td * Math.sin(ta), r: 1.4 + R0() * 1.6, 'class': 'twinkle',
      style: 'animation-duration:' + (2.5 + R0() * 4).toFixed(2) + 's;animation-delay:-' + (R0() * 6).toFixed(2) + 's' }, layer.twinkle);
  }

  // ---------- Regions (breathing borders), lines, labels ----------
  var colorVar = { union: '--union', ktb: '--ktb', ha: '--ha', ssc: '--ssc', aun: '--aun', ipsn: '--ipsn' };
  function cssColor(key) { return getComputedStyle(document.documentElement).getPropertyValue(colorVar[key]).trim(); }
  G.regions.forEach(function (g, i) {
    var col = cssColor(g.color);
    el('circle', { cx: g.x, cy: g.y, r: g.r, fill: col, 'class': 'region' }, layer.regions);
    el('circle', { cx: g.x, cy: g.y, r: g.r, stroke: col, 'class': 'border', style: 'animation-delay:-' + (i * 1.7) + 's' }, layer.regions);
    el('text', { x: g.lx, y: g.ly, fill: col, 'class': 'region-name' }, layer.regions, g.name);
  });
  el('ellipse', { cx: 975, cy: 1235, rx: 235, ry: 72, fill: '#ff4d6d', 'class': 'deadreach' }, layer.regions);
  el('text', { x: 1150, y: 1262, 'class': 'region-name', fill: '#ff6b85', 'text-anchor': 'start' }, layer.regions, 'THE DEAD REACH');
  el('text', { x: 966, y: 935, 'class': 'core-label' }, layer.regions, 'GALACTIC CORE');
  el('path', { d: 'M340,1325 C520,1810 1400,1810 1590,1325', 'class': 'cascade' }, layer.lines);
  el('text', { 'class': 'cascade-name', transform: 'translate(1520 1525) rotate(-48)' }, layer.lines, 'THE CASCADE LINE');
  el('text', { 'class': 'cascade-note', transform: 'translate(1552 1560) rotate(-48)' }, layer.lines, 'rimward edge of the Diaspora');
  el('text', { 'class': 'big-label', transform: 'translate(335 1530) rotate(33)' }, layer.lines, 'THE DIASPORA');
  el('text', { 'class': 'longrim', transform: 'translate(1722 1040) rotate(78)' }, layer.lines, 'THE LONG RIM');

  // Dawnline Shore cluster
  var D = G.dawnline, dr = rng(C.seed + 11);
  el('ellipse', { cx: D.x, cy: D.y, rx: D.rx, ry: D.ry, fill: 'var(--dawn)', 'class': 'region' }, layer.regions);
  el('ellipse', { cx: D.x, cy: D.y, rx: D.rx, ry: D.ry, stroke: 'var(--dawn)', 'class': 'border' }, layer.regions);
  for (var k = 0; k < 12; k++) {
    var a = k / 12 * 2 * Math.PI + dr() * 0.4, f = 0.35 + dr() * 0.55;
    el('circle', { cx: D.x + Math.cos(a) * D.rx * f, cy: D.y + Math.sin(a) * D.ry * f, r: 3.2, 'class': 'dawn-dot' }, layer.worlds);
  }
  el('text', { x: D.x, y: D.y - D.ry - 26, 'class': 'dawn-name' }, layer.worlds, D.name);
  el('text', { x: D.x, y: D.y - D.ry - 8, 'class': 'dawn-note' }, layer.worlds, D.note);

  // ---------- Worlds ----------
  var places = { dawnline: { x: D.x, y: D.y, name: 'The Dawnline Shore' }, Cradle: { x: 966, y: 1418, name: 'Cradle' } };
  var missionAt = {};
  G.missions.forEach(function (m) { missionAt[m.at] = true; });
  function label(x, y, name, note, left, nameCls) {
    var gap = missionAt[name] ? 26 : 12, dx = left ? -gap : gap, anchor = left ? 'end' : 'start';
    el('text', { x: x + dx, y: y - 2, 'class': 'w-name ' + (nameCls || ''), 'text-anchor': anchor }, layer.worlds, name);
    if (note) el('text', { x: x + dx, y: y + 13, 'class': 'w-note', 'text-anchor': anchor }, layer.worlds, note);
  }
  G.worlds.forEach(function (w) {
    places[w.name] = w;
    el('circle', { cx: w.x, cy: w.y, r: 11, 'class': 'w-halo ' + w.kind }, layer.worlds);
    el('circle', { cx: w.x, cy: w.y, r: 5, 'class': 'w-dot ' + w.kind }, layer.worlds);
    label(w.x, w.y, w.name, w.note, w.left, w.kind);
  });
  G.canon.forEach(function (w) {
    places[w.name] = w;
    var col = cssColor(w.faction), rr = w.big ? 8 : 6;
    el('circle', { cx: w.x, cy: w.y, r: rr + 6, stroke: col, 'class': 'canon-ring' }, layer.worlds);
    el('circle', { cx: w.x, cy: w.y, r: rr, fill: col, 'class': 'w-dot' }, layer.worlds);
    label(w.x, w.y, w.name, w.note, w.left, 'c-' + w.faction);
  });
  el('circle', { cx: 966, cy: 1418, r: 16, fill: '#ffffff', opacity: 0.12 }, layer.worlds);
  el('path', { d: star(966, 1418, 9, 4), fill: '#fff' }, layer.worlds);
  el('text', { x: 966, y: 1394, 'class': 'cradle-name', 'text-anchor': 'middle' }, layer.worlds, 'CRADLE');
  el('text', { x: 966, y: 1446, 'class': 'w-note', 'text-anchor': 'middle' }, layer.worlds, 'Sol, Union capital');
  function star(x, y, Ro, Ri) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? Ri : Ro; p.push((x + d * Math.cos(a)).toFixed(1) + ',' + (y + d * Math.sin(a)).toFixed(1)); }
    return 'M' + p.join('L') + 'Z';
  }

  // ---------- Blink gates and lane traffic ----------
  var gateAt = {};
  (G.gates || []).forEach(function (name) {
    var p = places[name]; if (!p) return;
    var gx = name === 'dawnline' ? p.x - D.rx - 10 : p.x, gy = p.y, r = name === 'dawnline' ? 6 : 15;
    gateAt[name] = { x: gx, y: gy };
    el('rect', { x: gx - r, y: gy - r, width: r * 2, height: r * 2, transform: 'rotate(45 ' + gx + ' ' + gy + ')', 'class': 'gate', style: 'animation-delay:-' + (R0() * 4).toFixed(2) + 's' }, layer.lanes);
  });
  function bez(a, c, b, t) { var u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; }
  function ctrl(a, b, bendShare) {
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1, bend = len * bendShare;
    return { x: (a.x + b.x) / 2 - dy / len * bend, y: (a.y + b.y) / 2 + dx / len * bend, len: len };
  }
  var ships = [];
  (G.lanes || []).forEach(function (ln) {
    var a = gateAt[ln[0]] || places[ln[0]], b = gateAt[ln[1]] || places[ln[1]];
    if (!a || !b) return;
    var c = ctrl(a, b, 0.08);
    el('path', { d: 'M' + a.x + ',' + a.y + ' Q' + c.x + ',' + c.y + ' ' + b.x + ',' + b.y, 'class': 'lane' }, layer.lanes);
    for (var i = 0; i < C.shipsPerLane; i++) {
      var g = el('g', { 'class': 'ship' }, layer.ships);
      var tail = el('line', { 'class': 'ship-tail' }, g), dot = el('circle', { r: 2.4, 'class': 'ship-dot' }, g);
      ships.push({ a: a, b: b, c: c, t: R0(), dir: i % 2 ? -1 : 1, speed: C.shipSpeed * (0.7 + R0() * 0.6) / c.len, wait: 0, g: g, tail: tail, dot: dot });
    }
  });
  function gateFlash(p) {
    var f = el('circle', { cx: p.x, cy: p.y, r: 6, 'class': 'gate-flash' }, layer.ships);
    setTimeout(function () { f.remove(); }, 1300);
  }
  function moveShips(dt) {
    ships.forEach(function (s) {
      if (s.wait > 0) { s.wait -= dt; s.g.style.opacity = 0; if (s.wait <= 0) gateFlash(s.dir > 0 ? s.a : s.b); return; }
      s.t += s.dir * s.speed * dt;
      if (s.t > 1 || s.t < 0) {
        gateFlash(s.t > 1 ? s.b : s.a);
        s.t = s.t > 1 ? 1 : 0; s.dir = -s.dir; s.wait = 1.5 + Math.random() * 5;
        return;
      }
      var p = bez(s.a, s.c, s.b, s.t), q = bez(s.a, s.c, s.b, Math.max(0, Math.min(1, s.t - s.dir * 0.035)));
      var fade = Math.min(1, Math.min(s.t, 1 - s.t) * 12);
      s.g.style.opacity = fade;
      s.dot.setAttribute('cx', p.x.toFixed(1)); s.dot.setAttribute('cy', p.y.toFixed(1));
      s.tail.setAttribute('x1', p.x.toFixed(1)); s.tail.setAttribute('y1', p.y.toFixed(1));
      s.tail.setAttribute('x2', q.x.toFixed(1)); s.tail.setAttribute('y2', q.y.toFixed(1));
    });
  }

  // ---------- Baked map: the still parts of the map drawn once into a picture ----------
  // Firefox redraws every word and shape of an SVG whenever the camera moves, which is what made the
  // flights stutter.  So the parts that never move on their own (region fills, names, worlds, lanes,
  // the Cascade Line) are copied into one big picture at start, and the camera only slides and scales
  // it, like the stars.  Borders, gates, ships, routes and missions stay live in the SVG.
  var LIVE = /\b(border|deadreach|gate)\b/, BAKE_PAD = 260;
  var STYLE_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap',
    'opacity', 'font-family', 'font-size', 'font-weight', 'letter-spacing', 'text-anchor'];
  function bakeMap() {
    var MS = C.mapScale, size = Math.round((1932 + BAKE_PAD * 2) * MS), out = [];
    ['regions', 'lanes', 'lines', 'worlds'].forEach(function (k) {
      Array.prototype.slice.call(layer[k].children).forEach(function (n) {
        if (LIVE.test(n.getAttribute('class') || '')) return;
        var cs = getComputedStyle(n), c = n.cloneNode(true);
        c.removeAttribute('class');
        c.setAttribute('style', STYLE_PROPS.map(function (pr) { return pr + ':' + cs.getPropertyValue(pr); }).join(';'));
        out.push(new XMLSerializer().serializeToString(c));
        n.remove();
      });
    });
    var src = '<svg xmlns="' + NS + '" width="' + size + '" height="' + size + '" viewBox="' + (-BAKE_PAD) + ' ' + (-BAKE_PAD) + ' ' +
      (1932 + BAKE_PAD * 2) + ' ' + (1932 + BAKE_PAD * 2) + '">' + out.join('') + '</svg>';
    var cv = document.createElement('canvas');
    cv.width = cv.height = size; cv.className = 'sky-map';
    sky.appendChild(cv);
    skyEl.map = { cv: cv, pad: BAKE_PAD, scale: MS };
    var img = new Image();
    // Draw it before the loop starts, so the one-time cost lands on the black opening frame, not mid-spin.
    img.onload = img.onerror = function () { if (img.naturalWidth) cv.getContext('2d').drawImage(img, 0, 0, size, size); mapReady = true; if (onMapReady) onMapReady(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }
  var mapReady = false, onMapReady = null;
  bakeMap();

  // ---------- Tables: map markers, routes ----------
  var words = {};
  T.tables.forEach(function (t) { words[t.id] = t; });
  var tables = G.missions.map(function (m) {
    var p = places[m.at], w = words[m.id] || { game: m.id };
    if (!p) { console.warn('galaxy: no place called ' + m.at); return null; }
    var g = el('g', { 'class': 'mission', style: '--pulse:' + C.pulseSeconds + 's' }, layer.missions);
    el('circle', { cx: p.x, cy: p.y, r: 18, stroke: m.color, 'class': 'm-pulse' }, g);
    el('circle', { cx: p.x, cy: p.y, r: 18, stroke: m.color, 'class': 'm-ring' }, g);
    el('path', { d: 'M' + p.x + ',' + (p.y - 10) + 'L' + (p.x + 10) + ',' + p.y + 'L' + p.x + ',' + (p.y + 10) + 'L' + (p.x - 10) + ',' + p.y + 'Z', fill: m.color, 'class': 'm-diamond' }, g);
    var tx = p.x + (m.tx != null ? m.tx : 28), ty = p.y + (m.ty != null ? m.ty : -78);
    var tag = el('g', { 'class': 'm-tag' }, g);
    var tw = Math.max(170, w.game.length * 10.6 + 28);
    if (m.tx != null && m.tx < 0) tx = p.x + m.tx - tw;
    var lx = tx > p.x ? tx : tx + tw, ly = ty > p.y ? ty : ty + 48;
    el('line', { x1: p.x, y1: p.y, x2: lx, y2: ly, stroke: m.color, 'stroke-width': 1.5 }, tag);
    el('rect', { x: tx, y: ty, width: tw, height: 48, rx: 4, stroke: m.color }, tag);
    el('text', { x: tx + 12, y: ty + 17, 'class': 'm-kicker' }, tag, m.start ? 'WHERE IT BEGAN' : 'MISSION LOCATION');
    el('text', { x: tx + 12, y: ty + 38, 'class': 'm-game', fill: m.color }, tag, w.game);
    return { m: m, w: w, p: p, g: g, place: p.name || m.at };
  }).filter(Boolean);
  var start = tables.filter(function (x) { return x.m.start; })[0];
  tables.forEach(function (x) {
    if (!start || x === start) return;
    var c = ctrl(start.p, x.p, 0.18);
    var d = 'M' + start.p.x + ',' + start.p.y + ' Q' + c.x.toFixed(1) + ',' + c.y.toFixed(1) + ' ' + x.p.x + ',' + x.p.y;
    x.c = c;
    x.route = el('path', { d: d, stroke: x.m.color, 'class': 'route' }, layer.routes);
    x.glow = el('path', { d: d, stroke: x.m.color, 'class': 'trail-glow', pathLength: 1 }, layer.routes);
    x.trail = el('path', { d: d, stroke: x.m.color, 'class': 'trail', pathLength: 1 }, layer.routes);
    x.head = el('circle', { r: 7, fill: x.m.color, 'class': 'head' }, layer.routes);
    setTrail(x, 0);
  });
  function setTrail(x, t) {
    if (!x.trail) return;
    x.trail.style.strokeDashoffset = x.glow.style.strokeDashoffset = (1 - t).toFixed(4);
    var p = bez(start.p, x.c, x.p, t);
    x.head.setAttribute('cx', p.x); x.head.setAttribute('cy', p.y);
    x.head.style.opacity = t > 0 && t < 1 ? 1 : 0;
  }

  // ---------- HUD ----------
  $('brand').textContent = G.title;
  $('brand-sub').textContent = G.subtitle;
  var chips = $('chips');
  tables.forEach(function (x) {
    var li = document.createElement('li');
    li.style.setProperty('--c', x.m.color);
    li.innerHTML = '<i></i><span></span>';
    li.querySelector('span').textContent = x.w.game;
    chips.appendChild(li);
    x.chip = li;
  });
  $('title-legal').textContent = T.title.legal;
  $('tpl-legal').textContent = T.title.legal;

  var card = $('card');
  function fill(cls, text) { var n = card.querySelector('.' + cls); n.textContent = text || ''; n.style.display = text ? '' : 'none'; return n; }
  function showCard(x, finale) {
    card.classList.remove('show');
    if (!x && !finale) return;
    setTimeout(function () {
      var w = x ? x.w : T.finale, col = x ? x.m.color : '#ffb35c';
      card.style.setProperty('--c', col);
      fill('k', x ? (w.kicker || ('GM ' + (w.gm || '').toUpperCase())) : T.finale.kicker);
      fill('g', w.game);
      fill('at', x ? x.place.toUpperCase() : '');
      fill('tag', w.tagline);
      fill('stakes', x && w.stakes);
      var last = card.querySelector('.last');
      last.style.display = x && w.lastSession ? '' : 'none';
      last.querySelector('span').textContent = x ? w.lastSession || '' : '';
      var pips = card.querySelector('.pips');
      pips.innerHTML = '';
      if (x && w.progress) {
        var lab = document.createElement('b'); lab.textContent = w.progress.label + '  ' + w.progress.done + ' / ' + w.progress.total; pips.appendChild(lab);
        for (var i = 0; i < w.progress.total; i++) { var p = document.createElement('i'); if (i < w.progress.done) p.className = 'done'; pips.appendChild(p); }
      }
      pips.style.display = x && w.progress ? '' : 'none';
      card.classList.add('show');
    }, 500);
  }

  // ---------- Camera ----------
  function fitBox(b) {
    var x = b[0], y = b[1], w = b[2], h = b[3];
    if (w / h < ASPECT) { var nw = h * ASPECT; x -= (nw - w) / 2; w = nw; } else { var nh = w / ASPECT; y -= (nh - h) / 2; h = nh; }
    return [x, y, w, h];
  }
  var OVERVIEW = fitBox(C.overviewBox);
  function boxAt(p, w) { var h = w / ASPECT; return [p.x - w * C.focusAnchor[0], p.y - h * C.focusAnchor[1], w, h]; }
  function scaleBox(b, s) { var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2; return [cx - b[2] * s / 2, cy - b[3] * s / 2, b[2] * s, b[3] * s]; }
  function lerpBox(a, b, e) { return a.map(function (v, i) { return v + (b[i] - v) * e; }); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  var cam = OVERVIEW.slice();
  var spinning = false;
  function setCam(b) {
    cam = b;
    svg.setAttribute('viewBox', b.map(function (v) { return v.toFixed(2); }).join(' '));
    var k = W / b[2], S = C.starScale, FS = skyEl.far.scale;
    // Far stars trail the camera a little (parallax).
    var dx = (b[0] + b[2] / 2 - CX) * C.parallax, dy = (b[1] + b[3] / 2 - 1300) * C.parallax, fp = skyEl.far.pad;
    skyEl.far.cv.style.transform = 'translate(' + ((dx - fp - b[0]) * k).toFixed(2) + 'px,' + ((dy - fp - b[1]) * k).toFixed(2) + 'px) scale(' + (k / FS).toFixed(5) + ')';
    var mp = skyEl.map.pad;
    skyEl.map.cv.style.transform = 'translate(' + ((-mp - b[0]) * k).toFixed(2) + 'px,' + ((-mp - b[1]) * k).toFixed(2) + 'px) scale(' + (k / skyEl.map.scale).toFixed(5) + ')';
    if (!spinning) skyEl.near.cv.style.transform = 'translate(' + (-b[0] * k).toFixed(2) + 'px,' + (-b[1] * k).toFixed(2) + 'px) scale(' + (k / S).toFixed(5) + ')';
  }

  // A shot is a function of elapsed seconds that returns a camera box.  One runs at a time.
  var shot = null;
  function play(fn, secs, done) { shot = { fn: fn, t0: performance.now(), secs: secs, done: done }; }
  function flyTo(box, secs, done) {
    var from = cam.slice();
    play(function (t) { return lerpBox(from, box, ease(Math.min(1, t / secs))); }, secs, done);
  }
  function holdOn(box, secs) {
    play(function (t) { return scaleBox(box, 1 - C.driftZoom * Math.min(1, t / secs)); }, secs, null);
  }
  function flyRoute(x, secs, done) {
    var from = cam.slice();
    play(function (t) {
      var k = Math.min(1, t / secs), e = ease(k);
      var p = bez(start.p, x.c, x.p, e);
      var w = C.focusWidth * (1 + (C.routeZoomOut - 1) * Math.sin(Math.PI * e));
      setTrail(x, e);
      var b = boxAt(p, w);
      return k < 0.15 ? lerpBox(from, b, k / 0.15) : b;
    }, secs, done);
  }

  var last = performance.now();
  var lite = q0.has('lite');
  if (lite) document.body.classList.add('lite');
  // The meter also keeps the worst frame seen in each part of the loop, so a stutter can be pinned down.
  var meter = q0.has('fps') ? $('fps') : null, fpsN = 0, fpsT = performance.now(), fpsLow = 999, stepTag = 'title', worstBy = {}, bootT = performance.now();
  if (meter) meter.style.display = 'block';
  // Cap the work at C.maxFps.  A 240 Hz monitor fires four frames for every one a TV needs, and each
  // camera move makes the browser repaint the whole map.  ?maxfps=N overrides it (0 = no cap).
  var maxFps = q0.has('maxfps') ? (parseFloat(q0.get('maxfps')) || 0) : C.maxFps, minGap = maxFps > 0 ? 1000 / maxFps - 1.5 : 0;
  function frame() {
    var now = performance.now();
    if (now - last < minGap) { requestAnimationFrame(frame); return; }
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (shot) {
      var t = (now - shot.t0) / 1000;
      setCam(shot.fn(Math.min(t, shot.secs)));
      if (t >= shot.secs && shot.done) { var d = shot.done; shot.done = null; d(); }
    }
    if (!lite) moveShips(dt);
    if (meter) {
      fpsN++;
      if (dt > 0 && now - bootT > 2000) { fpsLow = Math.min(fpsLow, 1 / dt); worstBy[stepTag] = Math.min(worstBy[stepTag] || 999, 1 / dt); }
      if (now - fpsT > 1000) {
        meter.textContent = Math.round(fpsN * 1000 / (now - fpsT)) + ' fps  (worst frame ' + Math.round(fpsLow) + ')\nworst by part: ' +
          Object.keys(worstBy).map(function (k) { return k + ' ' + Math.round(worstBy[k]); }).join(', ');
        fpsN = 0; fpsT = now; fpsLow = 999;
      }
    }
    requestAnimationFrame(frame);
  }

  // ---------- Title: the galaxy spins, tilted, then settles face-on into the map ----------
  // The same arms canvas the map uses, turned with a CSS transform.  Its last frame is the map's own
  // transform, so the hand-off can't be seen.
  function smooth(t) { return t * t * (3 - 2 * t); }
  function drawHero(p) {
    var S = C.starScale, ob = OVERVIEW, k1 = W / ob[2];
    var settle = smooth(Math.max(0, (p - C.spinSettleAt) / (1 - C.spinSettleAt)));
    var k0 = C.spinRadiusPx / C.galaxyRadius;
    var k = k0 + (k1 - k0) * settle;
    var x0 = W / 2, y0 = H / 2, x1 = (CX - ob[0]) * k1, y1 = (CY - ob[1]) * k1;
    var cx = x0 + (x1 - x0) * settle, cy = y0 + (y1 - y0) * settle;
    var tilt = C.spinTilt + (1 - C.spinTilt) * settle;
    var ang = -C.spinTurns * 2 * Math.PI * Math.pow(1 - p, 2.2);
    var m = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px) scale(1,' + tilt.toFixed(4) + ') rotate(' + ang.toFixed(5) + 'rad) scale(' + (k / S).toFixed(5) + ') translate(' + (-CX * S).toFixed(1) + 'px,' + (-CY * S).toFixed(1) + 'px)';
    skyEl.spinGlow.cv.style.transform = m + ' scale(2)';
    skyEl.spinGlow.cv.style.opacity = (1 - settle).toFixed(3);
    // The plain copy only needs drawing once the glow starts to fade.  A hidden layer costs nothing.
    skyEl.spin.cv.style.transform = m + ' scale(2)';
    skyEl.spin.cv.style.visibility = spinning && settle > 0 ? 'visible' : 'hidden';
    skyEl.far.cv.style.opacity = (0.4 + 0.6 * settle).toFixed(3);
  }
  function spinMode(on) {
    spinning = on;
    skyEl.spinGlow.cv.style.visibility = on ? 'visible' : 'hidden';
    if (!on) skyEl.spin.cv.style.visibility = 'hidden';
    // Kept on screen at almost no opacity during the spin, so the browser has it ready when the map appears.
    skyEl.near.cv.style.opacity = on ? '0.002' : '';
  }
  function spin(secs, done) {
    spinMode(true);
    var t0 = performance.now(), prev = -1e9;
    (function step() {
      var now = performance.now();
      if (now - prev < minGap) return requestAnimationFrame(step);
      prev = now;
      var p = Math.min(1, (now - t0) / 1000 / secs);
      drawHero(p);
      if (p < 1) return requestAnimationFrame(step);
      spinMode(false);
      setCam(cam);
      if (done) done();
    })();
  }

  // ---------- The story ----------
  var others = tables.filter(function (x) { return x !== start; });
  var steps = ['title', 'start'].concat(others.map(function (x, i) { return i; }), ['finale']);
  var q = new URLSearchParams(location.search);
  var hold = q.has('hold') ? Math.max(0, Math.min(steps.length - 1, parseInt(q.get('hold'), 10) || 0)) : null;
  var timer = null;

  function light(on, routesUpTo) {
    tables.forEach(function (x, i) {
      var lit = on === 'all' || x === on;
      x.g.classList.toggle('on', lit);
      x.chip.classList.toggle('on', lit && on !== 'all');
      if (x.route) x.route.classList.toggle('on', lit);
    });
    svg.classList.toggle('dimmed', on !== 'all' && on != null);
  }
  function next(i, secs) {
    if (hold != null) return;
    clearTimeout(timer);
    // The loop wraps through black: fade out at the end of the last step, fade in on the title.
    if (i === steps.length - 1) setTimeout(function () { $('fade').classList.add('on'); }, (secs - C.fadeSeconds) * 1000);
    timer = setTimeout(function () { go((i + 1) % steps.length); }, secs * 1000);
  }
  // One full loop, in seconds.  tools/render-galaxy.js reads this to record exactly one seamless cycle.
  window.OMS_GALAXY_LOOP_SECONDS = (C.titleSeconds + C.mapRevealSeconds) + (C.startSeconds + C.flySeconds) +
    G.missions.filter(function (m) { return !m.start; }).length * (C.backSeconds + C.routeSeconds + C.tableSeconds) +
    (C.finaleSeconds + C.flySeconds);
  function go(i) {
    var s = steps[i], instant = hold != null;
    stepTag = typeof s === 'number' ? others[s].m.id : s;
    if (instant) $('fade').classList.remove('on');
    $('title').classList.toggle('show', s === 'title');
    document.body.classList.toggle('titling', s === 'title');
    if (s === 'title') {
      $('fade').classList.remove('on');
      others.forEach(function (x) { setTrail(x, 0); });
      light(null); showCard(null);
      shot = null; setCam(OVERVIEW);
      if (instant) { spinMode(true); drawHero(q.has('p') ? parseFloat(q.get('p')) : 0.2); return; }
      setTimeout(function () { $('title').classList.remove('show'); }, C.titleSeconds * C.spinSettleAt * 1000);
      spin(C.titleSeconds, function () { document.body.classList.remove('titling'); holdOn(OVERVIEW, C.mapRevealSeconds + C.flySeconds); });
      return next(i, C.titleSeconds + C.mapRevealSeconds);
    }
    if (s === 'start') {
      light(start); showCard(start);
      var sb = boxAt(start.p, C.focusWidth);
      if (instant) setCam(sb); else flyTo(sb, C.flySeconds, function () { holdOn(sb, C.startSeconds); });
      return next(i, C.startSeconds + C.flySeconds);
    }
    if (s === 'finale') {
      light('all'); showCard(null, true);
      others.forEach(function (x) { setTrail(x, 1); });
      // The finale card takes the bottom right, so the map slides up and left to keep every mission tag clear.
      var fb = [OVERVIEW[0] + C.finaleShift[0], OVERVIEW[1] + C.finaleShift[1], OVERVIEW[2], OVERVIEW[3]];
      if (instant) setCam(fb); else flyTo(fb, C.flySeconds, function () { holdOn(fb, C.finaleSeconds); });
      return next(i, C.finaleSeconds + C.flySeconds);
    }
    var x = others[s];
    others.forEach(function (o, j) { if (j < s) setTrail(o, 1); });
    light(x); showCard(null);
    var end = boxAt(x.p, C.focusWidth);
    if (instant) { setTrail(x, 1); setCam(end); showCard(x); return; }
    setTrail(x, 0);
    var ride = function () {
      flyRoute(x, C.routeSeconds, function () { showCard(x); holdOn(end, C.tableSeconds); });
    };
    flyTo(boxAt(start.p, C.focusWidth), C.backSeconds, ride);
    next(i, C.backSeconds + C.routeSeconds + C.tableSeconds);
  }

  setCam(OVERVIEW);
  requestAnimationFrame(frame);
  function begin() { go(hold != null ? hold : 0); }
  if (mapReady) begin(); else onMapReady = begin;
})();
