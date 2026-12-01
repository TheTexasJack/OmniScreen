/* OMNISCREEN GM control window.  Owns the state and publishes every change to the TV window. */
(function () {
  'use strict';
  var OMS = window.OMS, C = OMS.CONTENT, S = OMS.CONFIG.session;
  var $ = function (id) { return document.getElementById(id); };
  var state = OMS.sync.load();

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function commit() {
    OMS.sync.publish(state);
    draw();
  }

  // ---------- Build controls ----------
  C.screens.forEach(function (sc) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'screen-btn';
    b.textContent = sc.label;
    b.setAttribute('data-screen', sc.id);
    b.addEventListener('click', function () { state.screen = sc.id; commit(); });
    $('screens').appendChild(b);
  });

  C.locations.forEach(function (L) {
    var o = document.createElement('option');
    o.value = L.id;
    o.textContent = L.label;
    $('location').appendChild(o);
  });
  $('location').addEventListener('change', function () { state.locationId = this.value; commit(); });

  var steppers = {
    locksDone: function (by) { state.locksDone = clamp(state.locksDone + by, 0, S.locksTotal); },
    workOrders: function (by) {
      var c = S.counters.workOrders;
      state.counters.workOrders = clamp(state.counters.workOrders + by, c.min, c.max);
    }
  };
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      steppers[b.getAttribute('data-step')](Number(b.getAttribute('data-by')));
      commit();
    });
  });

  $('reset').addEventListener('click', function () {
    if (!window.confirm('Reset the whole session on the TV?')) return;
    var seq = state.seq;
    state = OMS.sync.defaultState();
    state.seq = seq;
    commit();
  });

  $('openTv').addEventListener('click', function () {
    window.open('display.html', 'omniscreen-tv', 'popup,width=960,height=540');
  });

  // ---------- TV link light ----------
  OMS.sync.onHello(function () {
    OMS.sync.publish(state);
    var d = new Date();
    $('link').textContent = 'TV: LINKED ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    $('link').classList.add('ok');
  });

  // ---------- Draw ----------
  function draw() {
    document.querySelectorAll('.screen-btn').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-screen') === state.screen);
    });
    $('location').value = state.locationId;
    $('locksDone').textContent = state.locksDone + ' / ' + S.locksTotal;
    $('workOrders').textContent = state.counters.workOrders;
  }

  $('ver').textContent = OMS.VERSION;
  draw();
  OMS.sync.publish(state);
})();
