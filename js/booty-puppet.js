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
  var SHADE_FROM = Math.min(P.shadeFrom, P.levels - 1);
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function build(img, A) {
    var w = A.size[0], h = A.size[1], levels = [img], shades = [];
    for (var i = 0; i < P.levels; i++) {
      var k = 1 / (1 << i);
      if (i) { var c = sheet(w * k, h * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(levels[i - 1], 0, 0, w * k * 2, h * k * 2, 0, 0, w * k, h * k); levels.push(c); }
      if (i < SHADE_FROM) { shades.push(null); continue; }   // a shadow is soft: the big sizes borrow a smaller copy, which saves a lot of memory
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
    var lv = clamp(Math.floor(-Math.log2(px) + P.sharp), 0, P.levels - 1), f = 1 / (1 << lv), sl = Math.max(lv, SHADE_FROM), sf = 1 / (1 << sl);
    var turn = pose.turn == null ? 1 : pose.turn;
    if (Math.abs(turn) < P.edge) turn = turn < 0 ? -P.edge : P.edge;
    var mid = A.height * A.middle;
    g.rotate(pose.tilt || 0);                                                                // rocking on the feet
    g.translate(0, -mid); g.rotate(pose.rot || 0); g.scale(turn, 1); g.translate(0, mid);    // tumbling, and turning like a sheet of paper
    g.scale(pose.sx || 1, pose.sy || 1);                                                     // squash and stretch, from the feet
    var M = {}, drop = 0;
    if (pose.plant) {                          // bent legs: sink until the lower foot is back on the floor
      var rest = Math.max(ankle('L'), ankle('R'));
      drop = rest - Math.max(mat('bootL')[5], mat('bootR')[5]);
    }
    g.translate(0, drop - A.stand - (pose.lift || 0) * A.height);                            // up to the hips
    var base = g.getTransform(), sx = P.shadow[0] * A.height * px, sy = P.shadow[1] * A.height * px;
    function ankle(c) { var Q = A.parts, y = Q['leg' + c].on[1] + Q['boot' + c].on[1]; return Q['shin' + c] ? y + Q['shin' + c].on[1] : y; }   // how far under the hips an ankle sits, standing straight
    // The angle of a hinge.  An actor with knees: a shin the pose leaves alone swings back toward straight down
    // (the knee bends), and a boot keeps the angle the pose gave it, whatever the shin under it does.
    function ang(n) {
      var v = a[n], s = n.charAt(n.length - 1), kind = n.slice(0, 4);
      if (kind === 'shin' && v == null) v = -(a['leg' + s] || 0) * P.knee;
      if (kind === 'boot' && A.parts['shin' + s]) v = (v || 0) - ang('shin' + s);
      return v || 0;
    }
    function mat(n) {
      if (!M[n]) { var Q = A.parts[n], r = ang(n) * side(n); M[n] = Q.parent ? mul(mat(Q.parent), hinge(Q.on[0], Q.on[1], r)) : hinge(0, 0, r); }
      return M[n];
    }
    A.order.forEach(function (n) {
      var Q = A.parts[n], want = n === 'head' ? pose.face : pose.looks && pose.looks[n], L = Q.looks[want] || Q.looks[Q.look];
      var m = mat(n), r = L.rect, pv = L.pivot;
      if (P.shadowAlpha > 0) {
        g.setTransform(base.a, base.b, base.c, base.d, base.e + sx, base.f + sy); g.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
        g.globalAlpha = alpha * P.shadowAlpha;
        g.drawImage(R.shades[sl], r[0] * sf, r[1] * sf, r[2] * sf, r[3] * sf, -pv[0], -pv[1], r[2], r[3]);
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
  // knows more: wait, hop, stand, teeter, fall, cheer, float, enter (with swagger and e: which entrance, and how
  // many seconds into it), and host.
  function act(o, t) {
    var a = {}, pose = { a: a, face: o.pface || P.faces[o.face] || o.face, looks: {}, rot: o.rot || 0, turn: 1, tilt: 0, lift: 0 };
    var land = o.land == null ? 9 : o.land, sq = o.air ? P.stretch : 1 - P.squash * Math.exp(-land * 13) * Math.cos(land * 22);
    pose.sy = sq; pose.sx = 2 - sq;
    var what = o.act || (o.arms === 'flail' ? (o.air ? 'fall' : 'teeter') : o.arms === 'up' ? (o.face === 'joy' ? 'cheer' : 'hop') : o.arms === 'wave' ? 'float' : 'stand');
    var p = o.p || 0;
    function arms(l, r, fl, fr) { a.armL = l; a.armR = r; a.foreL = fl; a.foreR = fr; }
    function legs(l, r, bl, br) { a.legL = l; a.legR = r; a.bootL = bl; a.bootR = br; }
    function hands(look) { pose.looks.handL = look; pose.looks.handR = look; }
    function face(name) { if (!o.pface && (o.face === 'grin' || !o.face)) pose.face = name; }   // only when the show asked for the plain grin

    if (what === 'enter') { (ENTER[o.swagger] || ENTER.boss)(o, t, pose); a.pouch = hang(pose, t); return pose; }
    if (what === 'host') return host(o, t, pose);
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
    a.pouch = hang(pose, t);
    return pose;
  }
  function hang(pose, t) { return clamp(-(pose.rot + pose.tilt) * 0.9, -1.4, 1.4) + Math.sin(t * 9) * 0.05; }   // a pouch hangs straight down, whatever the body does

  // ---------- swaggers: how a contestant comes on ----------
  // Every entrance is a function of o.e, the seconds since it began.  o.p runs 0 to 1 on the way in and 1 to 2
  // at the mark.  The show moves the actor in (booty.js); these pose the body.  Numbers: booty.swagger.
  var SW = B.swagger, ENTER = {};
  function arms(a, l, r, fl, fr) { a.armL = l; a.armR = r; a.foreL = fl; a.foreR = fr; }
  function legs(a, l, r, bl, br) { a.legL = l; a.legR = r; a.bootL = bl; a.bootR = br; }
  // A plain step.  ph: pi per step.  k: how far the lifted leg swings out.  Sets the legs, a rock, and a bounce.
  function step(pose, ph, k, rock, bounce) {
    var a = pose.a, s = Math.sin(ph);
    a.legL = k * Math.max(0, s); a.legR = k * Math.max(0, -s);
    a.bootL = 0.5 * a.legL; a.bootR = 0.5 * a.legR;
    pose.tilt = rock * s; pose.lift = bounce * Math.abs(s);
  }
  // The last moment of every entrance: the arms come down into the ready stance.  left: seconds to the first hop.
  function settle(pose, left) {
    var e = ease(1 - left / SW.readySeconds), a = pose.a; if (e <= 0) return pose;
    a.armL = lerp(a.armL || 0, 0.72, e); a.armR = lerp(a.armR || 0, 0.72, e); a.foreL = lerp(a.foreL || 0, -2.25, e); a.foreR = lerp(a.foreR || 0, -2.25, e);
    pose.tilt *= 1 - e; pose.lift *= 1 - e;
    return pose;
  }

  // The boss strut: the walk of a boss who owns the arena.  Chest out, elbows wide, a bounce on every step.
  // Then the stop at the mark: a paper twirl, and a flex.
  ENTER.boss = function (o, t, pose) {
    var a = pose.a, S = SW.boss, p = o.p || 0;
    if (p < 1) {
      var ph = p * S.steps * PI, s = Math.sin(ph), c = Math.cos(ph), up = Math.abs(s);
      pose.tilt = S.rock * s; pose.lift = S.bounce * up;
      arms(a, S.arm[0] + S.arm[1] * s, S.arm[0] - S.arm[1] * s, S.fore[0] + S.fore[1] * Math.sin(ph + 0.8), S.fore[0] - S.fore[1] * Math.sin(ph + 0.8));
      a.legL = S.kick * Math.max(0, s); a.legR = S.kick * Math.max(0, -s);
      a.bootL = 0.5 * a.legL - pose.tilt; a.bootR = 0.5 * a.legR + pose.tilt;
      a.torso = S.rock * 0.6 * Math.sin(ph + 0.5); a.head = -S.rock * 1.5 * Math.sin(ph - 0.7) + 0.04 * c;
      pose.face = Math.floor(p * S.steps) % 4 === 2 ? 'side-eye' : 'smug';
    } else {
      var q = (p - 1) * S.stopSeconds, tw = S.twirlSeconds;
      if (q < tw) {                            // the twirl: all the way around, like a card spun on its edge
        var u = ease(q / tw);
        pose.turn = Math.cos(u * TAU); pose.lift = 0.03 * Math.sin(u * PI);
        arms(a, 0.9, 0.9, -0.4, -0.4); a.legL = a.legR = 0.1; a.bootL = a.bootR = -0.1; pose.face = 'excited';
      } else if (q < S.stopSeconds - SW.readySeconds) {   // the flex
        var d = q - tw, pump = Math.exp(-d * 5) * Math.cos(d * 26), bump = Math.sin(d * 13) * 0.06;
        arms(a, 1.45 + 0.12 * pump, 1.45 + 0.12 * pump, 1.75 + 0.3 * pump + bump, 1.75 + 0.3 * pump - bump);
        a.handL = a.handR = 0.35;
        pose.sy = 1 + 0.05 * pump; pose.sx = 2 - pose.sy;
        a.legL = a.legR = 0.16; a.bootL = a.bootR = -0.16; a.head = Math.sin(d * 13) * 0.05; a.torso = 0;
        pose.face = d < 0.5 ? 'angry' : 'smug';
      } else {                                 // down into the ready stance
        var e = ease((q - (S.stopSeconds - SW.readySeconds)) / SW.readySeconds);
        arms(a, lerp(1.45, 0.72, e), lerp(1.45, 0.72, e), lerp(1.75, -2.25, e), lerp(1.75, -2.25, e));
        a.legL = a.legR = 0.12; a.bootL = a.bootR = -0.12; pose.face = 'smug';
      }
    }
    return pose;
  };

  // Sprint and leap: no entrance at all.  Runs on flat out, knees pumping, and goes straight into the first hop.
  ENTER.sprint = function (o, t, pose) {
    var a = pose.a, S = SW.sprint, ph = o.e * S.stride * PI, s = Math.sin(ph), l = Math.max(0, s), r = Math.max(0, -s);
    pose.tilt = S.lean; pose.lift = 0.05 * Math.abs(s);
    arms(a, 0.5 - 0.5 * s, 0.5 + 0.5 * s, -1.7, -1.7);
    legs(a, 0.75 * l, 0.75 * r, -0.4 * l, -0.4 * r); a.shinL = -1.5 * l; a.shinR = -1.5 * r;   // knees high, heels up
    a.head = -0.08; a.torso = 0.05 * s; pose.face = 'excited';
    return pose;
  };

  // The watch check: walks on like anyone, stops, and looks at one wrist for far too long.  A tapping foot.
  // Shakes the wrist, holds it up to an ear, looks again.  Then a look at the camera, and on with it.
  ENTER.watch = function (o, t, pose) {
    var a = pose.a, S = SW.watch, q = o.e - S.moveSeconds;
    if (q < 0) {
      var ph = o.p * S.steps * PI;
      step(pose, ph, 0.3, 0.05, 0.02); arms(a, 0.18 - 0.2 * Math.sin(ph), 0.18 + 0.2 * Math.sin(ph), 0.25, 0.25);
      pose.face = 'smug'; return pose;
    }
    var stare = q < S.stareSeconds, glance = !stare && q < S.stareSeconds + S.glanceSeconds;
    var w = ease(q / 0.35) * (stare || glance ? 1 : 1 - ease((q - S.stareSeconds - S.glanceSeconds) / 0.3));   // how far the wrist is up
    var ear = ease((q - S.listenAt) / 0.2) * (1 - ease((q - S.listenAt - S.listenSeconds) / 0.2));              // how far it is up at the ear
    var shake = q > S.shakeAt && q < S.listenAt ? 0.25 * Math.sin(t * 36) : 0;
    // one forearm level across the chest, the other hand on the hip
    arms(a, lerp(0.18, lerp(0.75, 1.25, ear), w), lerp(0.18, 0.8, w), lerp(0.25, lerp(-2.35, -4.0, ear) + shake, w), lerp(0.25, -1.55, w));
    a.handL = 0.3 * w; a.torso = -0.03 * w;
    a.head = stare ? lerp(-0.22, -0.3, ear) * w + 0.015 * Math.sin(t * 2) : 0;
    legs(a, 0.06, 0.1, -0.06, stare ? 0.4 * Math.max(0, Math.sin(q * S.tap * TAU)) - 0.1 : -0.1);
    pose.face = glance ? 'surprised' : !stare ? 'smug' : ear > 0.5 ? 'stunned' : shake ? 'angry' : 'side-eye';
    return settle(pose, S.seconds - o.e);
  };

  // The slow march: solemn, in step, one hand up beside the head under a heavy load that is not there, the
  // other arm stiff at the side.  At the mark: sets the load down and dusts off both hands.
  ENTER.march = function (o, t, pose) {
    var a = pose.a, S = SW.march, q = o.e - S.moveSeconds;
    if (q < 0) {
      var ph = o.p * S.steps * PI, s = Math.sin(ph), l = Math.max(0, s), r = Math.max(0, -s), dip = Math.abs(s);
      arms(a, 1.7, 0.1, 1.65, 0.12); pose.looks.handL = 'open'; a.handL = -0.5;
      legs(a, 0.24 * l, 0.24 * r, 0, 0); a.shinL = -0.9 * l; a.shinR = -0.9 * r;
      pose.sy = 1 - S.dip * dip; pose.sx = 2 - pose.sy;        // a dip on every step
      pose.tilt = 0.07 * s; a.torso = 0.06 * Math.sin(ph + 0.6); a.head = 0.08 - 0.06 * Math.sin(ph + 1.2);
      pose.face = 'side-eye';
    } else {
      var d = ease(q / 0.45), dust = 0.3 * Math.sin(t * 22);
      arms(a, lerp(1.7, 0.5, d), lerp(0.1, 0.5, d), lerp(1.65, -1.6 + dust, d), lerp(0.12, -1.6 - dust, d));
      pose.looks.handL = pose.looks.handR = 'open'; legs(a, 0.1, 0.1, -0.1, -0.1); pose.face = d < 1 ? 'side-eye' : 'smug';
    }
    return settle(pose, S.seconds - o.e);
  };

  // The floor spin: a quick shuffle on, then down onto the head and around like a top, up again, and a pose.
  ENTER.breakdance = function (o, t, pose) {
    var a = pose.a, S = SW.breakdance, q = o.e - S.moveSeconds;
    if (q < 0) {
      var ph = o.p * S.steps * PI, s = Math.sin(ph);
      step(pose, ph, 0.45, 0.1, 0.04); arms(a, 0.6 + 0.5 * s, 0.6 - 0.5 * s, -1.3 - 0.5 * s, -1.3 + 0.5 * s);
      a.head = 0.1 * Math.sin(ph * 2); pose.face = 'smug'; return pose;
    }
    var d = S.dropSeconds, spinEnd = d + S.spinSeconds, upEnd = spinEnd + d;
    if (q < upEnd) {
      var inv = q < d ? ease(q / d) : q < spinEnd ? 1 : 1 - ease((q - spinEnd) / d);   // 0: on the feet.  1: on the head
      pose.rot = q < spinEnd ? PI * inv : TAU - PI * inv;                               // over the top going down, and on around coming up
      pose.lift = -0.1 * inv;                                                            // the head, not the middle, sits on the floor
      if (inv >= 1) pose.turn = Math.cos((q - d) * S.spin);
      legs(a, 0.75 + 0.15 * Math.sin(t * 9), 0.75 - 0.15 * Math.sin(t * 9), 0.3, 0.3); a.shinL = a.shinR = -0.5;
      arms(a, 2.5, 2.5, -0.6, -0.6); pose.looks.handL = pose.looks.handR = 'open';
      pose.face = inv >= 1 ? 'excited' : 'surprised';
    } else {                                   // the pose: arms folded, chin up
      var f = q - upEnd;
      arms(a, 0.55, 0.55, -2.2, -2.2); a.handL = a.handR = 0.3; a.head = 0.12; pose.tilt = -0.08;
      legs(a, 0.3, 0.05, -0.3, -0.05);
      pose.sy = 1 - 0.15 * Math.exp(-f * 12) * Math.cos(f * 22); pose.sx = 2 - pose.sy;
      pose.face = 'smug';
    }
    return settle(pose, S.seconds - o.e);
  };

  // The pop star spin: glides on with one heel up and then the other, spins, goes up on the toes with a hand
  // by the ear for the high note, and ends with a fist in the air.
  ENTER.popstar = function (o, t, pose) {
    var a = pose.a, S = SW.popstar, q = o.e - S.moveSeconds;
    if (q < 0) {
      var ph = o.e * S.slide * PI, s = Math.sin(ph), l = Math.max(0, s), r = Math.max(0, -s);
      legs(a, 0.12 * l, 0.12 * r, -0.7 * l, -0.7 * r); a.shinL = -0.5 * l; a.shinR = -0.5 * r;   // the lifted heel: knee out, toe down
      pose.tilt = -0.07; a.torso = -0.04 + 0.03 * s; a.head = 0.1 * Math.sin(ph + 1);
      arms(a, 0.3 + 0.12 * s, 0.3 - 0.12 * s, 0.5, 0.5); pose.face = 'smug'; return pose;
    }
    if (q < S.spinSeconds) {
      pose.turn = Math.cos(q / S.spinSeconds * TAU * 2); pose.lift = 0.02;
      arms(a, 0.4, 0.4, -1.2, -1.2); legs(a, 0.05, 0.05, -0.05, -0.05); pose.face = 'excited';
    } else if (q < S.spinSeconds + S.toeSeconds) {
      var up = ease((q - S.spinSeconds) / 0.12);
      legs(a, 0.18, 0.18, -0.18 - 0.7 * up, -0.18 - 0.7 * up); a.shinL = a.shinR = -0.3; pose.lift = 0.03 * up;   // up on the toes, knees out
      arms(a, 0.45, 2.1, 0.5, 1.85); pose.looks.handL = 'open'; a.handL = 0.6;                                  // one hand up by the ear, the other flicked out low
      a.head = -0.16; a.torso = 0.05; pose.face = 'scream';
    } else {
      var k = q - S.spinSeconds - S.toeSeconds, snap = Math.exp(-k * 6) * Math.cos(k * 24);
      arms(a, 0.5, 2.75 + 0.08 * snap, -1.7, 0.1); legs(a, 0.3, 0.02, -0.3, -0.02);                   // a fist at the sky, a hand on the hip, a hip out
      pose.tilt = -0.08; a.torso = 0.1; a.head = 0.1; pose.face = k < 0.3 ? 'excited' : 'smug';
    }
    return settle(pose, S.seconds - o.e);
  };

  // The charge: storms on shaking both fists at the sky, skids to a stop, and pounds the chest.
  ENTER.charge = function (o, t, pose) {
    var a = pose.a, S = SW.charge, q = o.e - S.moveSeconds;
    if (q < 0) {
      var ph = o.e * S.stride * PI, s = Math.sin(ph), l = Math.max(0, s), r = Math.max(0, -s);
      legs(a, 0.5 * l, 0.5 * r, 0, 0); a.shinL = -l; a.shinR = -r;
      pose.tilt = 0.12 + 0.05 * s; pose.lift = 0.04 * Math.abs(s);
      arms(a, 2.45 + 0.2 * Math.sin(t * 31), 2.45 + 0.2 * Math.sin(t * 31 + 2), -0.5 + 0.35 * Math.sin(t * 27), -0.5 + 0.35 * Math.sin(t * 27 + 1.5));
      a.head = 0.06 * Math.sin(t * 33); pose.face = 'furious'; return pose;
    }
    var skid = Math.exp(-q * 9), pd = Math.sin(q * S.pound * TAU), hitL = Math.max(0, pd), hitR = Math.max(0, -pd);
    pose.tilt = -0.2 * skid; pose.sy = 1 - 0.12 * skid; pose.sx = 2 - pose.sy;
    arms(a, 0.75 + 0.2 * hitR, 0.75 + 0.2 * hitL, -2.5 + 0.9 * hitR, -2.5 + 0.9 * hitL);   // one fist on the chest, and then the other
    legs(a, 0.28, 0.28, -0.28, -0.28); a.head = 0.07 * Math.sin(t * 29); a.torso = 0.03 * pd;
    pose.face = q < 1.2 ? 'scream' : 'angry';
    return settle(pose, S.seconds - o.e);
  };

  // The warm-up: jogs on, does side bends and two squats, and is worn out before the first hop.
  ENTER.warmup = function (o, t, pose) {
    var a = pose.a, S = SW.warmup, q = o.e - S.moveSeconds;
    if (q < 0) {
      var ph = o.p * S.steps * PI, s = Math.sin(ph);
      step(pose, ph, 0.28, 0.04, 0.035); a.shinL = -0.7 * Math.max(0, s); a.shinR = -0.7 * Math.max(0, -s);
      arms(a, 0.4 - 0.25 * s, 0.4 + 0.25 * s, -1.6, -1.6); pose.face = 'excited'; return pose;
    }
    if (q < S.bendSeconds) {                   // side bends: one arm over the head, and then the other
      var bd = Math.sin(q / S.bendSeconds * TAU), over = Math.abs(bd);
      a.torso = 0.3 * bd; a.head = 0.2 * bd; pose.tilt = 0.05 * bd;
      arms(a, bd > 0 ? 0.5 + 2.4 * over : 0.5, bd > 0 ? 0.5 : 0.5 + 2.4 * over, bd > 0 ? -0.5 * over : -1.7 * over, bd > 0 ? -1.7 * over : -0.5 * over);
      legs(a, 0.2, 0.2, -0.2, -0.2); pose.face = 'smug';
    } else if (q < S.bendSeconds + S.squatSeconds) {   // two squats: knees out, feet under, arms straight out
      var u = (q - S.bendSeconds) / S.squatSeconds, k = S.squat * (1 - Math.cos(u * TAU * 2)) / 2;
      legs(a, k, k, -k, -k); a.shinL = a.shinR = -2 * k; pose.plant = true;
      arms(a, 1.5, 1.5, 0.1, 0.1); pose.looks.handL = pose.looks.handR = 'open';
      pose.face = u > 0.55 ? 'sick' : k > S.squat / 2 ? 'surprised' : 'smug';
    } else {                                   // worn out already: knees bent, puffing
      var puff = Math.sin(t * 7);
      legs(a, 0.2, 0.2, -0.2, -0.2); a.shinL = a.shinR = -0.4; pose.plant = true;
      arms(a, 0.3, 0.3, 0.25, 0.25); a.head = 0.08 + 0.03 * puff; pose.sy = 0.97 - 0.02 * puff; pose.sx = 2 - pose.sy;
      pose.face = 'sick';
    }
    return settle(pose, S.seconds - o.e);
  };

  // ---------- the hosts ----------
  // A host holds the microphone up in the right hand and talks with the left.
  // o.talk: 0 to 1, how open the mouth is right now.  o.gesture: what the free hand does: point, shrug, pump, wave,
  // or nothing.  o.seed: any number, so hosts side by side do not sway in step.  The face comes in as o.pface.
  // o.flip: drawn mirrored.
  function host(o, t, pose) {
    var a = pose.a, K = B.booth.pose, s = o.seed || 0, talk = o.talk || 0, sway = Math.sin(t * 1.7 + s), nod = Math.sin(t * K.nod + s) * talk, w = Math.sin(t * 7 + s);
    a.torso = 0.03 * sway; a.head = 0.05 * Math.sin(t * 1.3 + s * 2) + K.nodBy * nod;
    pose.lift = K.bounce * talk * Math.abs(Math.sin(t * K.nod + s));
    a.armR = K.mic[0] + 0.04 * sway; a.foreR = K.mic[1] + 0.06 * nod; a.handR = K.mic[2]; a.mic = K.mic[3];
    if (o.gesture === 'point') { a.armL = 1.5 + 0.06 * w; a.foreL = 0.12; pose.looks.handL = 'point'; }
    else if (o.gesture === 'shrug') { a.armL = 0.75; a.foreL = 1.25 + 0.1 * w; pose.looks.handL = 'open'; a.handL = 0.3; }
    else if (o.gesture === 'pump') { a.armL = 2.3 + 0.15 * w; a.foreL = -0.6 - 0.3 * w; }
    else if (o.gesture === 'wave') { a.armL = 2.2; a.foreL = 0.3 + 0.5 * w; pose.looks.handL = 'open'; a.handL = 0.3 * w; }
    else { a.armL = 0.16 + 0.03 * sway; a.foreL = 0.2; }
    a.legL = a.legR = 0.06; a.bootL = a.bootR = -0.06;
    a.tail = K.tail[0] + K.tail[1] * Math.sin(t * 2.6 + s);
    if (o.flip) pose.turn = -1;                // mirrored, so the free hand is on the other side
    return pose;
  }

  OMS.PUPPET = { load: load, ready: ready, draw: draw, icon: icon, act: act, actors: ACTORS };
})(typeof window !== 'undefined' ? window : globalThis);
