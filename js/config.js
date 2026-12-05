/* OMNISCREEN config.  Every number the app uses lives here.
   Words live in js/content.js.  Bump VERSION on every code change, then run `node tools/stamp.js`. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.VERSION = '0.20.0';

  OMS.CONFIG = {
    // The TV is drawn on a fixed stage, then scaled to fit the window.  16:9 for a 1080p TV.
    stage: { width: 1920, height: 1080 },

    // Galaxy Map (galaxy.html): the store TV guide.  Map units are the 1932 px atlas frame.
    galaxy: {
      overviewBox: [180, 300, 1640, 1600],  // x, y, w, h of the whole-galaxy view (fit to the screen)
      finaleShift: [560, 70],    // map units the closing overview slides right and down, so the card clears the mission tags
      focusWidth: 1120,          // map units across when the camera is on one place
      focusAnchor: [0.32, 0.42], // where the place sits on screen (share of width, height); the card takes the bottom right
      routeZoomOut: 1.5,         // camera widens this much mid-route
      titleSeconds: 11,          // opening title card while the galaxy spins
      spinTurns: 0.55,           // how far the galaxy turns before it stops
      spinTilt: 0.42,            // how flat the galaxy looks while it spins (1 = face on)
      spinRadiusPx: 620,         // galaxy size on screen while it spins
      spinBloom: 0.9,            // extra glow on the galaxy while it spins
      spinSettleAt: 0.6,         // share of the title when it starts to settle into the map
      fadeSeconds: 1.2,          // fade through black where the loop wraps (match --fade in css/galaxy.css)
      mapRevealSeconds: 3,       // the full map sits on screen this long before the story starts
      startSeconds: 9,           // on the shared start (Halas)
      backSeconds: 2.2,          // camera back to the start before the next route
      routeSeconds: 5,           // flying a route out to a table
      tableSeconds: 14,          // on each table's card
      finaleSeconds: 9,          // closing overview with every route lit
      flySeconds: 2.8,           // other camera moves
      driftZoom: 0.06,           // slow push-in while holding still (share of view width)
      parallax: 0.22,            // far stars move this much slower than the map
      stars: 90000,              // particles in the spiral arms
      farStars: 26000,           // dim background stars on the parallax layer
      bulgeStars: 16000,         // particles in the core
      arms: 4,
      armPitchDeg: 20,           // how tightly the arms wind
      armWinding: -1,            // which way the arms curl: -1 makes them trail behind the clockwise title spin, like a real galaxy
      armSpread: 0.16,           // arm thickness, as a share of radius
      galaxyRadius: 880,
      glow: 0.85,                // strength of the soft bloom on the spiral arms
      glowBlur: 5,               // bloom softness, in quarter-size pixels
      farScale: 0.8,             // the far stars are single dots, so their canvas can be smaller
      starScale: 1.6,            // star field is drawn at this multiple of map units, for sharp zooms
      twinkles: 90,              // bright stars that twinkle
      mapScale: 2,               // the still parts of the map are baked into a picture this many pixels per map unit
      maxFps: 60,                // frames a second the page draws; extra refreshes on a fast monitor are skipped
      shipsPerLane: 2,
      shipSpeed: 42,             // map units per second, before each ship's own jitter
      seed: 7,                   // same sky every load
      pulseSeconds: 2.2          // mission marker pulse
    },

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

    // Auto chatter from Foundry (js/chatter-auto.js, lines in js/barks.js)
    autoChatter: {
      defaultMode: 'ask',        // ask, auto, or off
      cooldownSeconds: 10,       // AUTO: at most one line this often
      askCooldownSeconds: 4,     // ASK: at most one new waiting line this often
      bypassPrio: 9,             // a destroyed unit always gets a line, cooldown or not (9 = destroyed only)
      queueMax: 5,               // ASK: waiting lines kept; the oldest drops off
      queueExpireSeconds: 60,    // ASK: a waiting line goes stale and leaves after this
      noRepeat: 4,               // the same line isn't picked again until this many others from its list
      bigHitShare: 0.25,         // a big hit: this share of max HP or more in one go
      lowHpShare: 0.25,          // low HP: under this share of max HP
      tauntChance: 0.4,          // on a hit, the attacker gloats instead of the target complaining
      killChance: 0.6,           // on a kill, the killer gloats; otherwise a friend of the fallen speaks
      contactHostileShare: 0.6,  // fight starts: the enemy talks about the party; otherwise the party's net talks
      remnantChance: 0.12,       // big hits, structure, meltdowns, kills: REMNANT files a work order instead
      aiShare: 0.5,              // an enemy with an AI: how often the AI speaks instead of the pilot
      workOrderFrom: 2292,       // REMNANT work order numbers are picked from this range
      workOrderSpread: 100,
      // Chance a trigger makes a line at all.  Unlisted triggers always do.
      chance: { hit: 0.7, cond: 0.8, turn: 0.35, round: 0.5 },
      // Foundry status ids that get a line when gained.  Burn has its own lines.  Cover, resists, Flying, and the like stay quiet.
      conditions: ['lockon', 'shredded', 'jammed', 'impaired', 'slow', 'immobilized', 'stunned', 'prone', 'exposed', 'shutdown'],
      // Fill-in used when a line needs one that the event doesn't have
      blank: { them: 'TARGET', frame: 'MECH', count: 'SEVERAL', one: 'MECH', cond: 'A PROBLEM', me: '' }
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

    // Adventure idler: R.O.C.K.'s idle RPG (js/adventure-display.js, words in js/adventure-content.js).
    // The run is simulated in fixed steps from the seed and start time the control page sends,
    // so the TV and the control-page preview show the same hero.
    adventure: {
      leftWidth: 440,           // px, the character sheet on the left
      rightWidth: 440,          // px, inventory, companions, and journal on the right
      topHeight: 64,            // px, the brass bar across the top
      captionHeight: 150,       // px, the story line under the town
      invSlots: 25,             // inventory grid (5 by 5)
      lootFailChance: 0.25,     // a failed quest still drops loot this often
      // The opening: title screen, then character creation, then the town.  Seconds for each part.
      intro: { title: 6, ancestry: 6, cls: 5, name: 4, abilities: 4, begin: 1.6 },
      introFade: 0.8,
      cam: { width: 300, height: 290, rockPx: 240 },   // the player during play, over the journal: canvas size and R.O.C.K.'s size           // seconds the title screen takes to fade into the town
      tileW: 96, tileH: 48,     // one isometric tile in world pixels
      zoom: 1.5,                // world pixels to stage pixels (closer = R.O.C.K. easier to spot)
      outlinePx: 3,             // px, R.O.C.K.'s outline where a building or tree covers him
      outlineColor: '#ffd84a',
      nightRockAlpha: 0.85,     // at night he is drawn again on top of the dark, about this bright
      nightDark: [130, 120, 60],   // how much red, green, blue the night takes away (0 to 255)
      simHz: 60,                // simulation steps per second
      maxCatchUpSteps: 20000,   // most steps run in one frame when catching up (a late preview, a hidden tab)
      previewFps: 15,           // the control-page preview redraws at most this often
      cameraEase: 0.06,         // how fast the camera follows R.O.C.K. (share of the gap per step)
      walkTilesPerSec: 1.7,     // R.O.C.K.'s waddle speed
      rockPx: 56,               // R.O.C.K. sprite width in the town (about villager size)
      acceptSeconds: 1.5,       // time per quest taken at the board
      questsPerVisit: [2, 4],   // quests taken per board visit, min and max
      winShare: 0.14,           // share of quests taken that a rock can surely do; the rest mostly fail
      trySeconds: 3.6,          // each step of an attempt
      resultSeconds: 4.8,       // the outcome stays up this long
      eventSeconds: 5,          // a random event pauses the walk this long
      visRideSeconds: 14,       // a critter that lands on him (bird, frog, cat...) rides along this long
      shopSeconds: 5,           // time spent buying gear
      titleCheckSeconds: 0.5,   // how often new titles are checked
      eventChancePerSec: 0.07,  // while walking
      eventCooldownSec: 18,     // at least this long between events
      rareShare: 0.06,          // share of events picked from the rare (easter egg) list
      dayMinutes: 8,            // one full day and night
      dayStart: 0.12,           // a new run starts this far into the day (morning)
      nightShare: 0.28,         // share of the day that is night
      nightRestChance: 0.35,    // at night, chance he stops at the tavern between board visits
      restSeconds: 9,
      tierUnlock: [1, 3, 6],    // level that unlocks simple, hard, and epic quests
      xpBase: 20, xpPerLevel: 16,   // XP to the next level = xpBase + xpPerLevel * level
      xp: { fail: [2, 6], win: [[18, 30], [35, 55], [80, 120]] },   // per outcome; wins by tier
      gold: { win: [[8, 20], [25, 50], [70, 140]] },
      levelStats: { main: 2, other: 1, rockness: 1 },   // stat gains per level
      mossPerMinute: 1,         // MOSS grows on its own
      logLines: 5,              // quest log lines on the sheet (fewer, bigger)
      maxParticles: 40, maxBubbles: 4
    },

    // The town of Mossbottom, in isometric tiles.  Row = y (north to south), column = x (west to east).
    // Ground: . grass, # road, o plaza, ~ water, = bridge or dock, f field, g graveyard, r rocky, s sand.
    // Buildings and props block the way.  Each place has a spot (where R.O.C.K. stands) and a giver tile.
    adventureTown: {
      ground: [
        '..........##......~rrr',
        '.gggggg...##......~rrr',
        '.gggggg...##......~rrr',
        '.gggggg...##......~rrr',
        '.gggggg...##......~rrr',
        '..........##......~...',
        '..........##......~...',
        '..........##......~...',
        '........oooooo....~...',
        '........oooooo....~...',
        '########oooooo####=###',
        '########oooooo####=###',
        '........oooooo....~...',
        '........oooooo....~...',
        '..........##......~...',
        '..........##......~...',
        'sssssss...##......~...',
        's~~~~ss...##......~...',
        's~~~~=s...##......~...',
        's~~~~=s...##ffffff~...',
        's~~~~ss...##ffffff~...',
        'sssssss...##ffffff~...'
      ],
      // x, y, w (east), d (south), h (wall height px), kind, place, door face (+x or +y side) and door offset
      buildings: [
        { x: 4, y: 6, w: 3, d: 3, h: 70, kind: 'tavern', place: 'tavern', door: 'x', at: 1 },
        { x: 13, y: 4, w: 3, d: 3, h: 60, kind: 'smith', place: 'smith', door: 'y', at: 1 },
        { x: 14, y: 12, w: 3, d: 2, h: 80, kind: 'hall', place: 'hall', door: 'y', at: 1 },
        { x: 5, y: 12, w: 3, d: 2, h: 56, kind: 'bakery', place: 'bakery', door: 'x', at: 0 },
        { x: 1, y: 12, w: 2, d: 2, h: 190, kind: 'tower', place: 'tower', door: 'x', at: 1 },
        { x: 13, y: 16, w: 3, d: 2, h: 66, kind: 'barn', place: 'farm', door: 'y', at: 1 },
        { x: 15, y: 1, w: 2, d: 2, h: 76, kind: 'mill', place: 'mill', door: 'y', at: 0 },
        { x: 19, y: 0, w: 3, d: 3, h: 70, kind: 'cave', place: 'cave', door: 'y', at: 1 },
        { x: 19, y: 7, w: 2, d: 2, h: 120, kind: 'guard', place: 'gate', door: 'y', at: 1 },
        { x: 7, y: 16, w: 2, d: 2, h: 50, kind: 'house', place: 'pip', door: 'y', at: 0 },
        { x: 7, y: 1, w: 2, d: 2, h: 50, kind: 'house' },
        { x: 1, y: 7, w: 2, d: 2, h: 50, kind: 'house' },
        { x: 19, y: 15, w: 2, d: 2, h: 50, kind: 'house' }
      ],
      places: {
        board: { spot: [9, 9], prop: [9, 8] },
        tavern: { spot: [7, 7], giver: [7, 6] },
        smith: { spot: [14, 7], giver: [15, 7] },
        hall: { spot: [15, 14], giver: [14, 14] },
        bakery: { spot: [8, 12], giver: [8, 13] },
        tower: { spot: [3, 13], giver: [3, 12] },
        farm: { spot: [14, 18], giver: [13, 18] },
        mill: { spot: [15, 3], giver: [16, 3] },
        cave: { spot: [20, 3], giver: [19, 4] },
        gate: { spot: [20, 9], giver: [19, 9] },
        well: { spot: [12, 10], giver: [13, 9], prop: [12, 9] },
        pip: { spot: [7, 18], giver: [8, 18] },
        graveyard: { spot: [6, 5], giver: [7, 4] },
        pond: { spot: [6, 18], giver: [5, 18] }
      },
      trees: [[0, 0], [9, 1], [8, 5], [16, 9], [17, 14], [0, 14], [4, 15], [9, 20], [17, 20], [21, 19], [21, 13], [0, 5],
        [13, 2], [21, 15], [9, 15], [3, 9], [16, 16], [6, 15], [0, 19], [12, 14], [17, 6], [2, 5], [20, 21], [14, 0]],
      headstones: [[2, 2], [4, 2], [2, 4], [4, 4], [3, 3], [5, 3]],
      lamps: [[8, 8], [13, 8], [8, 13], [13, 13], [17, 9], [17, 12]],
      ghost: [3, 2],            // Mortimer, who only shows at night
      wanderers: 4              // villagers who stroll about
    },

    // Mission map (js/missionmap-display.js).  Sizes are in the map art's own pixels unless they say px.
    // BOOTY OR BUST! (booty.html): the pirate game show.  Style test: one scripted cut of Hull Hopper.
    // Show times are seconds on the show clock.  World times are seconds on the course clock (replays rewind it).
    booty: {
      seed: 1207,                // picks the three contestants (looks and names)
      introSeconds: 5.6,         // title card
      eventSeconds: 6.3,         // "tonight's event" card
      logoStampAt: [3.4, 4.1, 4.7],   // when BOOTY, OR, BUST! slam onto the title card
      eventStampAt: 1.7,         // when the event name slams onto its card
      ruleAt: [2.9, 4.1],        // when the two rule lines pop in
      endSeconds: 6,             // closing card
      plates: 6,                 // hull plates between the decks
      deckWidth: 300,            // px, each deck
      deckY: 660,                // px, the top of the decks and plates
      plateWidth: 150, plateHeight: 30,
      plateBob: 9,               // px the plates drift up and down
      hopArc: 120,               // px height of a hop
      gravity: 2600,             // px per second squared when a goon falls
      chibiScale: 1.15,
      // Cutout puppets: an actor drawn from flat parts (js/booty-actors.js, made by tools/slice-actors.py).
      // A run that names an actor shows the puppet.  With no actor, or if the art does not load, the show
      // draws the code-drawn pirate.
      puppet: {
        levels: 4,                 // an actor's image is kept at full size and 3 smaller sizes, each half the one before
        sharp: 0.2,                // 0 to 1: when to switch to a smaller copy.  Higher is softer; lower is crisper but can shimmer
        edge: 0.07,                // a puppet turned edge-on still shows this share of its width: paper has a thickness
        shadow: [0.007, 0.011],    // each part's shadow falls this far right and down, as a share of the actor's height
        shadowAlpha: 0.3, shadowColor: '#170b2e',
        squash: 0.2, stretch: 1.05,   // the squash on a landing, and the stretch in the air
        flutter: 5.2,              // radians per second: how fast a falling puppet turns edge-on and back
        flutterAfter: 0.12,        // seconds into the fall before the flutter starts
        flutterSnap: 0.4,          // 1: turns evenly.  Less: snaps through edge-on, so the face shows longer
        floatHappy: 1.1,           // seconds a drifting puppet enjoys the ride before the doubt sets in
        spinEvery: 3,              // a winner spins like a card on every third victory jump
        // The faces every actor's head sheet needs, in any order.  The moves ask for them by name.
        headFaces: ['smug', 'excited', 'angry', 'side-eye', 'surprised', 'scream', 'dizzy', 'stunned', 'laugh', 'furious', 'cry', 'sick'],
        // The code-drawn pirate's six faces, by the names on the actor's head sheet.
        faces: { grin: 'smug', joy: 'laugh', worry: 'stunned', panic: 'surprised', scream: 'scream', blank: 'side-eye' },
        results: { fall: 'dizzy', win: 'laugh', drift: 'cry' }   // the face on the results card, by how the run ended
      },
      // Swaggers: how a contestant walks out before the first hop.  A run needs at least `seconds` between
      // from and t0 to fit one.  Angles are radians.
      swagger: {
        boss: {                    // the boss strut: chest out, elbows wide, a bounce on every step
          seconds: 5,              // the whole entrance: the walk, then the stop at the mark
          stopSeconds: 1.35,       // at the mark: the twirl, the flex, and down into the ready stance
          twirlSeconds: 0.4, readySeconds: 0.22,
          steps: 8,                // steps in the walk
          from: 520,               // px left of the mark where the walk starts
          rock: 0.15,              // how far the body rocks from foot to foot
          bounce: 0.045,           // how high each step bounces, as a share of the actor's height
          arm: [0.9, 0.5],         // upper arms: the middle of the swing, and the swing
          fore: [-0.8, 0.45],      // forearms, bent in at the elbow: the middle, and the swing
          kick: 0.42               // the lifted leg swings this far out
        }
      },
      // The three runs.  from/to: when the goon is on the course.  t0: first hop.  stopAt: last plate reached.
      // actor: the cutout puppet that plays this run (a name in js/booty-actors.js).
      runs: [
        { fate: 'fall',  from: 0,    to: 10, t0: 0.3,  hop: 0.55, pause: 0.35, stopAt: 4, wobble: 2.05, actor: 'leaky-pete' },
        { fate: 'win',   from: 11.5, to: 19, t0: 12,   hop: 0.42, pause: 0.12 },
        { fate: 'drift', from: 19.5, to: 27, t0: 20.2, hop: 0.55, pause: 0.3,  stopAt: 2, driftX: 95, driftY: 150 }
      ],
      live1: { until: 7.3, freezeAt: 5.45, freezeSeconds: 1.3 },   // world times; the freeze frame holds the show
      punchIn: [[2.1, 1.35], [2.6, 1.75], [3.6, 2.1]],             // world time, zoom: the snap zooms on run one
      freezeZoom: 2.5,
      fallZoom: 1.05,
      replays: [                 // world time from and to, speed, zoom, tilt in degrees, px the camera looks below, follow (0 = stay on the plate, 1 = stay on the goon), aside: px the camera looks left of the plate
        { from: 5.15, to: 6.45, speed: 0.5,  zoom: 1.5, tilt: 0,  below: 110, follow: 0, aside: 200 },
        { from: 5.5,  to: 6.4,  speed: 0.4,  zoom: 2.2, tilt: 11, below: 40,  follow: 0.6 },
        { from: 5.7,  to: 6.4,  speed: 0.25, zoom: 3.4, tilt: -6, below: 0,   follow: 1 }
      ],
      live2: { from: 12, to: 18, zoom: 1.5, stopX: 1480 },   // stopX: the camera stops here and lets the winner run on to the deck
      live3: { from: 20, to: 26 },
      winAt: 3.9,                // seconds into run two when HE MADE IT lands
      goneAt: 2.9,               // seconds into run three when the "gone" caption lands
      shake: { bust: 34, stamp: 16, seconds: 0.45 },   // px
      flashSeconds: 0.3,
      stampSeconds: 0.16,        // how long a telop takes to slam down
      speedLines: 46, speedLineFps: 14,
      coins: 26,
      wipe: { x: 1740, y: 880, r: 118 },   // the crew cam circle
      // The sky.  The arena floats over a gas giant's cloud sea at dusk.  depth: 0 = fixed to the screen,
      // 1 = the course, more than 1 = in front of the course.  Far pieces move and grow less than the course
      // when the camera moves and zooms.  That difference is the parallax.
      sky: {
        depth: 0.05,               // stars, moons, and the planet's ring
        spare: [240, 290],         // px of far sky painted past the screen edges (sides, top and bottom): room for a replay to tilt up to 13 degrees
        stars: 620, twinkles: 90,
        tile: 2560,                // px width of one repeating piece of a cloud bank
        fade: 2.3,                 // a bank darkens to its shadow colour this many puff sizes under its tops (2.3 or more: the puffs must fit above that line)
        crown: 1.9,                // the sunlit caps on the puffs fade out this many puff sizes under the tops (less than fade)
        // The cloud sea, far to near.  y: where the highest cloud tops sit.  puff: puff size in px.
        // drift: px per second.  A bank at depth 1 or more is drawn over the course: goons fall into the first one.
        bands: [
          { depth: 0.14, y: 752,  puff: 30,  drift: 4 },
          { depth: 0.28, y: 806,  puff: 46,  drift: 9 },
          { depth: 0.5,  y: 872,  puff: 70,  drift: 17 },
          { depth: 0.76, y: 946,  puff: 100, drift: 28 },
          { depth: 1,    y: 985,  puff: 120, drift: 38 },
          { depth: 1.22, y: 1160, puff: 150, drift: 52 }   // under the screen until the camera looks down
        ],
        clouds: [                  // loose clouds in the upper sky: start x, y, size, depth, drift
          [120, 250, 0.55, 0.1, 5],  [820, 170, 0.45, 0.1, 5],   [1560, 300, 0.6, 0.1, 5],  [2300, 210, 0.5, 0.1, 5],
          [460, 430, 0.9, 0.22, 11], [1500, 520, 1.05, 0.22, 11], [2460, 400, 0.8, 0.22, 11],
          [980, 610, 1.35, 0.4, 22], [2250, 640, 1.2, 0.4, 22]
        ],
        cloudWrap: 3000,           // px before a loose cloud comes around again
        ships: [                   // crowd ships in the distance: x, y, size, depth, facing (1 or -1)
          [430, 420, 0.5, 0.34, 1], [1570, 370, 0.42, 0.3, -1], [770, 330, 0.3, 0.26, 1]
        ],
        beamAlpha: 0.05,           // searchlights from the crowd ships
        buoys: [                   // marker poles standing in the cloud sea: x, which bank (0 = the farthest), height in px
          [340, 1, 64], [1500, 1, 54], [880, 2, 118], [1560, 2, 100], [520, 3, 190], [1440, 3, 170]
        ],
        wisps: [[300, 150, 1.5, 70], [1900, 980, 1.7, 95]],   // thin cloud in front of everything: start x, y, depth, drift
        wispAlpha: 0.16,
        poofSeconds: 1.1,          // the puff of cloud where a goon falls in
        splashRoom: 160,           // px under the middle of the screen where a follow shot holds the cloud tops
        wideZoom: 1.04,            // wide shots sit a touch closer than the full course
        follow: 0.2,               // share of the goon's travel the camera glides in a wide shot
        overscan: 280              // px the camera may look past each end of the course
      },
      // The rehearsal (booty.html?actor=leaky-pete): one actor goes through every move, for checking new art.
      // runs: the same three fates as the show.  shots: what to show, in order.  from and to are world times.
      rehearsal: {
        runs: [
          { fate: 'fall',  from: 0,  to: 14, t0: 5.4,  hop: 0.55, pause: 0.35, stopAt: 4, wobble: 2.05, swagger: 'boss' },
          { fate: 'win',   from: 20, to: 28, t0: 20.3, hop: 0.42, pause: 0.12 },
          { fate: 'drift', from: 30, to: 39, t0: 30.3, hop: 0.55, pause: 0.3,  stopAt: 2, driftX: 60, driftY: 105 }
        ],
        shots: [                   // move: the label.  zoom: the close camera.  speed: 1 is live.  stay: the camera holds still.
                                   // down: px the camera looks below the actor.  followY: 0 to 1, how closely the camera follows him up and down
          { move: 'strut',  run: 0, from: 0.3,   to: 5.4,   zoom: 1.9 },
          { move: 'hop',    run: 0, from: 5.4,   to: 8.65,  zoom: 1.9 },
          { move: 'teeter', run: 0, from: 8.65,  to: 10.7,  zoom: 2.3 },
          { move: 'fall',   run: 0, from: 10.7,  to: 11.9,  zoom: 1.25, stay: 1, down: 150 },
          { move: 'slow',   run: 0, from: 10.55, to: 11.45, zoom: 3,   speed: 0.3, followY: 1 },
          { move: 'win',    run: 1, from: 22.9,  to: 26.9,  zoom: 1.9 },
          { move: 'drift',  run: 2, from: 31.2,  to: 37.4,  zoom: 1.7, followY: 1 }
        ],
        faceSeconds: 0.75,         // the closing card holds each face this long
        inset: [1380, 36, 504, 400],   // the piece of the wide shot in the corner, at the size the show uses: x, y, width, height
        strip: [28, 196, 70, 74]   // the column of faces down the left edge: x, y of the first, head height, step
      },
      captionY: 1010,
      fpsGapMs: 400,             // booty.html?fps=1: a gap this long between frames means the tab was hidden, so the count starts over
      // Announcer mp3s (assets/audio/booty/).  Missing files are skipped, so the show also runs silent.
      audio: [
        { at: 0.1,  file: 'welcome' }, { at: 6.1, file: 'event' }, { at: 12.1, file: 'contestant' },
        { at: 15.6, file: 'ohno' }, { at: 18.7, file: 'bust' }, { at: 20.6, file: 'again' },
        { at: 32.1, file: 'madeit' }, { at: 37.1, file: 'gone' }, { at: 40.6, file: 'next' }
      ]
    },

    missionMap: {
      bandPx: 100,           // room above and below the ship for the place labels, in art pixels
      labelGap: 14,          // least space between two labels in a row
      labelCodePx: 15,       // label text sizes, in art pixels
      labelNamePx: 20,
      labelPad: 10,
      labelRise: 22,         // how far a label sits off the ship
      routeDrawMs: 1400,     // the route draws to the new step this fast
      flashSeconds: 10,      // ADVANCE with SHOW ON ADVANCE: the map holds the TV this long, then hands back
      sweepSeconds: 7,       // the scan bar crosses the ship once in this time
      pingSeconds: 2.4       // the YOU ARE HERE ring pulses this often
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
