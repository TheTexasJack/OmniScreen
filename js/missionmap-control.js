/* OMNISCREEN Mission Map card on the control page: BACK, ADVANCE, jump to any step, and SHOW ON TV.
   FLASH ON ADVANCE puts the map on the TV for a few seconds after a step change, then goes back.
   The map data is a campaign pack (OMS.MISSION_MAPS).  The TV side is js/missionmap-display.js. */
(function () {
  'use strict';
  var OMS = window.OMS, CFG = OMS.CONFIG.missionMap;
  var MAPS = OMS.MISSION_MAPS || [];
  var $ = function (id) { return document.getElementById(id); };
  var api = null;
  var built = null;

  function mapOf(s) {
    for (var i = 0; i < MAPS.length; i++) if (MAPS[i].id === s.mmap.mapId) return MAPS[i];
    return MAPS[0] || null;
  }

  function flash(s) {
    var m = s.mmap;
    if (!m.flash || s.hold || s.screen === 'takeover') return;
    var ms = CFG.flashSeconds * 1000 + OMS.CONFIG.fade.screenMs * 2;
    if (s.screen === 'map') { if (m.until) m.until = Date.now() + ms; return; }   // shown for good: leave it
    m.returnTo = s.screen;
    m.until = Date.now() + ms;
    s.screen = 'map';
  }

  function go(step) {
    var s = api.state(), M = mapOf(s);
    if (!M) return;
    step = Math.max(0, Math.min(M.steps.length - 1, step));
    if (step === s.mmap.step) return;
    s.mmap.step = step;
    flash(s);
    api.commit();
  }

  function buildList(M) {
    var ol = $('mmCtlSteps');
    ol.textContent = '';
    M.steps.forEach(function (st, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mm-ctl-step';
      var n = document.createElement('span');
      n.className = 'mm-ctl-n';
      n.textContent = String(i + 1);
      var t = document.createElement('span');
      t.className = 'mm-ctl-t';
      t.textContent = st.label + ' // ' + st.place;
      b.appendChild(n);
      b.appendChild(t);
      if (st.secret) {
        var k = document.createElement('span');
        k.className = 'mm-ctl-secret';
        k.textContent = 'SECRET';
        b.appendChild(k);
      }
      b.addEventListener('click', function () { go(i); });
      li.appendChild(b);
      ol.appendChild(li);
    });
    built = M.id;
  }

  OMS.missionMapControl = {
    init: function (a) {
      api = a;
      var s = api.state();
      if (!s.mmap || !s.mmap.mapId) s.mmap = OMS.sync.defaultState().mmap;
      if (MAPS.length > 1) {
        var sel = $('mmMap');
        MAPS.forEach(function (M) {
          var o = document.createElement('option');
          o.value = M.id;
          o.textContent = M.title;
          sel.appendChild(o);
        });
        sel.hidden = false;
        sel.addEventListener('change', function () {
          var st = api.state();
          for (var i = 0; i < MAPS.length; i++) if (MAPS[i].id === sel.value) { st.mmap.mapId = sel.value; st.mmap.step = MAPS[i].startStep || 0; }
          api.commit();
        });
      }
      $('mmBack').addEventListener('click', function () { go(api.state().mmap.step - 1); });
      $('mmNext').addEventListener('click', function () { go(api.state().mmap.step + 1); });
      $('mmShow').addEventListener('click', function () {
        var st = api.state();
        st.screen = 'map';
        st.mmap.until = 0;
        api.commit();
      });
      $('mmFlash').addEventListener('change', function () { api.state().mmap.flash = this.checked; api.commit(); });
      // Hand the TV back when a flash runs out.  Checked here so it survives a reload of this page.
      setInterval(function () {
        var st = api.state(), m = st.mmap;
        if (!m || !m.until) return;
        if (st.screen !== 'map') { m.until = 0; return; }   // the GM moved on by hand
        if (st.hold) return;
        if (Date.now() >= m.until) { st.screen = m.returnTo || 'idle'; m.until = 0; api.commit(); }
      }, 250);
    },

    draw: function () {
      var s = api.state(), M = mapOf(s);
      if (!M) { $('mmCtlNow').textContent = 'No mission map in this campaign.'; return; }
      if (built !== M.id) buildList(M);
      var cur = s.mmap.step, st = M.steps[cur];
      $('mmMap').value = M.id;
      $('mmCtlNow').textContent = 'STEP ' + (cur + 1) + ' / ' + M.steps.length + ': ' + st.label + ' // ' + st.place;
      $('mmBack').disabled = cur <= 0;
      $('mmNext').disabled = cur >= M.steps.length - 1;
      $('mmFlash').checked = !!s.mmap.flash;
      var flashing = s.screen === 'map' && s.mmap.until;
      $('mmShow').textContent = flashing ? 'KEEP ON TV' : 'SHOW ON TV';
      var btns = $('mmCtlSteps').querySelectorAll('.mm-ctl-step');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('done', i < cur);
        btns[i].classList.toggle('on', i === cur);
      }
    }
  };
})();
