/* OMNISCREEN content for REMNANT, session of 5 December 2026.
   Player-facing words only.  GM notes stay in docs/remnant/sessions/2026-12-05/.
   Numbers (clock sizes, counts) live in js/config.js. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.CONTENT = {
    title: 'OMNISCREEN',
    campaign: 'REMNANT',
    ship: 'PCV-EN PROXIMA // PCV-L DEIMOS',

    // The five TV screens, in control-page order.
    screens: [
      { id: 'idle', label: 'IDLE' },
      { id: 'brief', label: 'MISSION BRIEF' },
      { id: 'combat', label: 'COMBAT HUD' },
      { id: 'comms', label: 'COMMS' },
      { id: 'takeover', label: 'TAKEOVER' }
    ],

    // EP-7, Linked Casket Separation.  One lamp per lock: amber until done, white when done.
    locksTitle: 'EP-7 // LINKED CASKET SEPARATION',
    locks: [
      { id: 'lock1', stage: 'STAGE 1', name: 'ISOLATION INTERLOCK', where: 'DEIMOS // SAFE-01', done: 'ISOLATION ARMED' },
      { id: 'lock2', stage: 'STAGE 2', name: 'STAGED DISCONNECT', where: 'PROXIMA // SC-1', done: 'COUPLER RELEASED' },
      { id: 'lock3', stage: 'STAGE 3', name: 'INDEPENDENT CYCLE', where: 'SC-1 // LANCE BAY', done: 'CYCLE COMPLETE' }
    ],
    lockPending: 'PENDING',

    // Where the party is.  The GM picks one on the control page.
    locations: [
      { id: 'safe01', label: 'DEIMOS // DOCKING SPINE // FRAME 112' },
      { id: 'b08', label: 'PROXIMA // P-02 // GATE B-08' },
      { id: 'e17', label: 'PROXIMA // P-04 // CORRIDOR E-17' },
      { id: 'sc1', label: 'PROXIMA // P-04 // SAFETY ENCLOSURE' }
    ],

    // Coupler readout follows how many locks are done (index = locks done).
    coupler: ['LINKED // AUTO', 'LINKED // MANUAL', 'RELEASED', 'SEPARATED'],

    // The ship status strip on the Idle screen.
    strip: {
      location: 'LOCATION',
      coupler: 'COUPLER',
      rem: { label: 'REM', value: 'SIGNAL INTERMITTENT' },
      rhant: { label: 'RHANT', value: 'SIGNAL INTERMITTENT' },
      workOrders: 'WORK ORDERS'
    },

    rock: {
      name: 'R.O.C.K.',
      status: 'STATUS: ROCK',
      lines: ['HOVERING', 'BEING A ROCK', 'NOT TAKING ORDERS', 'SCANNING NOTHING IN PARTICULAR']
    },

    party: [
      { id: 'alpha', callsign: 'ALPHA', frame: 'KIDD' },
      { id: 'goat', callsign: 'THE GOAT', frame: 'GOBLIN' },
      { id: 'orange', callsign: 'ORANGE', frame: 'EVEREST' },
      { id: 'blue', callsign: 'BLUE', frame: 'NELSON' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
