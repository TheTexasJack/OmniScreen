/* OMNISCREEN config.  Every number the app uses lives here.
   Words live in js/content.js.  Bump VERSION on every code change, then run `node tools/stamp.js`. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.VERSION = '0.4.4';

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
      maxLines: 14, spareSlots: 3,            // oldest lines drop off the top past this
      typeCharsPerSecond: 40,  // how fast the newest line types in
      fadeFloor: 0.25,         // opacity of the oldest line on screen
      ambientMinSeconds: 50,   // quiet ship-log trickle: random gap between lines
      ambientMaxSeconds: 90,
      staticGlyphMs: 90        // how often REMNANT static scrambles
    },

    // Blinkspace pulse audio bed, played from the TV window
    pulse: { volume: 0.6 },

    // Small TV preview on the control page
    update: { checkMinutes: 5 },   // how often the control page looks for a newer version on the site
    preview: { width: 480, storageKey: 'omniscreen.preview' },

    // Mission brief: each block fades in this long after the one before it
    brief: { revealStepMs: 350 },

    // Combat HUD
    combat: {
      hideOnHud: ['SYS'],      // chatter speakers hidden on the HUD unless the GM turns them back on
      enemyColumns: 3,         // enemy cards per row when there are more than enemyColumnsMax
      enemyColumnsMax: 4       // up to this many enemies sit in one row
    },

    // Screen changes
    fade: { screenMs: 450 },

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
