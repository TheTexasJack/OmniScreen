# Architecture

How the code is laid out.  Stack: D-008 in [DECISIONS.md](DECISIONS.md).

## The idea

One static site, two browser windows on the GM laptop.  The laptop screen shows the GM control page.  The TV, plugged in over HDMI as a second screen, shows the display page full screen.  The control page owns the state and sends every change to the display.  The display only draws what it is told.  Nothing runs on a server.

## Files

| File | Job |
| --- | --- |
| `index.html` | Landing page with links to the two windows |
| `control.html`, `js/control.js`, `css/control.css` | GM control page.  Buttons for each screen and every tracker |
| `display.html`, `js/display.js`, `css/display.css` | The TV.  A fixed 1920 by 1080 stage, scaled to fit whatever screen it is on |
| `js/config.js` | `OMS.VERSION` and every number: stage size, timings, clock sizes, counter limits |
| `js/content.js` | Player-facing words for the session: screens, locks, locations, ship strip, R.O.C.K. lines |
| `js/roster.js` | Game data: party max values, the enemy pool (stat blocks from `docs/remnant/rosters/`), and the encounters.  Stat blocks are game data, so they live here and not in config |
| `js/combat.js` | Combat helpers both windows share: load an encounter, LOCK ON, which enemy fields are visible, snapshot values |
| `js/combat-display.js`, `js/combat-control.js` | The Combat HUD on the TV, and its card on the control page: a grid with one row per unit, and one action panel that works on the selected row (the selection is never published) |
| `js/takeover-display.js`, `js/takeover-control.js` | Takeovers on the TV (one builder per type in `OMS.takeovers`), and the Takeover card and HOLD button on the control page |
| `js/worlds.js` | The worlds for the Planetary Scan screen.  Generated from OMNISLATE by `tools/import-worlds.py`, so don't edit it by hand |
| `js/scan-display.js` | The Planetary Scan screen on the TV: OMNISLATE's wireframe globe (same geometry, so a world looks the same in both), the data panels, and the survey text, which shrinks until it fits |
| `js/adventure-content.js` | Words for the Adventure idler: classes, places, quests, events, quest giver lines |
| `js/adventure-display.js` | The Adventure idler on the TV: the isometric town (drawn on a canvas, no image files beyond R.O.C.K.), the simulation, the side panels, and the title screen |
| `js/missionmap-display.js`, `js/missionmap-control.js` | The Mission Map screen on the TV, and its card on the control page (stepper, step dropdown, SHOW ON TV, FLASH ON ADVANCE) |
| `campaigns/<name>/mission-map.js` | A campaign's mission map: art, places, and the planned steps.  REMNANT is `campaigns/remnant/` |
| `booty.html`, `js/booty.js`, `js/booty-content.js`, `css/booty.css` | BOOTY OR BUST!, the pirate game show.  A standalone test page for now (see below) |
| `js/booty-voice.js`, `assets/audio/booty/` | The hosts' lines as clips, and each clip's length and loudness for the mouths.  Both are made by `tools/booty-audio.py`, so don't edit them by hand |
| `js/booty-puppet.js` | BOOTY OR BUST! cutout puppets: loads an actor's packed image, turns what a contestant is doing into a pose, and draws the parts on their hinges |
| `js/booty-actors.js`, `assets/booty/actors/` | Each actor's puppet data and packed image.  Both are made by `tools/slice-actors.py`, so don't edit them by hand |
| `tools/actors/<actor>.json`, `tools/slice-actors.py` | An actor's file (which piece on the art sheets is which part, and where it hinges), and the tool that cuts the sheets into a puppet.  Needs Pillow.  Usage: `python3 tools/slice-actors.py <actor> <folder with the sheets>` |
| `tools/holo-art.py` | Turns black-on-white line art into the line and hull masks the Mission Map uses.  Needs Pillow.  Usage: `python3 tools/holo-art.py <art.png> campaigns/<name>/<prefix>` |
| `js/stage-fx.js` | TV effects: the screen fade, the HOLD screen, and the R.O.C.K. wipe |
| `js/barks.js` | Auto chatter lines, by voice and trigger.  Words only |
| `js/chatter-auto.js` | Control page only.  Turns Foundry snapshot changes into chatter lines (ASK queue, AUTO, OFF).  See [FOUNDRY.md](FOUNDRY.md) |
| `js/foundry-feed.js` | Control page only.  Merges a snapshot from the Foundry bridge into the Combat HUD state.  See [FOUNDRY.md](FOUNDRY.md) |
| `module.json`, `foundry/bridge.js` | The repo is also a Foundry module (id `omniscreen`).  The bridge runs in the GM's Foundry tab and posts the combat tracker on the same BroadcastChannel |
| `js/sync.js` | Sends state from control to display.  BroadcastChannel for live changes, localStorage so a reloaded window gets the latest |
| `assets/icons/` | Art the screens use.  REM and RHANT heads are copies of `reference/remnant/icons/` |
| `tools/stamp.js` | Writes `OMS.VERSION` into every page's version tag and `?v=` cache-busters |
| `tools/import-worlds.py` | Reads OMNISLATE's worlds with OMNISLATE's own parser and writes `js/worlds.js`.  Usage: `python3 tools/import-worlds.py ../omnislate`.  It never writes to OMNISLATE |
| `tools/smoke-test.js` | Checks config and content load and agree, pages are stamped, links exist, and no em dashes in content |

## State

The whole table state is one small object (`OMS.sync.defaultState()` in `js/sync.js`): which screen is up, the location, how many EP-7 locks are done, the round, counters (mines, work orders), clocks, the chatter log, and whether the blinkspace pulse is on.  Every button on the control page changes that object and publishes all of it.  RESET SESSION puts it back to the defaults.

## Combat reveal levels

Grounded in the Lancer core book (checked 1 December 2026): class and template are always public (GM chapter, NPCs and Information).  Spotter rank 2 (Panopticon) gives armor, speed, evasion, E-defense, mech skills, and current HP on Lock On.  Only a pilot with that talent reveals anything, so LOCK ON and PANOPTICON are separate buttons, and the PANOPTICON ON LOCK ON checkbox makes LOCK ON do both.  A Scan for stats gives everything plus weapons and systems.  Scan results are a snapshot, so the HUD stamps them AS OF R#.  Live sources (Tracking Bug, Lotus Projector) map to the LIVE toggle.  `content.enemyFields` lists which level shows each field.

## TV preview

The control page shows `display.html?preview=1` in a small frame.  Preview mode draws the same state, plays no sound, ignores full screen, and never says hello, so the TV link light only turns green for the real TV window.

## Version handshake

The TV's hello carries its `OMS.VERSION`, and the control page pings for it when it opens.  If the versions differ, the control page shows VERSION MISMATCH and asks the TV to reload.  The TV reloads at `display.html?v=<version>`, a fresh address the browser hasn't cached, and tries only once per version so it can't loop.

The control page can be the stale one too, and then the TV matches it and nothing looks wrong.  So the control page fetches `control.html` from the site every `update.checkMinutes` without the cache.  If the site is newer, it shows UPDATE READY.  Pressing it reloads the control page, and the handshake then reloads the TV.  The session state survives because it lives in localStorage.

## HOLD, transitions, and takeovers

- **HOLD** is a state flag.  While it is on, the TV shows black with a small R.O.C.K. in the corner (random blinks, and a small gag now and then on a long hold) and draws nothing new.  The control page keeps working, and its preview shows the staged result marked STAGED.  RELEASE plays the wipe and the staged state lands all at once.
- **Transitions** live in `display.js` (`transitionFor`).  An ordinary screen change fades to black with a tiny R.O.C.K. and back.  Going into a takeover, and RELEASE, play the R.O.C.K. wipe: LOADING..., he flies in from a random corner, pauses, dashes through the letters (they scatter one of three ways, and sometimes he bonks the last one), and leaves.  A takeover with HARD CUT skips the wipe.  Leaving a REMNANT intrusion snaps back clean.  States that arrive during a transition wait, and only the newest is drawn.
- **Takeovers** are `state.takeover` plus `screen: 'takeover'`.  `returnTo` remembers the screen it interrupted, and RETURN goes back there.  Auto-return sets `until`, and the control page checks it four times a second, so it survives a reload.  Under HOLD, the auto-return clock starts on RELEASE.
- Intrusion and Reveal stamp are overlays: they draw in `#tkOver` on top of the screen they interrupted.  The other types are full screen.
- **To add a type** (the Scene idea, for example): add it to `content.takeoverTypes` with the fields its form needs, add presets if you like, and register a builder in `OMS.takeovers` in `js/takeover-display.js`.  A builder takes the takeover and returns a DOM node.  The pipeline (FIRE, wipe or cut, auto-return, RETURN, HOLD) needs no change.

## Foundry bridge

Foundry serves this whole folder as the module `omniscreen`, so the pages open at `http://localhost:30000/modules/omniscreen/` and share an address with the GM's Foundry tab.  The bridge in that tab posts a snapshot of the combat tracker (hidden combatants and hidden tokens left out) on the `omniscreen` channel.  The control page merges it into `state.combat` for every card linked to a Foundry combatant (`u.fkey`), then publishes as usual.  The TV never hears Foundry directly.  `state.foundry.on` is the FOUNDRY FEED switch.  Install, test, and linking rules: [FOUNDRY.md](FOUNDRY.md).  A card can also carry the GM's own max values (`u.base`, the MAX row): they win over Foundry's and the roster's max and are never written to Foundry.  Party cards can also carry the GM's own callsign (`u.label` with `u.nameSet`) and mech name (`u.mech`), local only and kept through Connect.

Other card fields added in v0.24 to v0.34, all local unless noted, and kept on party cards through Connect:

| Field | What | Notes |
| --- | --- | --- |
| `u.ai` | AI mode (AUTO, HAS AI, NO AI) and name | Signs the AI's chatter lines.  RESET AI clears it |
| `u.elev` | Elevation, EL 1 to 13 | `combat.elevDefault` in config.  Not read from or written to Foundry tokens |
| `u.deploy` | Marks a player deployable (ADD TO PARTY > DEPLOYABLE) | HP, TEMP, EL, and conditions only.  Slim strip on the TV.  Not counted in LANCERS ACTED |
| `u.overshield` | TEMP HP | Synced both ways with Lancer's `system.overshield`.  The HP stepper does not drain it |
| `u.proto` | The P light: green, yellow, red, or off | `protoDefault` in config.  Nathan's meaning: green available, yellow active, red used |
| `u.armor` | GM's armor number | Enemies start from the stat block, Lancers from 0.  RESET MAX clears it |
| `u.live` | LIVE: the TV follows the control page instead of a snapshot | On by default for every enemy (`combat.liveDefault`, v0.34.0).  With LIVE on, HP, heat, and structure show from CONTACT |

## Planetary scan

`state.scan` holds the world's slug and a counter.  PLANETARY SCAN on the control page sets both and switches to the `scan` screen, so pressing it again replays the reveal even for the same world.  Every world is read at full depth: the GM decides when the table sees it.  To refresh the worlds after editing OMNISLATE, run the import script, then bump the version as usual.

## Galaxy map (store TV)

`galaxy.html` is a standalone page for The Stoned Gnome's big TV, separate from the table tool.  `js/galaxy.js` draws the star field once into two canvases (a far parallax layer and the spiral arms with a soft glow), builds the map in one SVG, and moves a camera by changing the SVG viewBox.  The star canvases sit in `#sky` and follow the camera by CSS transform only (no redraws).  At start, `bakeMap()` copies the still parts of the SVG (region fills, names, worlds, lanes, the Cascade Line) into a third canvas, `.sky-map`, with their computed styles inlined, and removes them from the SVG.  That canvas follows the camera the same way.  Firefox repaints the whole SVG on every viewBox change, so keep the live SVG small: anything that never moves on its own belongs in the baked layer.  Elements whose class matches `LIVE` (borders, the Dead Reach, gates) stay in the SVG because they animate.  Drawing is capped at `maxFps`.  The title spin turns a half-size copy of the arms canvas with a CSS transform, and its last frame matches the map exactly, so the swap can't be seen.  Avoid CSS `filter` and `backdrop-filter` on anything over the moving map: they force a full redraw every frame.  `?fps=1` shows a frame counter.  Lane traffic and the camera run in one animation loop.  Map spots and colors: `js/galaxy-data.js`.  The words GMs update: `js/galaxy-tables.js`.  Numbers: `OMS.CONFIG.galaxy`.  `?hold=N` freezes a step.  `node tools/render-galaxy.js out.mp4` records one seamless loop to video (needs Playwright and ffmpeg).

Extra worlds that only OMNISCREEN knows about (Verlassen so far) live in `worlds/worlds.md`, in OMNISLATE's format.  `tools/import-worlds.py` reads it after OMNISLATE's lists.

## Mission map

A map-table hologram of the whole mission, for the question "where are we?"  It is a location and progress map, which is different from the tactical map that Foundry owns (D-010).

`state.mmap` holds the map id, the current step, the FLASH ON ADVANCE switch, and the flash timer (`until`, `returnTo`).  ADVANCE, BACK, and the step dropdown set `step`.  With FLASH on, a step change switches the TV to `map` and sets `until`.  The control page checks four times a second and goes back to `returnTo` when it runs out, so a reload doesn't lose it.  SHOW ON TV clears `until`, so the map stays up.  Steps before the current one count as done, so a jump forward marks the skipped steps done too.

**A map pack** is one script, `campaigns/<name>/mission-map.js`, that pushes an object onto `OMS.MISSION_MAPS`:

- `art`: two masks made by `tools/holo-art.py` (`lines` and `hull`), and their size `w` and `h` in pixels.  The TV colors them, so one file works with any skin.
- `hulls`: name tags with a bracket over part of the art (`label`, `x1`, `x2`, `y`).
- `zones`: the named places.  `id`, `code`, `name`, a box on the art (`x`, `y`, `w`, `h`), and `side` (`top` or `bottom`) for its label.  `lx` moves the label sideways.  Labels in a row push apart on their own.
- `steps`: the planned route, in order.  `label`, `place`, the `zone` it happens in, and `at`, the point the route line passes through.  `secret: true` shows ??? on the TV until the party reaches it, and keeps its zone from blinking NEXT.
- `startStep`: where a reset session starts.

All positions are pixels on the art, measured from its top-left corner.  Place names are always shown, because the players need to know where things are to get there.  Name the place, never what waits in it.  Sizes and timings are in `missionMap` in `js/config.js`, and the words are in `missionMap` in `js/content.js`.

## Chatter and sound

- The chatter log lives in the state, capped at `chatter.maxLines`.  The control page adds lines.  The quiet ship-log trickle runs on the control page, so it stops when that page is closed.  Trickle lines carry `amb: true`.  On the Combat HUD those and SYS lines are hidden until the GM presses SYS + SHIP LOG ON HUD.
- Auto chatter lines carry `as`, the name tag shown instead of the speaker's (P2, HK // MITOSIS, SON GOKU).  `state.chatter.mode` holds ASK, AUTO, or OFF, and `state.ai` holds the GM's AI settings per Foundry unit key.
- Sound plays from the TV window.  Browsers block sound until someone clicks or presses a key in that window.  Pressing F for full screen does it.  The TV tells the control page whether sound is unlocked, and the control page shows it under the chatter buttons.

## Rules of thumb

- Words go in `js/content.js`.  Numbers go in `js/config.js`.  Code reads both.
- Fonts are local system fonts (Roboto Mono, falling back to DejaVu Sans Mono on Linux Mint), so the screen looks right with no internet.
- The display never changes state.  If the TV window is closed or reloaded, it picks up where the control page left it.

## Running it locally

If the shop's internet is down, run it from a copy of the repo on the laptop:

```
cd OmniScreen
python3 -m http.server 8000
```

Then open `http://localhost:8000/control.html`.  Both windows must come from the same address, or they can't hear each other.

## Adventure idler

An idle screen for when the table is waiting.  R.O.C.K. rolls a class (Wizard, Barbarian, or Thief), walks the town of Mossbottom, takes every quest on the board, and finishes only the ones a rock can do.  ADVENTURE on the control page sets `state.adventure` to a new id, a random seed, and the start time, then switches to the `adventure` screen.  Pressing it again rolls a new hero.

The run is a fixed-step simulation (`simHz` in config) driven only by that seed, so the TV and the control-page preview show the same hero at the same moment.  A window that opens late, or comes back to the screen after a while, fast-forwards in chunks (`maxCatchUpSteps`).  The simulation only runs while the screen is showing.  Everything that could grow is capped (quest log, bubbles, particles), so it can run all night.

Tuning lives in `adventure` in `js/config.js`: pace, XP and gold, the day length, and `winShare`, the share of quests a rock can surely do.  The town map is `adventureTown` in the same file.  Events can name a `vis` (a critter or effect drawn on or beside him), the shop list in `js/adventure-content.js` is bought in order, and titles are milestones on the run's counters.

The screen is laid out like an RPG: the character sheet on the left (`leftWidth`), the town in the middle with the story caption under it, and inventory, companions, and journal on the right (`rightWidth`).  The panels are DOM, rebuilt only when a counter changes.  Item and critter icons are painted once into small canvases (`ICON` and `PET_ICON` in `js/adventure-display.js`).  Each run opens on a title screen and a short character creation drawn on a canvas over everything (`intro` in config, words in `game` in `js/adventure-content.js`).  The town waits until it ends.  During play the player R.O.C.K. sits over the bottom right corner of the journal, VTuber style (`cam` in config), reacting to the run.

The smoke test checks that every place is reachable and runs 40 minutes of the simulation headless.

## BOOTY OR BUST! (style test)

`booty.html` is a standalone page: an original pirate obstacle course game show in the loud style of a TV variety show.  It is a style test, with no button on the control page yet.  It plays one scripted cut on a loop, about 90 seconds: a title card, the host booth, the event card for Hull Hopper, three contestants (one falls, one wins, one drifts off), a freeze frame, three slow replays, and a results card.

Everything is drawn on one canvas by `js/booty.js`.  The cutout actors are the only image files (see the next section).  The course and the sky are a pure function of world time (`goonAt`, `plateTilt`), so a replay is the same world drawn again at another time, speed, and camera.  Contestants without art are built from random code-drawn parts and names from a seed (`seed` in config).  The big outlined captions ("telops") come from `telop()` and `stamp()`.  The font is Dela Gothic One (`assets/fonts/`, SIL Open Font License, license file beside it).

The sky (v0.19.1): the arena floats over a gas giant's cloud sea at dusk.  Every piece of sky has a depth.  0 is fixed to the screen, 1 is the course, and more than 1 sits in front of the course.  `layer()` draws one depth: far pieces move and grow less than the course when the camera moves and zooms, and that difference is the parallax.  From far to near: the far sky (stars, the planet's ring, two moons), loose clouds, crowd airships with searchlights, six cloud banks with marker buoys, and thin wisps in front of everything.  A falling goon drops into the first cloud bank at depth 1 or more with a puff (`splash`, `poof`).  The sky runs on world time like the course, so a replay shows the same clouds in the same place.  Wide shots glide a little with the goon (`wide()`), which is why the decks run on past the screen edges.

Speed: the sky's fixed pieces are painted once into images of their own (`paint()`) and then only copied to the screen.  The freeze frame is painted once and kept.  The far sky has a ready-turned copy for each replay tilt, because turning a big image on every frame is slow on a machine with no graphics card.  `booty.html?fps=1` shows frames per second in the corner, plus the slowest second so far and the scene it happened in.

Numbers: `booty` in `js/config.js` (the sky is `booty.sky`).  Words, names, and the hosts' subtitles: `js/booty-content.js`.  Press F for fullscreen and sound, R to restart.  `?t=18.5` shows one still frame.

**The clock (v0.21.0).**  The cut is built around the hosts' lines.  The scene lengths are in config, and the code adds them up into the show clock (`T` in `js/booty.js`) and a short list of named moments: intro, booth, event, live1, tip, fall, win, live3, drift, and end.  Each line in `booty.script` hangs on a moment (`on`) plus a few seconds (`at`), so a line stays glued to what it is about when a scene gets longer or shorter.  Run one's punch-ins, the OH NO stamps, the freeze frame, and the replays are placed the same way, from the first hop and the fall.  The page shows the result in `window.OMS_BOOTY_CLOCK` and `window.OMS_BOOTY_SCRIPT`.

**The hosts (v0.21.0).**  Three hosts speak 18 lines.  Each line is one mp3 in `assets/audio/booty/`.  `tools/booty-audio.py <folder of takes>` cuts the three takes at fixed points, matches the loudness, and writes the clips.  It also measures every clip into `js/booty-voice.js`: its length, and how loud the voice is 20 times a second on a scale of 0 to 3.  Run with no folder, it only measures the clips already in the repo.  The takes themselves stay in the project files.  A missing clip is skipped, so the show also runs silent.  Clips are pre-rendered mp3 files.  Never put an API key in this repo.

`speaker(t)` says who is talking and how loud.  From that the show draws three things.  The subtitles: `caption()` shows the current phrase of the line (`cues` in the script, words in `lines` in `js/booty-content.js`) in the host's color under a name tag, on up to two lines.  The booth cam: the circle in the bottom right corner shows whoever is talking, or whoever spoke last.  The host booth card: all three behind a code-drawn desk.  A talking host flips between two faces by the loudness (`mouthOpen`), gestures with the free hand (`hand`), and the other hosts pull the faces the line asks for (`react`).

Rule for this public repo: the show, its look, and every game name are original.  Never use another show's name, logo, or game names.

## BOOTY OR BUST! cutout puppets (v0.20.0, full cast v0.21.0)

A contestant with art is a paper cutout puppet: flat parts on hinges, moved by the code.  All eight contestants and the three hosts are puppets.  The art brief is [BOOTY-ACTORS.md](BOOTY-ACTORS.md).

**From art to puppet.**  An actor arrives as two sheets from the artist: twelve heads (one per face) and the body in loose pieces.  The sheets stay out of the repo.  `tools/actors/<actor>.json` says which piece is which part, where each part hinges on its parent, and where its own children hinge, all as pixel points read off the sheet.  `tools/slice-actors.py` finds every piece by the empty space around it, lines the twelve heads up with each other, packs everything into one WebP image, and writes the actor's entry in `js/booty-actors.js`.  `--pieces` and `--preview` save pictures for checking the result.  A part can also carry `hang` (the joint or point that sits straight under its hinge at rest: the tool turns the piece to match, by any angle), `flip` (mirror the piece), and `size` (draw this one piece bigger or smaller).  The parts sheet's `scale` sets the body against the head: the cast is set so every head is about 40 percent of the standing height.

**Drawing.**  `OMS.PUPPET.draw()` draws the parts back to front, in the actor's `order`.  The hips are the root.  Each part turns about its hinge and carries its children with it.  A pose is a small record: an angle for every hinge, the face, the look of each hand (fist or open), and six whole-body moves: `rot` (a tumble about the middle), `turn` (the paper turning, from 1 to edge-on to the mirror side at -1), `tilt` (rocking about the feet), `sx` and `sy` (squash from the feet), `lift`, and `plant` (sink until the lower foot is on the floor, for a squat).  Angle signs: for arms, legs, hands, and boots a plus angle swings away from the body.  For the head, torso, and hips a plus angle leans toward screen right.  Knees: an actor with shins (`shinL`, `shinR`) bends at the knee.  A shin the pose leaves alone swings part of the way back toward straight down (`booty.puppet.knee`), and a boot keeps the angle the pose gave it whatever the shin does.  Every part casts a small offset shadow, which is what makes it read as paper.  The image is loaded once and kept at four sizes, each half the last, and each part is drawn from the size nearest to what the camera needs, so a small actor in a wide shot stays crisp.

**Acting.**  `OMS.PUPPET.act(o, t)` turns the record the show already keeps for every contestant (`goonAt()` in `js/booty.js`: position, lean, in the air or landed, face, arms) into a pose.  `goonAt()` also names the move (`act`: wait, hop, stand, teeter, fall, cheer, float, enter) and how far along it is (`p`).  A host uses one more move, `host`: the microphone up in the right hand, the mouth and a nod driven by the voice, and a gesture for the free hand.  The show's six face names map to the actor's twelve heads in `booty.puppet.faces`, and the results card picks its face from `booty.puppet.results`.  The code-drawn contestants ignore the extra fields.

**Putting an actor in the show.**  Add `actor: '<name>'` to a run in `booty.runs`.  That contestant takes the actor's name and art.  If the image fails to load, the code-drawn contestant plays the run instead, so the show never stops for missing art.

**Entrances.**  Every contestant has a swagger: `booty.casting` maps an actor to one of the eight in `booty.swagger`.  The contestant makes that entrance before the run, if the run's lead-in (`t0 - from`) is long enough for it.  The work is split in two.  `goonAt()` in `js/booty.js` moves the actor in from the side (`from`, `moveSeconds`, `steps`).  `ENTER.<name>()` in `js/booty-puppet.js` poses the body from `o.e`, the seconds since the entrance began.  A new entrance is one entry in `booty.swagger`, one `ENTER` function, a label in `swaggers` in `js/booty-content.js`, and a line in `casting`.

**The cast card.**  `booty.html?cast=1` lines up every actor and runs them all through the same seven moves, with the hosts below trying their gestures.  It is the quick check after new art: sizes, feet on the floor, and nothing drawn in the wrong order.

**The rehearsal reel.**  `booty.html?actor=<name>` runs one actor through every move on the real course with a close camera: the actor's own entrance, hops, the teeter, the fall (live, then slow), a win, and floating off.  Shot times count from the run's first hop, so they hold for any length of entrance.  It ends with a card that steps through every face.  A corner inset shows the same moment at the size of a wide shot in the show, and a strip down the left edge marks the face in use.  Shots and timings are in `booty.rehearsal`.  It plays no sound.

Numbers: `booty.puppet`, `booty.swagger`, `booty.casting`, `booty.booth`, `booty.castCard`, and `booty.rehearsal` in `js/config.js`.  The smoke test checks every actor: the image exists, every part is drawn once and hangs from a real parent, and there is a head for each of the twelve faces (a host has its own twelve).  It also checks the script: every line has a clip, a measurement, a host, one subtitle per cue, and faces that are on that host's head sheet.

