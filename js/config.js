/* OMNISCREEN config.  Every number the app uses lives here.
   Words live in js/content.js.  Bump VERSION on every code change, then run `node tools/stamp.js`. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.VERSION = '0.10.1';

  OMS.CONFIG = {
    // The TV is drawn on a fixed stage, then scaled to fit the window.  16:9 for a 1080p TV.
    stage: { width: 1920, height: 1080 },

    // Local sync between the control window and the TV window.  Bump the key's suffix if the state shape changes.
    sync: {
      channel: 'omniscreen',
      storageKey: 'omniscreen.state.v1'
    },

    // Idle screen
    idle: {
      rockSize: 400,         // px, R.O.C.K. token width on the stage
      rockBobPx: 18,         // how far he floats up and down
      rockBobSeconds: 4.2,   // one float cycle
      rockLineSeconds: 8,    // how long each R.O.C.K. status line stays up
      clockTickMs: 1000      // wall clock refresh
    },

    // NPC chatter column (right side of Idle and Combat)
    chatter: {
      width: 480,              // px on the stage
      maxLines: 14,            // oldest lines drop off the top past this
      spareSlots: 3,           // empty "for future use" bark buttons on the control page
      typeCharsPerSecond: 40,  // how fast the newest line types in
      fadeFloor: 0.25,         // opacity of the oldest line on screen
      ambientMinSeconds: 50,   // quiet ship-log trickle: random gap between lines
      ambientMaxSeconds: 90,
      staticGlyphMs: 90        // how often REMNANT static scrambles
    },

    // Blinkspace pulse audio bed, played from the TV window
    pulse: { volume: 0.6 },

    // How often the control page looks for a newer version on the site
    update: { checkMinutes: 5 },

    // Small TV preview on the control page
    preview: { width: 480, storageKey: 'omniscreen.preview' },

    // Mission brief: each block fades in this long after the one before it
    brief: { revealStepMs: 350 },

    // Planetary scan screen
    scan: {
      revealStepMs: 160,      // each panel comes up this long after the one before it
      sweepMs: 1800,          // the scan line's first pass over the globe
      completeMs: 2200,       // SCANNING... turns to SCAN COMPLETE after this
      spinRadPerSec: 0.16,    // globe rotation speed (OMNISLATE's speed)
      moonRadPerSec: 0.35,    // innermost moon's orbit speed; outer moons go slower
      frameMs: 40,            // redraw the globe at most this often (25 fps)
      maxMoons: 5,            // moons drawn around the globe
      textMaxPx: 27,          // text panels start at this size and shrink until everything fits
      textMinPx: 17
    },

    // Combat HUD
    combat: {
      hideOnHud: ['SYS'],      // chatter speakers hidden on the HUD unless the GM turns them back on
      enemyColumns: 3,         // enemy cards per row when there are more than enemyColumnsMax
      enemyColumnsMax: 4,      // up to this many enemies sit in one row
      // No scrolling on the TV: with many enemies the cards shrink (and gain columns) until all fit.
      fitMaxColumns: 6,        // most enemy cards in one row
      fitMinScale: 0.55,       // smallest card size, as a share of full size
      fitStep: 0.05            // how much smaller each try is
    },

    // Foundry feed (foundry/bridge.js).  The control page asks Foundry for a fresh snapshot this often,
    // and calls the link lost after staleSeconds with no answer.
    foundry: { pingMs: 3000, staleSeconds: 10, writeHoldMs: 2500 },   // writeHoldMs: after a change here, snapshots leave that field alone this long

    // Screen changes.  Ordinary switches fade to black and back, with a tiny R.O.C.K. in the corner.
    fade: { screenMs: 300, rockSize: 90 },

    // The R.O.C.K. wipe: LOADING..., he enters from a corner, pauses, dashes through the letters, and leaves.
    // Used into a takeover and on RELEASE.  The whole thing stays under 2 seconds.
    wipe: {
      fadeInMs: 120,      // black and the word come up
      enterMs: 400,       // R.O.C.K. flies in from a corner
      pauseMs: 220,       // he looks at the word
      dashMs: 380,        // through the letters and off the screen
      bonkMs: 320,        // extra time when he bonks the last letter
      blankMs: 180,       // empty black before the new screen
      fadeOutMs: 260,     // new screen comes up
      rockSize: 200,      // px
      bonkChance: 0.2,    // how often he bonks the last letter instead of clearing it
      scatterPx: [220, 520]   // how far a letter flies, min and max
    },

    // HOLD: black with a small R.O.C.K. in the corner while the GM sets things up
    hold: {
      rockSize: 120,          // px
      marginPx: 48,           // from the bottom-right corner
      blinkMinSeconds: 3,     // his lights blink at random in this range
      blinkMaxSeconds: 7,
      gagAfterSeconds: 20,    // a long hold gets a small idle gag after this
      gagMinSeconds: 25,      // then one every so often in this range
      gagMaxSeconds: 45
    },

    // Takeovers
    takeover: {
      typeCharsPerSecond: 28,   // Incoming Transmission line
      glitchMs: 900,            // REMNANT intrusion: how long the corruption runs before the work order slams in
      stampAutoSeconds: 4,      // default auto-return for a reveal stamp
      intrusionAutoSeconds: 8,  // default auto-return for a REMNANT intrusion
      driftSeconds: 14,         // Blackout SIGNAL LOST: how long R.O.C.K. takes to drift away
      autoMaxSeconds: 120       // highest auto-return the control page accepts
    },

    // Session numbers for 5 December 2026.  Words for these live in js/content.js.
    session: {
      locksTotal: 3,
      startRound: 1,
      workOrderStart: 2288,
      clocks: {
        e17door: { segments: 5 },
        kraven: { segments: 6 }
      },
      counters: {
        mines: { start: 4, min: 0, max: 9 },
        workOrders: { start: 6, min: 0, max: 99 }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
