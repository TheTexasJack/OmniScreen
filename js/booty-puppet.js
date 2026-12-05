/* BOOTY OR BUST! cutout puppets (booty.html).  An actor is a set of flat drawn parts.  The code moves the parts
   like a paper doll: each part hangs from a hinge on its parent, and the whole puppet can squash, tumble, and
   turn edge-on like a sheet of paper.  Where the parts sit and hinge: js/booty-actors.js, made by
   tools/slice-actors.py from the artist's sheets.  Numbers: booty.puppet and booty.swagger in js/config.js. */
(function (root) {
  'use strict';
  var OMS = root.OMS, ACTORS = OMS.BOOTY_ACTORS || {}, B = OMS.CONFIG.booty, P = B.puppet, art = {};
  var PI = Math.PI, TAU = PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function ease(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }

  // ---------- loading ----------
  // An actor's image is kept at full size and at smaller sizes, each half the one before.  The show draws from
  // the copy closest to the size on screen, so the thick outlines stay clean in a wide shot and in a close-up.
  // Each size also gets a copy in one dark colour: the shadow every part casts on the parts under it.
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function build(img, A) {
    var w = A.size[0], h = A.size[1], levels = [img], shades = [];
    for (var i = 0; i < P.levels; i++) {
      var k = 1 / (1 << i);
      if (i) { var c = sheet(w * k, h * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(levels[i - 1], 0, 0, w * k * 2, h * k * 2, 0, 0, w * k, h * k); levels.push(c); }
      var s = sheet(w * k, h * k), y = s.getContext('2d');
      y.drawImage(levels[i], 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = P.shadowColor; y.fillRect(0, 0, s.width, s.height);
      shades.push(s);
    }
    return { levels: levels, shades: shades };
  }
  // Load the art for these actors, then call done.  An actor whose image is missing is skipped: the show draws
  // the code-drawn pirate in its place.
  function load(names, done) {
    var left = names.length;
    if (!left) { done(); return; }
    names.forEach(function (n) {
      var A = ACTORS[n], img = new Image();
      function next() { if (!--left) done(); }
      if (!A || art[n]) { next(); return; }
      img.onload = function () { art[n] = build(img, A); next(); };
      img.onerror = next;
      img.src = A.image + '?v=' + OMS.VERSION;
    });
  }
  function ready(n) { return !!art[n]; }

  // ---------- drawing ----------
  // A hinge as a matrix [a, b, c, d, e, f]: move to x,y, then turn by r.  mul(m, n): n first, then m.
  function hinge(x, y, r) { var c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, x, y]; }
  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
            m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  function side(n) { var c = n.charAt(n.length - 1); return c === 'R' ? -1 : 1; }   // a plus angle swings a left or right part away from the body

  // Draw an actor with its feet at 0,0.  One unit of the caller's space is one px of a goon at full size.
  // pose: see act() below.  Returns false when the actor has no art, so the caller can draw something else.
  function draw(g, name, pose, scale) {
    var A = ACTORS[name], R = art[name];
    if (!A || !R) return false;
    var a = pose.a || {}, k = A.tall / A.height * (scale || 1), alpha = g.globalAlpha;
    g.save();
    g.scale(k, k);
    var t0 = g.getTransform(), px = Math.sqrt(Math.abs(t0.a * t0.d - t0.b * t0.c)) || 1;   // screen px per px of art
    var lv = clamp(Math.floor(-Math.log2(px) + P.sharp), 0, P.levels - 1), f = 1 / (1 << lv);
    var turn = pose.turn == null ? 1 : pose.turn;
    if (Math.abs(turn) < P.edge) turn = turn < 0 ? -P.edge : P.edge;
    var mid = A.height * A.middle;
    g.rotate(pose.tilt || 0);                                                                // rocking on the feet
    g.translate(0, -mid); g.rotate(pose.rot || 0); g.scale(turn, 1); g.translate(0, mid);    // tumbling, and turning like a sheet of paper
    g.scale(pose.sx || 1, pose.sy || 1);                                                     // squash and stretch, from the feet
    g.translate(0, -A.stand - (pose.lift || 0) * A.height);                                  // up to the hips
    var base = g.getTransform(), sx = P.shadow[0] * A.height * px, sy = P.shadow[1] * A.height * px, M = {};
    function mat(n) {
      if (!M[n]) { var Q = A.parts[n], r = (a[n] || 0) * side(n); M[n] = Q.parent ? mul(mat(Q.parent), hinge(Q.on[0], Q.on[1], r)) : hinge(0, 0, r); }
      return M[n];
    }
    A.order.forEach(function (n) {
      var Q = A.parts[n], want = n === 'head' ? pose.face : pose.looks && pose.looks[n], L = Q.looks[want] || Q.looks[Q.look];
      var m = mat(n), r = L.rect, pv = L.pivot;
      if (P.shadowAlpha > 0) {
        g.setTransform(base.a, base.b, base.c, base.d, base.e + sx, base.f + sy); g.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
        g.globalAlpha = alpha * P.shadowAlpha;
        g.drawImage(R.shades[lv], r[0] * f, r[1] * f, r[2] * f, r[3] * f, -pv[0], -pv[1], r[2], r[3]);
        g.globalAlpha = alpha;
      }
      g.setTransform(base.a, base.b, base.c, base.d, base.e, base.f); g.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
      g.drawImage(R.levels[lv], r[0] * f, r[1] * f, r[2] * f, r[3] * f, -pv[0], -pv[1], r[2], r[3]);
    });
    g.restore();
    return true;
  }

  // One head on its own, as tall as h, centred on cx,cy: for a row of faces.
  function icon(g, name, face, cx, cy, h) {
    var A = ACTORS[name], R = art[name];
    if (!A || !R) return;
    var Q = A.parts.head, L = Q.looks[face] || Q.looks[Q.look], r = L.rect, k = h / r[3], t0 = g.getTransform();
    var px = k * Math.sqrt(Math.abs(t0.a * t0.d - t0.b * t0.c)), lv = clamp(Math.floor(-Math.log2(px) + P.sharp), 0, P.levels - 1), f = 1 / (1 << lv);
    g.drawImage(R.levels[lv], r[0] * f, r[1] * f, r[2] * f, r[3] * f, cx - r[2] * k / 2, cy - h / 2, r[2] * k, h);
  }

  // ---------- acting ----------
  // Turn what a goon is doing into a pose: an angle for every hinge, a face, and the look of the hands.
  // Angles are radians.  For arms, legs, hands, and boots a plus angle swings away from the body (a boot: toe up).
  // For the head, body, and hips a plus angle leans to the right of the screen.
  // o is the same record the code-drawn pirate uses (rot, air, land, face, arms), plus act and p when the show
  // knows more: wait, hop, stand, teeter, fall, cheer, float, strut.
  function act(o, t) {
    var a = {}, pose = { a: a, face: o.pface || P.faces[o.face] || o.face, looks: {}, rot: o.rot || 0, turn: 1, tilt: 0, lift: 0 };
    var sq = o.air ? P.stretch : 1 - P.squash * Math.exp(-o.land * 13) * Math.cos(o.land * 22);
    pose.sy = sq; pose.sx = 2 - sq;
    var what = o.act || (o.arms === 'flail' ? (o.air ? 'fall' : 'teeter') : o.arms === 'up' ? (o.face === 'joy' ? 'cheer' : 'hop') : o.arms === 'wave' ? 'float' : 'stand');
    var p = o.p || 0;
    function arms(l, r, fl, fr) { a.armL = l; a.armR = r; a.foreL = fl; a.foreR = fr; }
    function legs(l, r, bl, br) { a.legL = l; a.legR = r; a.bootL = bl; a.bootR = br; }
    function hands(look) { pose.looks.handL = look; pose.looks.handR = look; }
    function face(name) { if (!o.pface && (o.face === 'grin' || !o.face)) pose.face = name; }   // only when the show asked for the plain grin

    if (what === 'strut') return strut(o, t, pose);
    if (what === 'wait') {                     // on the mark, fists up like a boxer, bouncing
      var b = Math.sin(t * 14);
      arms(0.72 + b * 0.07, 0.72 - b * 0.07, -2.25 + b * 0.14, -2.25 - b * 0.14);
      legs(0.12, 0.12, -0.12, -0.12); a.head = Math.sin(t * 7) * 0.05; a.torso = Math.sin(t * 7) * 0.025;
    } else if (what === 'hop') {               // in the air: arms thrown up, legs apart, toes hanging
      var w = Math.sin(t * 20);
      arms(2.55 + w * 0.1, 2.55 - w * 0.1, 0.3, 0.3); hands('open'); a.handL = 0.2; a.handR = 0.2;
      legs(0.44 + w * 0.06, 0.44 - w * 0.06, -0.6, -0.6);
      pose.rot += 0.13 * Math.cos(p * PI); a.head = -0.1 * Math.cos(p * PI);
      face('excited');
    } else if (what === 'teeter') {            // losing it: arms windmilling, the uphill leg kicking
      var w2 = t * 19, lean = o.rot || 0;
      arms(1.55 + 1.2 * Math.sin(w2), 1.55 - 1.2 * Math.sin(w2), 0.55 * Math.sin(w2 - 0.9), -0.55 * Math.sin(w2 - 0.9)); hands('open');
      a.handL = 0.4 * Math.sin(w2 - 1.6); a.handR = -0.4 * Math.sin(w2 - 1.6);
      var up = clamp(lean * 2.4, -1.1, 1.1);
      legs(Math.max(0, up) + 0.06, Math.max(0, -up) + 0.06, 0.5 * Math.max(0, up) - 0.06, 0.5 * Math.max(0, -up) - 0.06);
      a.head = -lean * 0.75 + Math.sin(t * 31) * 0.05; a.torso = Math.sin(w2) * 0.06 - lean * 0.2;
      if (p > 0.86) pose.face = 'scream';
    } else if (what === 'fall') {              // tumbling down, and fluttering like a dropped sheet of paper
      arms(2.2 + 0.6 * Math.sin(t * 23), 2.2 + 0.6 * Math.sin(t * 23 + 2.1), 0.5 * Math.sin(t * 29), 0.5 * Math.sin(t * 29 + 1.4)); hands('open');
      a.handL = 0.5 * Math.sin(t * 33); a.handR = 0.5 * Math.sin(t * 33 + 2);
      legs(0.5 + 0.4 * Math.sin(t * 21), 0.5 + 0.4 * Math.sin(t * 21 + 2.6), 0.5 * Math.sin(t * 25), 0.5 * Math.sin(t * 25 + 1.9));
      a.head = 0.2 * Math.sin(t * 17);
      var fl = Math.cos(Math.max(0, p - P.flutterAfter) * P.flutter);
      pose.turn = (fl < 0 ? -1 : 1) * Math.pow(Math.abs(fl), P.flutterSnap);   // quick through edge-on, so the face shows most of the time
    } else if (what === 'cheer') {             // fists pumping overhead
      var w3 = t * 15;
      arms(2.5 + 0.2 * Math.sin(w3), 2.5 + 0.2 * Math.sin(w3 + 1.2), -0.55 - 0.45 * Math.sin(w3), -0.55 - 0.45 * Math.sin(w3 + 1.2));
      legs(0.22 + 0.2 * Math.sin(w3 * 0.5), 0.22 - 0.2 * Math.sin(w3 * 0.5), -0.25, -0.25);
      a.head = Math.sin(w3 * 0.5) * 0.13; a.torso = Math.sin(w3 * 0.5) * 0.05;
      face('laugh');
      if (o.spin) pose.turn = Math.cos(o.spin * TAU);
    } else if (what === 'float') {             // drifting off: happy, then not so sure, then waving goodbye
      var s1 = Math.sin(t * 2.3), s2 = Math.sin(t * 2.3 + 1.5);
      legs(0.34 + 0.2 * s1, 0.34 + 0.2 * s2, 0.3 * s2, 0.3 * s1);
      a.head = Math.sin(t * 1.3) * 0.1;
      if (p < P.floatHappy) { arms(2.45 + 0.1 * s1, 2.45 + 0.1 * s2, 0.3, 0.3); hands('open'); face('excited'); }
      else {
        var wv = Math.sin(t * 6.5);
        arms(0.5 + 0.15 * s1, 2.55, 0.35, -0.25 + 0.55 * wv); hands('open'); a.handR = 0.35 * wv;
        pose.face = p < P.floatHappy + 1.3 ? 'stunned' : p < P.floatHappy + 3.2 ? 'side-eye' : 'cry';
      }
    } else {                                   // standing: arms settle after a landing, then hang with a small swing
      var settle = Math.exp(-o.land * 6), sw = Math.sin(t * 9) * 0.09, sp = 0.3 * Math.exp(-o.land * 9);
      arms(0.2 + sw + 1.15 * settle, 0.2 - sw + 1.15 * settle, 0.22 + 0.6 * settle, 0.22 + 0.6 * settle);
      legs(sp + 0.04, sp + 0.04, -sp - 0.04, -sp - 0.04);
      a.head = 0.14 * Math.exp(-o.land * 7) * Math.cos(o.land * 20) + Math.sin(t * 2.2) * 0.03;
    }
    a.pouch = clamp(-(pose.rot + pose.tilt) * 0.9, -1.4, 1.4) + Math.sin(t * 9) * 0.05;   // the pouch hangs straight down, whatever the body does
    return pose;
  }

  // ---------- swaggers: how a contestant walks out ----------
  // The boss strut: the walk of a boss who owns the arena.  Chest out, elbows wide, a bounce on every step.
  // o.p: 0 to 1 through the walk, then 1 to 2 through the stop at the mark (a paper twirl, then a flex).
  function strut(o, t, pose) {
    var a = pose.a, S = B.swagger.boss, p = o.p || 0;
    function arms(l, r, fl, fr) { a.armL = l; a.armR = r; a.foreL = fl; a.foreR = fr; }
    if (p < 1) {
      var ph = p * S.steps * PI, s = Math.sin(ph), c = Math.cos(ph), up = Math.abs(s);
      pose.tilt = S.rock * s; pose.lift = S.bounce * up;
      arms(S.arm[0] + S.arm[1] * s, S.arm[0] - S.arm[1] * s, S.fore[0] + S.fore[1] * Math.sin(ph + 0.8), S.fore[0] - S.fore[1] * Math.sin(ph + 0.8));
      a.legL = S.kick * Math.max(0, s); a.legR = S.kick * Math.max(0, -s);
      a.bootL = 0.5 * a.legL - pose.tilt; a.bootR = 0.5 * a.legR + pose.tilt;
      a.torso = S.rock * 0.6 * Math.sin(ph + 0.5); a.head = -S.rock * 1.5 * Math.sin(ph - 0.7) + 0.04 * c;
      pose.face = Math.floor(p * S.steps) % 4 === 2 ? 'side-eye' : 'smug';
    } else {
      var q = (p - 1) * S.stopSeconds, tw = S.twirlSeconds;
      if (q < tw) {                            // the twirl: all the way around, like a card spun on its edge
        var u = ease(q / tw);
        pose.turn = Math.cos(u * TAU); pose.lift = 0.03 * Math.sin(u * PI);
        arms(0.9, 0.9, -0.4, -0.4); a.legL = a.legR = 0.1; a.bootL = a.bootR = -0.1; pose.face = 'excited';
      } else if (q < S.stopSeconds - S.readySeconds) {   // the flex
        var d = q - tw, pump = Math.exp(-d * 5) * Math.cos(d * 26), bump = Math.sin(d * 13) * 0.06;
        arms(1.45 + 0.12 * pump, 1.45 + 0.12 * pump, 1.75 + 0.3 * pump + bump, 1.75 + 0.3 * pump - bump);
        a.handL = a.handR = 0.35;
        pose.sy = 1 + 0.05 * pump; pose.sx = 2 - pose.sy;
        a.legL = a.legR = 0.16; a.bootL = a.bootR = -0.16; a.head = Math.sin(d * 13) * 0.05; a.torso = 0;
        pose.face = d < 0.5 ? 'angry' : 'smug';
      } else {                                 // down into the ready stance
        var e = ease((q - (S.stopSeconds - S.readySeconds)) / S.readySeconds);
        arms(lerp(1.45, 0.72, e), lerp(1.45, 0.72, e), lerp(1.75, -2.25, e), lerp(1.75, -2.25, e));
        a.legL = a.legR = 0.12; a.bootL = a.bootR = -0.12; pose.face = 'smug';
      }
    }
    a.pouch = clamp(-(pose.rot + pose.tilt) * 0.9, -1.4, 1.4) + Math.sin(t * 9) * 0.05;
    return pose;
  }

  OMS.PUPPET = { load: load, ready: ready, draw: draw, icon: icon, act: act, actors: ACTORS };
})(typeof window !== 'undefined' ? window : globalThis);
