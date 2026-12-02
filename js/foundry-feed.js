/* OMNISCREEN Foundry feed, control side.  Merges a snapshot from the Foundry bridge (foundry/bridge.js)
   into state.combat.  The control page still owns the state: the TV never hears from Foundry directly.

   Each unit can be linked to one Foundry combatant by u.fkey:
     missing   = AUTO: link to the first good match by name the next time a snapshot arrives
     ''        = NONE: hand-driven, Foundry never touches it
     'a:...'   = a linked actor (player mechs), stays linked across scenes
     't:...'   = one token (enemies)
   A linked unit takes HP, heat, structure, stress, max values, ACTED, the active turn, and conditions
   from Foundry.  Reveal levels, snapshots, LIVE, intel, overrides, and MITOSIS stay with the GM. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};
  var C = OMS.CONTENT;

  function norm(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(); }
  function words(s) { return ' ' + norm(s) + ' '; }

  // Does Foundry word sequence h appear in the combatant's token name or actor name?
  function has(c, h) {
    h = ' ' + norm(h) + ' ';
    return h.length > 2 && (words(c.name).indexOf(h) !== -1 || words(c.actor).indexOf(h) !== -1);
  }

  // How well does Foundry combatant c match OMNISCREEN unit u?  0 = not at all.
  function score(u, c) {
    var i, hints;
    if (u.side === 'party') {
      if (c.side !== 'friendly') return 0;
      var P = OMS.combat.partyData(u);
      hints = (P && P.foundry) || [];
      for (i = 0; i < hints.length; i++) if (has(c, hints[i])) return c.type === 'mech' ? 3 : 2;   // a mech beats its pilot
      return 0;
    }
    if (c.side === 'friendly') return 0;
    if (norm(c.name) === norm(u.label)) return 4;
    var D = OMS.ROSTER.enemies[u.ref];
    hints = (D && D.foundry) || [];
    for (i = 0; i < hints.length; i++) if (has(c, hints[i])) return 2;
    return D && has(c, D.cls) ? 1 : 0;
  }

  function conditions(statuses) {
    var map = C.foundryConditions || {}, out = [];
    (statuses || []).forEach(function (id) { var n = map[id]; if (n && out.indexOf(n) === -1) out.push(n); });
    return out;
  }

  OMS.foundry = {
    // Link every AUTO unit to an unclaimed match.  The best matches go first, so the exact name
    // "Seeder T2" wins over a card that only shares the class SEEDER.  Units that find nothing stay AUTO.
    autoLink: function (units, combatants) {
      var claimed = {}, taken = {}, pairs = [];
      units.forEach(function (u) { if (u.fkey) claimed[u.fkey] = true; });
      units.forEach(function (u, ui) {
        if ('fkey' in u) return;
        combatants.forEach(function (c, ci) {
          var sc = claimed[c.key] ? 0 : score(u, c);
          if (sc > 0) pairs.push({ u: u, c: c, s: sc, o: ui * 1000 + ci });
        });
      });
      pairs.sort(function (x, y) { return (y.s - x.s) || (x.o - y.o); });
      pairs.forEach(function (p) {
        if (taken[p.u.uid] || claimed[p.c.key]) return;
        p.u.fkey = p.c.key;
        taken[p.u.uid] = true;
        claimed[p.c.key] = true;
      });
    },

    // Merge one snapshot.  Returns true when anything the TV draws changed.
    apply: function (state, snap) {
      if (!state.foundry || !state.foundry.on || !snap || !snap.combatants) return false;
      var cb = state.combat, before = JSON.stringify([cb.units, state.round]);
      var byKey = {};
      snap.combatants.forEach(function (c) { byKey[c.key] = c; });
      this.autoLink(cb.units, snap.combatants);
      cb.units.forEach(function (u) {
        if (!u.fkey) { if (u.active) u.active = false; return; }
        var c = byKey[u.fkey];
        if (!c) {
          // Gone from the tracker, or hidden by the GM: a linked enemy leaves the TV until it is back.
          u.active = false;
          if (u.side === 'enemy' && snap.inCombat) u.hidden = true;
          return;
        }
        var m = u.max || {};
        if (c.hp) { u.hp = c.hp.value; m.hp = c.hp.max; }
        if (c.heat) { u.heat = c.heat.value; m.heat = c.heat.max; }
        if (c.structure) { u.structure = c.structure.value; m.structure = c.structure.max; }
        if (c.stress) { u.stress = c.stress.value; m.stress = c.stress.max; }
        u.max = m;
        u.active = !!c.active && snap.inCombat;
        if (c.act && snap.inCombat) u.acted = c.act.value <= 0 && !u.active;
        u.fcond = conditions(c.statuses);
        if (u.side === 'enemy') { u.destroyed = !!c.defeated; u.hidden = false; }
      });
      if (snap.inCombat && snap.round > 0) state.round = snap.round;
      return JSON.stringify([cb.units, state.round]) !== before;
    },

    // Text for the link picker on the control page.
    label: function (c) {
      return c.name + (c.actor && norm(c.actor) !== norm(c.name) ? ' (' + c.actor + ')' : '') + ' [' + c.side.toUpperCase() + ']';
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
