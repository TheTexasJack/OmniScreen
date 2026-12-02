/* OMNISCREEN Combat HUD, control side.  control.js calls OMS.combatControl.init(api) once, then draw() after every change.
   api = { state(): current state, commit(): publish and redraw }. */
(function () {
  'use strict';
  var OMS = window.OMS, CFG = OMS.CONFIG, C = OMS.CONTENT, R = OMS.ROSTER, K = OMS.combat, L = C.combat;
  var $ = function (id) { return document.getElementById(id); };
  var api, rows = {}, rowSig = '';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(text, cls, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function S() { return api.state(); }
  function unit(uid) { var us = S().combat.units; for (var i = 0; i < us.length; i++) if (us[i].uid === uid) return us[i]; return null; }

  // A -/+ stepper bound to one number on a unit.
  function stepper(uid, key, label, maxOf) {
    var w = el('span', 'mini');
    w.appendChild(el('span', 'mini-k', label));
    var out = el('output');
    w.appendChild(btn('-', 'sm', function () { var u = unit(uid); u[key] = clamp(u[key] - 1, 0, maxOf(u)); api.commit(); }));
    w.appendChild(out);
    w.appendChild(btn('+', 'sm', function () { var u = unit(uid); u[key] = clamp(u[key] + 1, 0, maxOf(u)); api.commit(); }));
    return { node: w, update: function (u) { out.textContent = u[key] + '/' + maxOf(u); } };
  }

  function maxes(u) { return K.maxes(u); }

  // Foundry feed: the newest snapshot from the bridge, and when it came.  Never part of the published state.
  var feed = null, feedAt = 0, feedSig = '';

  // Link picker: AUTO, NONE, or one Foundry combatant.
  function linkBox(uid) {
    var w = el('span', 'mini flink');
    w.appendChild(el('span', 'mini-k', 'FOUNDRY'));
    var sel = el('select');
    sel.addEventListener('change', function () {
      var u = unit(uid), v = sel.value;
      if (v === '*auto') delete u.fkey;
      else u.fkey = v === '*none' ? '' : v;
      if (!u.fkey) { u.fcond = []; u.active = false; delete u.max; }
      if (feed) OMS.foundry.apply(S(), feed);
      api.commit();
    });
    w.appendChild(sel);
    var sig = null;
    return { node: w, update: function (u) {
      var list = (feed && feed.combatants) || [];
      var cur = !('fkey' in u) ? '*auto' : u.fkey === '' ? '*none' : u.fkey;
      var s = feedSig + '|' + cur;
      if (s !== sig) {
        sig = s;
        sel.textContent = '';
        var o = el('option', null, 'AUTO'); o.value = '*auto'; sel.appendChild(o);
        o = el('option', null, 'NONE (by hand)'); o.value = '*none'; sel.appendChild(o);
        var found = false;
        list.forEach(function (c) {
          var x = el('option', null, OMS.foundry.label(c)); x.value = c.key; sel.appendChild(x);
          if (c.key === cur) found = true;
        });
        if (cur.charAt(0) !== '*' && !found) { o = el('option', null, 'LINKED, NOT IN THE TRACKER NOW'); o.value = cur; sel.appendChild(o); }
        sel.value = cur;
      }
      w.classList.toggle('on', !!u.fkey);
    } };
  }

  function condBox(uid) {
    var d = el('details', 'conds-pick');
    var sm = el('summary', null, 'CONDITIONS');
    d.appendChild(sm);
    var box = el('div', 'row wrap');
    var bs = {};
    C.conditions.forEach(function (c) {
      bs[c] = btn(c, 'sm cond', function () {
        var u = unit(uid), i = u.cond.indexOf(c);
        if (i === -1) u.cond.push(c); else u.cond.splice(i, 1);
        api.commit();
      });
      box.appendChild(bs[c]);
    });
    d.appendChild(box);
    return { node: d, update: function (u) {
      C.conditions.forEach(function (c) { bs[c].classList.toggle('on', u.cond.indexOf(c) !== -1); });
      sm.textContent = 'CONDITIONS' + (u.cond.length ? ': ' + u.cond.join(', ') : '');
    } };
  }

  function overrideBox(uid) {
    var d = el('details', 'conds-pick');
    d.appendChild(el('summary', null, 'FIELD OVERRIDES'));
    var box = el('div', 'row wrap');
    var bs = {};
    K.fields().forEach(function (f) {
      bs[f.k] = btn(f.label, 'sm ov', function () {
        var u = unit(uid), cur = u.ov[f.k];
        u.ov[f.k] = cur === 'show' ? 'hide' : cur === 'hide' ? undefined : 'show';
        if (!u.ov[f.k]) delete u.ov[f.k];
        api.commit();
      });
      box.appendChild(bs[f.k]);
    });
    d.appendChild(box);
    d.appendChild(el('p', 'hint', 'Tap to cycle: AUTO (by level), SHOW, HIDE.'));
    return { node: d, update: function (u) {
      K.fields().forEach(function (f) {
        var o = u.ov[f.k];
        bs[f.k].textContent = f.label + (o === 'show' ? ': SHOW' : o === 'hide' ? ': HIDE' : '');
        bs[f.k].classList.toggle('on', o === 'show');
        bs[f.k].classList.toggle('off', o === 'hide');
      });
    } };
  }

  function buildRow(u) {
    var uid = u.uid, parts = [];
    var row = el('div', 'urow ' + u.side);
    var head = el('div', 'urow-head');
    var name;
    if (u.side === 'enemy') {
      name = el('input', 'uname');
      name.type = 'text';
      name.addEventListener('change', function () { unit(uid).label = name.value.trim() || unit(uid).label; api.commit(); });
      head.appendChild(name);
      head.appendChild(el('span', 'ucls', K.enemyData(u).cls + ' // ' + K.enemyData(u).template));
    } else {
      head.appendChild(el('b', 'uname-b', u.label));
    }
    var acted = btn(L.acted, 'sm', function () { var x = unit(uid); x.acted = !x.acted; api.commit(); });
    head.appendChild(acted);
    var mito = btn(L.mitosis, 'sm', function () { var x = unit(uid); x.mitosis = !x.mitosis; api.commit(); });
    head.appendChild(mito);
    var lk = linkBox(uid);
    parts.push(lk);
    head.appendChild(lk.node);
    row.appendChild(head);

    var nums = el('div', 'row wrap');
    ['hp', 'heat', 'structure', 'stress'].forEach(function (k) {
      var lbl = { hp: 'HP', heat: 'HEAT', structure: 'STR', stress: 'STRESS' }[k];
      var s = stepper(uid, k, lbl, function (x) { return maxes(x)[k]; });
      nums.appendChild(s.node);
      parts.push(s);
    });
    row.appendChild(nums);

    var lvBtns = [], lock, live, dead, hide, intel, stamp;
    if (u.side === 'enemy') {
      var rv = el('div', 'row wrap');
      lock = btn('LOCK ON', 'sm primary', function () {
        var x = unit(uid);
        if (x.cond.indexOf('LOCK ON') !== -1) K.clearLock(x);
        else { K.lockOn(x); if (S().combat.panoOnLock) K.panopticon(x, S().round); }
        api.commit();
      });
      rv.appendChild(lock);
      rv.appendChild(btn('PANOPTICON', 'sm', function () { K.panopticon(unit(uid), S().round); api.commit(); }));
      C.combat.levels.forEach(function (name, i) {
        var b = btn(name, 'sm', function () {
          var x = unit(uid);
          if (i > x.reveal) K.stamp(x, S().round);   // a fresh scan stamps the numbers
          x.reveal = i;
          api.commit();
        });
        lvBtns.push(b);
        rv.appendChild(b);
      });
      live = btn(L.live, 'sm', function () { var x = unit(uid); x.live = !x.live; if (!x.live) K.stamp(x, S().round); api.commit(); });
      rv.appendChild(live);
      stamp = btn('RE-STAMP', 'sm', function () { K.stamp(unit(uid), S().round); api.commit(); });
      rv.appendChild(stamp);
      dead = btn(L.destroyed, 'sm danger', function () { var x = unit(uid); x.destroyed = !x.destroyed; api.commit(); });
      rv.appendChild(dead);
      hide = btn('HIDE FROM TV', 'sm', function () { var x = unit(uid); x.hidden = !x.hidden; api.commit(); });
      rv.appendChild(hide);
      rv.appendChild(btn('REMOVE', 'sm danger', function () {
        if (!window.confirm('Remove ' + unit(uid).label + ' from the fight?')) return;
        var cb = S().combat; cb.units = cb.units.filter(function (x) { return x.uid !== uid; }); api.commit();
      }));
      row.appendChild(rv);
      intel = el('input', 'intel');
      intel.type = 'text';
      intel.placeholder = 'INTEL: one revealed secret (pilot, mission, cargo).  Enter to send.';
      intel.addEventListener('change', function () { unit(uid).intel = intel.value.trim(); api.commit(); });
      row.appendChild(intel);
    }
    var cbx = condBox(uid);
    parts.push(cbx);
    row.appendChild(cbx.node);
    if (u.side === 'enemy') { var ovx = overrideBox(uid); parts.push(ovx); row.appendChild(ovx.node); }

    return { node: row, update: function (x) {
      parts.forEach(function (p) { p.update(x); });
      acted.classList.toggle('on', x.acted);
      row.classList.toggle('is-active', !!x.active);
      mito.classList.toggle('on', x.mitosis);
      row.classList.toggle('is-acted', x.acted);
      if (x.side === 'enemy') {
        if (document.activeElement !== name) name.value = x.label;
        lvBtns.forEach(function (b, i) { b.classList.toggle('on', x.reveal === i); });
        var locked = x.cond.indexOf('LOCK ON') !== -1;
        lock.textContent = locked ? 'CONSUME LOCK ON' : 'LOCK ON';
        lock.classList.toggle('on', locked);
        live.classList.toggle('on', x.live);
        live.textContent = L.live + (x.live ? ': ON' : ': OFF' + (x.snap ? ' (' + L.asOf + x.snap.round + ')' : ''));
        dead.classList.toggle('on', x.destroyed);
        hide.classList.toggle('on', x.hidden);
        row.classList.toggle('is-dead', x.destroyed);
        if (document.activeElement !== intel) intel.value = x.intel || '';
      }
    } };
  }

  // The pages can only hear Foundry when Foundry serves them (same address as the GM's Foundry tab).
  var onFoundry = /\/modules\/omniscreen\//.test(location.pathname);
  var foundryUrl = 'http://localhost:30000/modules/omniscreen/control.html';

  function feedState() {
    if (!onFoundry) return 'away';
    if (!feed) return 'none';
    if ((Date.now() - feedAt) / 1000 > CFG.foundry.staleSeconds) return 'lost';
    return 'ok';
  }

  function say(st, cls, text, link) {
    st.textContent = text;
    st.className = 'hint ' + cls;
    if (link) {
      st.appendChild(document.createTextNode('  '));
      var a = el('a', null, link);
      a.href = link;
      st.appendChild(a);
    }
  }

  function drawFeed() {
    var s = S(), on = s.foundry.on, st = $('cbFoundryStatus'), fs = feedState();
    $('cbFoundry').textContent = 'FOUNDRY FEED: ' + (on ? 'ON' : 'OFF (all by hand)');
    $('cbFoundry').classList.toggle('on', on);
    $('cbConnect').disabled = fs !== 'ok';
    if (fs === 'away') say(st, 'bad', 'FOUNDRY: OFF.  This copy of the page can\'t reach Foundry.  For Foundry, open this one in the same browser as your Foundry GM tab:', foundryUrl);
    else if (fs === 'none') say(st, 'bad', 'FOUNDRY: NOT HEARD.  Check: Foundry is open in this same browser, you are logged in as Gamemaster there, and OMNISCREEN Bridge is ticked in Manage Modules.  Foundry pops up "OMNISCREEN bridge is on" when it loads.');
    else if (fs === 'lost') say(st, 'bad', 'FOUNDRY: LOST (last heard ' + Math.round((Date.now() - feedAt) / 1000) + 's ago).  Is the Foundry GM tab still open?');
    else {
      var linked = s.combat.units.filter(function (u) { return u.fkey; }).length;
      say(st, on ? 'ok' : '', 'FOUNDRY: CONNECTED.  ' + feed.combatants.length + ' mechs and NPCs on the scene' +
        (feed.inCombat ? ', round ' + feed.round : ', no combat started') + '.  ' + linked + ' of ' + s.combat.units.length + ' cards follow Foundry' +
        (on ? '.' : ', but the feed is OFF.') + (feed.combatants.length && !linked ? '  Press CONNECT TO FOUNDRY.' : ''));
    }
    // One chip per card: green for the party, red for enemies.  Solid = following Foundry right now.
    var box = $('cbFoundryLinks'), byKey = {};
    ((feed && feed.combatants) || []).forEach(function (c) { byKey[c.key] = c; });
    box.textContent = '';
    if (fs === 'away') return;
    s.combat.units.forEach(function (u) {
      var c = u.fkey && byKey[u.fkey], ok = !!(c && on && fs === 'ok');
      var t = u.label + (!u.fkey ? ': BY HAND' : c ? ' = ' + c.name : ': NOT ON THE SCENE');
      box.appendChild(el('span', 'fd-link ' + u.side + (ok ? ' ok' : '') + (u.fkey && !c ? ' miss' : ''), t));
    });
  }

  function connect() {
    var fs = feedState();
    if (fs === 'away') { window.alert('This copy of the control page can\'t reach Foundry.  Open ' + foundryUrl + ' in the same browser as your Foundry GM tab.'); return; }
    if (fs !== 'ok') { window.alert('Foundry isn\'t talking to this page yet.  See the red line under the button.'); return; }
    if (!feed.combatants.length) { window.alert('Foundry is connected, but the scene you have open in Foundry has no visible mechs or NPCs.'); return; }
    if (!window.confirm('This will reset all players and enemies to match Foundry (' + feed.combatants.length + ' on the scene).  Continue?')) return;
    var s = S();
    s.foundry.on = true;
    var n = OMS.foundry.connect(s, feed);
    api.commit();
    OMS.sync.send('foundry-linked', { cards: n });
  }

  OMS.combatControl = {
    // A snapshot from the Foundry bridge.  Merge it, and publish only if the TV would change.
    feed: function (snap) {
      feed = snap;
      feedAt = Date.now();
      feedSig = snap.combatants.map(function (c) { return c.key + '=' + c.name; }).join(',');
      if (OMS.foundry.apply(S(), snap)) api.commit(); else { this.draw(); }
    },

    init: function (a) {
      api = a;
      R.encounters.forEach(function (enc) {
        $('cbEncs').appendChild(btn('LOAD ' + enc.name, 'enc-btn', function () {
          var cb = S().combat;
          if (cb.units.some(function (u) { return u.side === 'enemy'; }) && !window.confirm('Replace the enemies on the board with ' + enc.name + '?')) return;
          K.loadEncounter(cb, enc.id);
          S().round = CFG.session.startRound;
          S().screen = 'combat';
          api.commit();
        }));
      });
      $('cbNewRound').addEventListener('click', function () {
        var s = S();
        s.round += 1;
        s.combat.units.forEach(function (u) { u.acted = false; });
        api.commit();
      });
      $('cbRoundDown').addEventListener('click', function () { var s = S(); s.round = Math.max(1, s.round - 1); api.commit(); });
      $('cbConnect').addEventListener('click', connect);
      $('cbFoundry').addEventListener('click', function () {
        var s = S();
        s.foundry.on = !s.foundry.on;
        if (!s.foundry.on) s.combat.units.forEach(function (u) { u.active = false; u.fcond = []; });
        else if (feed) OMS.foundry.apply(s, feed);
        api.commit();
      });
      setInterval(drawFeed, 1000);
      $('cbSys').addEventListener('click', function () { var cb = S().combat; cb.showSys = !cb.showSys; api.commit(); });
      $('cbPano').addEventListener('change', function () { S().combat.panoOnLock = $('cbPano').checked; api.commit(); });

      Object.keys(R.enemies).forEach(function (k) {
        var o = el('option', null, R.enemies[k].cls + ' // ' + R.enemies[k].template + (k === 'mitosis' ? ' (MITOSIS)' : k === 'seeder1' ? ' (TYPE 1)' : k === 'seeder2' ? ' (TYPE 2)' : ''));
        o.value = k;
        $('cbAddRef').appendChild(o);
      });
      $('cbAdd').addEventListener('click', function () {
        var cb = S().combat, n = cb.units.filter(function (u) { return u.side === 'enemy'; }).length + 1;
        var ref = $('cbAddRef').value;
        K.addEnemy(cb, ref, ref === 'mitosis' ? 'MITOSIS' : 'P' + n);
        api.commit();
      });

      // Clocks: show toggles and steppers
      C.clocks.forEach(function (def) {
        var w = el('div', 'ck-ctl');
        var show = btn(def.label, 'sm', function () { var cb = S().combat; cb.show[def.id] = !cb.show[def.id]; api.commit(); });
        show.setAttribute('data-clock', def.id);
        w.appendChild(show);
        var out = el('output');
        out.setAttribute('data-clock-out', def.id);
        function step(by) {
          var s = S();
          if (def.kind === 'locks') s.locksDone = clamp(s.locksDone + by, 0, CFG.session.locksTotal);
          else if (def.kind === 'counter') { var c = CFG.session.counters[def.counter]; s.counters[def.counter] = clamp(s.counters[def.counter] + by, c.min, c.max); }
          else s.clocks[def.id] = clamp((s.clocks[def.id] || 0) + by, 0, CFG.session.clocks[def.id].segments);
          api.commit();
        }
        w.appendChild(btn('-', 'sm', function () { step(-1); }));
        w.appendChild(out);
        w.appendChild(btn('+', 'sm', function () { step(1); }));
        $('cbClockCtl').appendChild(w);
      });
    },

    draw: function () {
      var s = S(), cb = s.combat;
      drawFeed();
      $('cbRoundOut').textContent = s.round;
      $('cbSys').textContent = 'SYS + SHIP LOG ON HUD: ' + (cb.showSys ? 'SHOWN' : 'HIDDEN');
      $('cbSys').classList.toggle('on', cb.showSys);
      $('cbPano').checked = !!cb.panoOnLock;
      C.clocks.forEach(function (def) {
        document.querySelector('[data-clock="' + def.id + '"]').classList.toggle('on', !!cb.show[def.id]);
        var o = document.querySelector('[data-clock-out="' + def.id + '"]');
        o.textContent = def.kind === 'locks' ? s.locksDone + '/' + CFG.session.locksTotal
          : def.kind === 'counter' ? String(s.counters[def.counter])
          : (s.clocks[def.id] || 0) + '/' + CFG.session.clocks[def.id].segments;
      });
      // Rebuild the unit rows only when the set of units changes, so typing in a box isn't interrupted.
      var sig = cb.units.map(function (u) { return u.uid; }).join(',');
      if (sig !== rowSig) {
        rowSig = sig;
        rows = {};
        var box = $('cbUnits');
        box.textContent = '';
        cb.units.forEach(function (u) { rows[u.uid] = buildRow(u); box.appendChild(rows[u.uid].node); });
      }
      cb.units.forEach(function (u) { rows[u.uid].update(u); });
    }
  };
})();
