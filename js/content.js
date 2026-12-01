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
      rem: { label: 'REM SIGNAL', value: 'INTERMITTENT' },
      rhant: { label: 'RHANT SIGNAL', value: 'INTERMITTENT' },
      workOrders: 'WORK ORDERS'
    },

    rock: {
      name: 'R.O.C.K.',
      status: 'STATUS: ROCK',
      lines: ['HOVERING', 'BEING A ROCK', 'NOT TAKING ORDERS', 'SCANNING NOTHING IN PARTICULAR']
    },

    // ---------- NPC chatter column ----------
    chatterTitle: 'SHIPNET // OPEN CHANNELS',
    chatterIsolated: 'CHANNEL ISOLATED // ',
    leet: { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' },   // the L33T box on the control page
    chatterScreens: ['idle', 'combat'],   // screens that show the column

    // Who can speak in the column.  icon is a 64 px pixel head, or none.  static: shows as broken static.
    speakers: {
      REM: { tag: 'REM', icon: 'assets/icons/rem_head_64.png', cls: 'rem' },
      RHANT: { tag: 'RHANT', icon: 'assets/icons/rhant_head_64.png', cls: 'rhant' },
      REMNANT: { tag: 'REMNANT', icon: null, cls: 'remnant' },
      STATIC: { tag: 'REMNANT', icon: null, cls: 'remnant', static: true },
      SYS: { tag: 'SYS', icon: null, cls: 'sys' },
      // Pirates always sign with a skull.  Type field tags yourself, like "P1: Hey!"
      MACHISMO: { tag: 'MACHISMO PRIMA \u2620', icon: null, mark: '\u2620', cls: 'pirate' },
      D33ZNU75: { tag: 'D33ZNu75 \u2620', icon: null, mark: '\u2620', cls: 'pirate' },
      PIRATE: { tag: 'PIRATE \u2620', icon: null, mark: '\u2620', cls: 'pirate' },
      KRAVEN: { tag: 'HELL\'S KRAVEN', icon: null, mark: 'HK', cls: 'kraven' }
    },

    // Bark banks from docs/remnant/sessions/2026-12-05/05-barks.md, keyed by trigger.
    // STATIC lines show the note only on the GM page.  The TV shows static.
    banks: [
      { id: 'safe01-fight', label: 'SAFE-01 fight', lines: [
        ['REM', 'Frame one-one-two.  Port side.  The red band.  Please be careful with the seal.'],
        ['RHANT', 'Pull it!  Pull the handle!  What are you waiting for?'],
        ['REM', 'Coupler mode reads automatic.  It has read automatic for a long time.'],
        ['RHANT', 'Get that pirate off my spine!'],
        ['REM', 'Amber lamp.  Manual.  Thank you.'],
        ['REM', 'There are four mines on this spine.  I can\'t tell you where.  I am sorry.  I can tell you there are four.'],
        ['RHANT', 'Stop hiding behind that Mirage and fight me!'],
        ['REM', 'That object is an NHP.  It believes it is a rock.  I have decided not to argue with it.'],
        ['RHANT', 'Throw the rock!  THROW THE ROCK!'],
        ['REMNANT', 'WORK ORDER 2288 // REPAIR: SPINE LAMP HOUSING, FRAME 112 // PRIORITY: ROUTINE // THANK YOU'],
        ['STATIC', 'A low hum that rises in pitch as the T-handle moves.']
      ] },
      { id: 'isolation-armed', label: 'ISOLATION ARMED', lines: [
        ['STATIC', 'One short, sharp burst.  Then nothing.'],
        ['REM', 'Isolation armed.  That is one of three.  I would like to see the other two.'],
        ['RHANT', 'One down!  Now go get the rest of it before he notices!']
      ] },
      { id: 'lancer-hit', label: 'Lancer took a hit', lines: [
        ['REM', 'Your hull is open.  I have the number if you want it.  You don\'t want it.'],
        ['RHANT', 'Get behind something!  Anything!  Now!'],
        ['REM', 'Structure damage.  Please move.  Please.'],
        ['RHANT', 'That\'s MY Lancer you\'re shooting at!']
      ] },
      { id: 'pirate-down', label: 'Pirate down', lines: [
        ['RHANT', 'Ha!  Good!  Next!'],
        ['REM', 'Their pilot is alive.  I can hear the suit beacon.'],
        ['RHANT', 'Put another one down like that.  I want to see it again.']
      ] },
      { id: 'e17', label: 'E-17 corridor', lines: [
        ['REMNANT', 'WORK ORDER 2290 // REPAIR: ENCLOSURE DOOR, E-17 // DAMAGE: 300 MM CUT, FULL DEPTH // THANK YOU'],
        ['REM', 'The enclosure door is three hundred millimeters of plate.  Now it is two hundred and forty.'],
        ['RHANT', 'Stop counting the door and help them!'],
        ['REM', 'I am helping.  This is how I help.'],
        ['RHANT', 'The debris is slow!  The lane is fast!  Pick one!'],
        ['REM', 'The cutter is the one with the glare.  Please stop the cutter.'],
        ['STATIC', 'The corridor lights pulse in time with it.'],
        ['REMNANT', 'WORK ORDER 2290 // CANCELLED // NOT REQUIRED']
      ] },
      { id: 'e17-fail', label: 'E-17 door cut', lines: [
        ['REM', 'The door is open.  The console is in there.  We needed the console.'],
        ['RHANT', 'Then go in and take it back!'],
        ['REMNANT', 'WORK ORDER // REPAIR: SC-1 HOUSING // PRIORITY: URGENT']
      ] },
      { id: 'sc1-door', label: 'SC-1 door', lines: [
        ['REM', 'SC-1 is through there.  So are other people.  I can\'t see how many.'],
        ['RHANT', 'Guns up.  Whoever\'s in there, guns up.'],
        ['STATIC', 'Long and soft, as the Kraven gun lowers.']
      ] },
      { id: 'spare', label: 'Spare lines', lines: [
        ['REM', 'I knew the crew on this deck.  I knew all of their names.  I am still saying them.'],
        ['RHANT', 'Nobody else dies on my ship.  Do you hear me?  Nobody!'],
        ['REM', 'Please don\'t be alone in the bay.'],
        ['RHANT', 'Let me out and I\'ll do this myself!'],
        ['REM', 'That reading is wrong.  I would like it to be wrong.']
      ] }
    ],

    // Quiet ship-log trickle.  Plain status noise, nothing the players need to act on.
    ambient: [
      ['SYS', 'DECK 4 // PRESSURE NOMINAL'],
      ['SYS', 'FRAME 088 // HULL TEMP STEADY'],
      ['SYS', 'CREW BEACON SWEEP // 0 RESPONDING'],
      ['SYS', 'LIFE SUPPORT // RECYCLER CYCLE COMPLETE'],
      ['SYS', 'REACTOR LOOP B // WITHIN LIMITS'],
      ['SYS', 'DOCKING SPINE // LIGHTING 61%'],
      ['SYS', 'GRAV PLATING P-03 // DRIFT CORRECTED'],
      ['SYS', 'SENSOR MAST // RECALIBRATING'],
      ['SYS', 'PRINTER BAY // IDLE'],
      ['SYS', 'COMMS ARRAY // CARRIER ONLY'],
      ['REMNANT', 'WORK ORDER 2279 // REPAIR: VENT GRILLE, P-02 // OVERDUE'],
      ['REMNANT', 'WORK ORDER 2283 // REPLACE: CORRIDOR LUMEN, B-08 // OVERDUE'],
      ['REMNANT', 'WORK ORDER 2286 // SEAL: CONDUIT, FRAME 090 // ASSIGNED']
    ],

    // Blinkspace pulse.  Manual only.  Starts the looping audio on the TV and logs one line.
    pulse: {
      line: ['SYS', 'BLINKSPACE // REPEATING PULSE DETECTED // SOURCE UNRESOLVED'],
      audio: 'assets/audio/pulse.mp3'
    },

    // ---------- Mission briefs ----------
    // From docs/remnant/sessions/2026-12-05/.  Player-facing only.  Same six fields as the session docs.
    briefKicker: 'MISSION BRIEF',
    briefLabels: { objective: 'OBJECTIVE', details: 'KNOWN DETAILS', success: 'SUCCESS', failure: 'FAILURE' },
    briefs: [
      { id: 'safe01', title: 'ISOLATION INTERLOCK', tag: 'EP-7 // STAGE 1',
        location: 'PCV-L Deimos, docking spine, frame 112.  The red-banded interlock cabinet on the port side.',
        objective: 'Arm the isolation interlock by hand, following EP-7 Stage 1, and hold the spine until it is done.',
        details: 'The interlock is air-gapped.  It can\'t be thrown from any console, and the ship\'s network can\'t stop it either.  Three steps: break the seal (1.1), turn COUPLER MODE from AUTO to MANUAL (1.2), pull and lock the T-handle (1.3).  The spine lamp reads ISOLATION ARMED when it\'s done.',
        success: 'The legionspace coupler is out of automatic.  Stage 2 at SC-1 becomes possible.',
        failure: 'The coupler stays in AUTO.  Stage 2 can\'t start until someone comes back to frame 112 and finishes the job.' },
      { id: 'e17', title: 'GATE E-17', tag: 'EP-7 // STAGE 2 APPROACH',
        location: 'PCV-EN Proxima, P-04, service corridor E-17.  The last stretch before the Safety Enclosure and console SC-1.',
        objective: 'Break through to the enclosure door before the pirates cut it open.',
        details: 'A pirate salvage crew holds the corridor.  Their cutter is already working on the enclosure door.  EP-7 is clear about SC-1: if the console is damaged, it needs replacement hardware.  The corridor is choked with debris on both sides, with one clear lane down the middle.',
        success: 'The door holds and SC-1 is untouched.  The way to Stage 2 is open.',
        failure: 'The pirates breach the enclosure and strip parts from SC-1.  Stage 2 gets harder.' },
      { id: 'sc1', title: 'SAFETY ENCLOSURE', tag: 'EP-7 // STAGE 2',
        location: 'PCV-EN Proxima, P-04, the Safety Enclosure.  Hardwired safety console SC-1.',
        objective: 'Run EP-7 Stage 2 at SC-1: both command keys, STAGED DISCONNECT, and hold until the coupler load falls below 10%.',
        details: 'Hell\'s Kraven hold the enclosure and are fighting pirates for it.  The Kraven have offered a deal: help clear the pirates and you get the console.  EP-7 says do not select EMERGENCY DUMP, and do not let SC-1 be damaged.',
        success: 'COUPLER RELEASED.  Lock 2 of 3.  Stage 3 can start.',
        failure: 'The coupler stays linked.  Stage 2 has to be tried again, with the enclosure in someone else\'s hands.' }
    ],

    // ---------- Combat HUD ----------
    combat: {
      round: 'ROUND',
      lancers: 'LANCERS',
      hostiles: 'HOSTILES',
      acted: 'ACTED',
      ready: 'READY',
      destroyed: 'DESTROYED',
      asOf: 'AS OF R',
      live: 'LIVE',
      intel: 'INTEL',
      weapons: 'WEAPONS',
      systems: 'SYSTEMS',
      mitosis: 'MITOSIS',
      noEncounter: 'NO CONTACTS',
      // Reveal levels, from the Lancer core book: class and template are always public (GM chapter),
      // Spotter rank 2 Lock On gives the stat line, a full Scan gives weapons and systems.
      levels: ['CONTACT', 'LOCKED', 'SCANNED']
    },

    // Enemy card fields.  lvl: the reveal level that shows it.  dyn: changes in play, so it can be LIVE or a snapshot.
    enemyFields: [
      { k: 'hp', label: 'HP', lvl: 1, dyn: true },
      { k: 'structure', label: 'STRUCT', lvl: 2, dyn: true },
      { k: 'heat', label: 'HEAT', lvl: 2, dyn: true },
      { k: 'armor', label: 'ARMOR', lvl: 1 },
      { k: 'speed', label: 'SPEED', lvl: 1 },
      { k: 'evasion', label: 'EVA', lvl: 1 },
      { k: 'edef', label: 'E-DEF', lvl: 1 },
      { k: 'skills', label: 'H/A/S/E', lvl: 1 },
      { k: 'stress', label: 'STRESS', lvl: 2 },
      { k: 'sensors', label: 'SENSOR', lvl: 2 },
      { k: 'save', label: 'SAVE', lvl: 2 },
      { k: 'heatcap', label: 'HEATCAP', lvl: 2 },
      { k: 'weapons', label: 'WEAPONS', lvl: 2 },
      { k: 'systems', label: 'SYSTEMS', lvl: 2 }
    ],

    conditions: ['LOCK ON', 'SHREDDED', 'JAMMED', 'IMPAIRED', 'SLOWED', 'IMMOBILIZED', 'STUNNED', 'PRONE', 'INVISIBLE', 'HIDDEN', 'EXPOSED', 'ENGAGED', 'DANGER ZONE'],

    // Clocks strip on the Combat HUD.  The control page picks which ones show.
    clocks: [
      { id: 'locks', label: 'EP-7 LOCKS', kind: 'locks' },
      { id: 'mines', label: 'MINES', kind: 'counter', counter: 'mines', suffix: 'UNSEEN' },
      { id: 'e17door', label: 'ENCLOSURE DOOR', kind: 'clock' },
      { id: 'kraven', label: 'KRAVEN', kind: 'clock' }
    ],

    party: [
      { id: 'alpha', callsign: 'ALPHA', frame: 'KIDD' },
      { id: 'goat', callsign: 'THE GOAT', frame: 'GOBLIN' },
      { id: 'orange', callsign: 'ORANGE', frame: 'EVEREST' },
      { id: 'blue', callsign: 'BLUE', frame: 'NELSON' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
