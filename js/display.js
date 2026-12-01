/* OMNISCREEN TV window.  Listens for state from the control window and draws it.  Never changes state. */
(function () {
  'use strict';
  var OMS = window.OMS, CFG = OMS.CONFIG, C = OMS.CONTENT;
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage');
  var BUILT = { idle: true };   // screens that exist so far
  var state = null;

  // ---------- Stage scaling ----------
  function fit() {
    var w = CFG.stage.width, h = CFG.stage.height;
    var s = Math.min(window.innerWidth / w, window.innerHeight / h);
    stage.style.width = w + 'px';
    stage.style.height = h + 'px';
    stage.style.transform = 'translate(' + (window.innerWidth - w * s) / 2 + 'px,' + (window.innerHeight - h * s) / 2 + 'px) scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  // Tunables from config into CSS
  var rs = document.documentElement.style;
  rs.setProperty('--fade', CFG.fade.screenMs + 'ms');
  rs.setProperty('--rock-size', CFG.idle.rockSize + 'px');
  rs.setProperty('--bob-px', CFG.idle.rockBobPx + 'px');
  rs.setProperty('--bob-s', CFG.idle.rockBobSeconds + 's');

  // ---------- Helpers ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  // ---------- Idle: static text ----------
  $('idleTitle').textContent = C.title;
  $('idleCampaign').textContent = C.campaign;
  $('idleShip').textContent = C.ship;
  $('rockName').textContent = C.rock.name;
  $('rockStatus').textContent = C.rock.status;
  $('locksTitle').textContent = C.locksTitle;

  function tickClock() {
    var d = new Date();
    $('idleClock').textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  tickClock();
  setInterval(tickClock, CFG.idle.clockTickMs);

  var rockIdx = 0;
  function nextRockLine() {
    $('rockLine').textContent = C.rock.lines[rockIdx % C.rock.lines.length];
    rockIdx++;
  }
  nextRockLine();
  setInterval(nextRockLine, CFG.idle.rockLineSeconds * 1000);

  // ---------- Idle: state-driven parts ----------
  function drawLocks(s) {
    var ol = $('locks');
    ol.textContent = '';
    C.locks.forEach(function (L, i) {
      var done = i < s.locksDone;
      var li = el('li', 'lock' + (done ? ' done' : ''));
      li.appendChild(el('div', 'lamp'));
      var txt = el('div', 'lock-txt');
      txt.appendChild(el('div', 'lock-stage', L.stage));
      txt.appendChild(el('div', 'lock-name', L.name));
      txt.appendChild(el('div', 'lock-where', L.where));
      txt.appendChild(el('div', 'lock-state', done ? L.done : C.lockPending));
      li.appendChild(txt);
      ol.appendChild(li);
    });
  }

  function cell(k, v, vcls) {
    var c = el('div', 'cell');
    c.appendChild(el('div', 'cell-k', k));
    c.appendChild(el('div', 'cell-v' + (vcls ? ' ' + vcls : ''), v));
    return c;
  }

  function drawStrip(s) {
    var strip = $('strip'), loc = byId(C.locations, s.locationId) || C.locations[0];
    var coupler = C.coupler[Math.min(s.locksDone, C.coupler.length - 1)];
    strip.textContent = '';
    strip.appendChild(cell(C.strip.location, loc.label));
    strip.appendChild(cell(C.strip.coupler, coupler, s.locksDone ? 'ok' : 'warn'));
    strip.appendChild(cell(C.strip.rem.label, C.strip.rem.value, 'flicker'));
    strip.appendChild(cell(C.strip.rhant.label, C.strip.rhant.value, 'flicker'));
    strip.appendChild(cell(C.strip.workOrders, String(s.counters.workOrders), 'big'));
  }

  // ---------- Screen switching ----------
  function show(name) {
    var target = BUILT[name] ? name : 'pending';
    if (target === 'pending') $('pendingTitle').textContent = String(name).toUpperCase();
    var all = stage.querySelectorAll('.screen');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i].getAttribute('data-screen') === target);
  }

  function render(s) {
    state = s;
    drawLocks(s);
    drawStrip(s);
    show(s.screen);
  }

  OMS.sync.listen(render);

  // Double-click or F toggles full screen on the TV window.
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }
  document.addEventListener('dblclick', fullscreen);
  document.addEventListener('keydown', function (e) { if (e.key === 'f' || e.key === 'F') fullscreen(); });
})();
