# Changelog

Newest at the top.

## v0.36.2 (2026-12-09)

- Changed: the "Created By:" credit at the bottom of the GM control page shows only the words and the PYRIC SEED wordmark again.  The company logo came out, following the brand rule that the logo and the wordmark never sit together.

## v0.36.1 (2026-12-09)

- Changed: the Pyric Seed company logo (the red flaming book with P, S, S, @) now sits next to the PYRIC SEED wordmark in the "Created By:" credit at the bottom of the GM control page.  It never shows on the TV.

## v0.36.0 (2026-12-09)

- New: DUPLICATE in the enemy row of the action panel.  It makes a fresh copy of the selected enemy right after it, with the next free number on the name (REEF STALKER, REEF STALKER 2, REEF STALKER 3).  The copy keeps the stat block, max values, armor, tier, AI, and field overrides, and starts at full HP with no heat, no conditions, unscanned, and not linked to Foundry.

## v0.35.0 (2026-12-08)

- New: REPAIR cap for player Lancers (never enemies or deployables).  Starts at 4 (`repairDefault` in js/config.js).  The action panel has a REPAIR stepper next to STR and a REPAIR box in the MAX row, and the grid has a REPAIR column.  The TV Lancer card shows REPAIR pips to the right of STRUCT.
- Foundry: the bridge now sends a mech's repairs, so a linked Lancer follows Foundry's repair cap, and the stepper writes back when WRITE TO FOUNDRY is on.  Reload Foundry (F5) once to pick up the new bridge.  Without Foundry the hand-entered numbers work as they are.

## v0.34.2 (2026-12-08)

- Changed: the credit text now reads "Created By:" next to the Pyric Seed wordmark, since the wordmark already spells the name.

## v0.34.1 (2026-12-08)

- New: a small "Created by Pyric Seed Software" credit with the Pyric Seed wordmark at the very bottom of the GM control page.  It never shows on the TV.

## v0.34.0 (2026-12-05)

- LIVE is now on by default for every enemy (Nathan's table prefers it).  New, loaded, and Foundry enemies start LIVE, and enemies already on a saved board are switched to LIVE once.  HP, heat, and structure on the TV follow the control page right away.  LIVE: OFF still freezes one enemy's numbers.
- With LIVE on, HP, heat, and structure show on the TV from CONTACT up.  The other stats still wait for LOCKED or SCANNED.
- The setting is `liveDefault` in js/config.js.

## v0.33.0 (2026-12-05)

- Fix: changing or resetting an enemy's MAX now also fixes its frozen TV snapshot (LIVE off), so the TV no longer shows numbers from the old max, like 14/9.
- Reminder: with LIVE off, an enemy's HP, heat, and structure on the TV are a snapshot stamped AS OF R#.  HP changes on the control page reach the TV after LIVE: ON or RE-STAMP.

## v0.32.0 (2026-12-05)

- Deployables on the TV are now one slim line each, in a strip under the Lancer cards: P light, name, HP, TEMP (when above 0), conditions, armor (when set), and EL.  Before, each one took a full card row and pushed the enemies down.  Three turrets now move the enemy row down by about a line of text.

## v0.31.0 (2026-12-05)

- ARMOR on the control page.  Pick a unit and use the new ARMOR stepper in the action panel.  The grid has an ARMOR column.  A star marks armor you set yourself.
- Enemies start from their stat block's armor, and the ARMOR on their TV card follows your number.  Lancers start at 0 and show "ARMOR: n" next to EL on their TV card once you set it.
- RESET MAX also puts armor back to the stat block.  Armor stays in OMNISCREEN and is not sent to Foundry (Lancer works it out from the frame and gear).  Party cards keep it through CONNECT TO FOUNDRY.

## v0.30.0 (2026-12-05)

- The P light, for tracking protocols: a "P" in the bottom left corner of every Lancer, deployable, and enemy card on the TV combat HUD, in green, yellow, or red.  Every unit starts green.
- Control page: pick a unit and use the P buttons (G, Y, R, OFF) in the action panel.  OFF hides the P for a unit with no protocols.  The grid has a P column in the same color.
- What each color means is the GM's call.  It stays in OMNISCREEN and is not sent to Foundry.  Party cards keep it through CONNECT TO FOUNDRY.

## v0.29.0 (2026-12-05)

- TEMP HP (Lancer's overshield) on every unit.  On the TV it sits in white right under HP: its own row on Lancer and deployable cards, and a line under the HP number on enemy cards (shown when HP is revealed, and from the snapshot when LIVE is off).
- Control page: a TEMP stepper right next to HP in the action panel, and a TEMP column in the grid.
- Foundry: TEMP HP follows the sheet's overshield.  On a linked unit with WRITE TO FOUNDRY on, the stepper changes the overshield in Foundry, and Foundry's overshield shows here.  This needs the updated bridge (F5 in Foundry after the pull).
- The HP stepper doesn't take damage out of TEMP first.  Step TEMP down yourself.

## v0.28.0 (2026-12-05)

- Player deployables: turrets, drones, and the like.  ADD LANCER is now ADD TO PARTY, and its list has DEPLOYABLE (TURRET, DRONE).  A deployable starts as TURRET 1 with 5 HP.  Rename it and set its max HP in the action panel.
- On the TV a deployable is a short party card: name, DEPLOYABLE, an HP bar, conditions, and EL.  No heat, structure, stress, or turn badge, and it doesn't count in LANCERS ACTED.
- The action panel shows only HP, EL, and the name for a deployable.  REMOVE takes it off the board.  Deployables stay on the board through CONNECT TO FOUNDRY.
- Fix: the MECH box and RESET NAMES (v0.23.0) showed on enemies too.  They are Lancer only now.

## v0.27.0 (2026-12-05)

- ADD LANCER, under ADD ENEMY in SET UP BY HAND.  The list shows the roster Lancers missing from the board (for example after CONNECT TO FOUNDRY on a scene where one isn't placed), plus NEW LANCER (BLANK).  A blank Lancer starts at 10 HP, heat cap 6, 4 structure, 4 stress, and you name it and set its max with the boxes in the action panel.
- REMOVE now works on Lancers too.  It moved to the top row of the action panel, next to MITOSIS.
- There was never an add-Lancer button before this: the Lancers always came from the roster or from Foundry.

## v0.26.0 (2026-12-05)

- Elevation on every Lancer and enemy.  Each card on the TV combat HUD shows "EL: 1" in its bottom right corner.  It starts at 1 and goes up to 13.  Anything above 1 shows brighter.
- On the control page, pick a unit and use the new EL stepper next to STRESS.  The grid has an EL column too.
- Elevation stays in OMNISCREEN and is not sent to Foundry.  Party cards keep it through CONNECT TO FOUNDRY.  Destroyed enemies don't show it.

## v0.25.0 (2026-12-05)

- NPC chatter works without Foundry.  New row on the NPC chatter card: PICK A LINE.  Choose who speaks (any card on the board, TACNET, or REMNANT), what just happened (got hit, big hit, killed target, fight starts, and so on), and who it's about, then press GET LINE.  The line waits in the list with SEND, SWAP, and X, same as the Foundry lines.
- The speaker's voice follows the card: pirates sound like pirates, Kraven like Kraven, a Lancer with an AI speaks as that AI (the name from the AI row), and a Lancer without one speaks as TACNET.  The VOICE box can force another voice, like HITCHHIKER for a horror.
- Lines use the names on the board, so renamed callsigns and enemy names show up in the text.
- Lines you pick wait until you send or drop them.  Foundry lines in ASK mode still go stale after a minute.  Switching AUTO CHATTER to AUTO or OFF keeps the lines you picked.

## v0.24.0 (2026-12-05)

- Control page: the AI row can be set on any card now, linked to Foundry or not.  Before, the AI dropdown and name box were locked until a card followed Foundry, so the dropdown sat on AUTO.  Type the AI's name and press Enter, or pick HAS AI or NO AI.  The line under it says who the unit speaks as.  RESET AI goes back to AUTO (the roster's AI name, or what Foundry finds on the sheet).
- A name you type counts as HAS AI, so it speaks without changing the dropdown.  The setting now lives on the card, and party cards keep it through CONNECT TO FOUNDRY.  Older saved settings are still read.
- Auto chatter itself still runs only from Foundry, so the name is used once the card follows Foundry.

## v0.23.0 (2026-12-05)

- Control page: the GM can rename a Lancer's pilot callsign and mech.  Pick a party unit: the callsign box and a new MECH box sit at the top of the action panel.  Type and press Enter.  The TV card and the grid show the new names (mech name first in the frame line, like BIG IRON // KIDD).  RESET NAMES goes back to the roster callsign and the Foundry or roster mech name.
- Names stay on the control page.  They are never written to Foundry and never change which Foundry unit a card follows.  Party cards keep their names through CONNECT TO FOUNDRY.

## v0.22.0 (2026-12-05)

- Control page: the GM can now change a unit's max HP, heat cap, structure, and stress.  Pick a unit, then type a new number in the MAX row under the steppers and press Enter.  The grid marks your own max with a star.  RESET MAX (or clearing the box) goes back to the roster or Foundry number.
- A number that sat at the old max moves up or down with it (Alpha at 7/7 becomes 9/9), and a number above a lowered max comes down to it.
- Your max stays on the control page and is not written to Foundry: the Lancer system works out max HP and the rest from the frame and talents, so a max written there would not stick.  It wins over Foundry's max until you reset it, and party cards keep it through CONNECT TO FOUNDRY.

## v0.21.0 (2026-12-05)

- BOOTY OR BUST!: the full cast is in.  All eight contestants are now cutout puppets with art by Mara: Leaky Pete, Scurvy Dave, Soggy Bill, Half-Tank Hattie, Mad Mags, One-Boot Greg, Tin-Ear Tina, and Gutrot Gus.  Dave and Bill play runs two and three.  The title card lines up all eight.
- The three hosts are puppets too, each with a microphone, a pointing hand, and twelve faces of their own: Hoshino the master of ceremonies, D33ZNu75 on color commentary, and Miss Maybelle on translation.
- The hosts now speak.  Their 18 recorded lines play in script order with the show re-timed around them, so the loop runs about 90 seconds (it was 46).  Subtitles sit at the bottom in each host's color under a name tag.  Hoshino speaks Japanese, and his subtitles say what he really says.  The old announcer captions are gone.
- New card: the host booth.  The three hosts sit behind their desk after the title, with name plates, and whoever is talking gets the starburst.  A talking host's mouth follows the loudness of the voice, the free hand gestures, and the other two react.
- The corner circle is now the booth cam: it shows whoever is talking, ringed in that host's color.
- Entrances: every contestant comes on a different way before the first hop.  The boss strut (Pete), sprint and leap (Dave), the watch check (Bill), the slow march (Hattie), the floor spin (Mags), the pop star spin (Greg), the charge (Tina), and the warm-up (Gus).  Pete, Dave, and Bill show theirs in the show.  All eight show in the rehearsal reels.
- The rehearsal reel works for every actor: `booty.html?actor=scurvy-dave` and so on.  It opens with the actor's own entrance.
- New: the cast card, `booty.html?cast=1`.  Every actor side by side going through the same seven moves, for checking sizes and art at a glance.
- Puppets gained knees.  The new actors have two-piece legs, so a lifted leg bends, a squat squats, and the feet stay on the floor.
- `tools/slice-actors.py` learned to straighten a limb drawn at any angle (`hang`), mirror a piece (`flip`), and resize one piece (`size`).  An actor's head now sets the size of the body, so the whole cast matches Pete's proportions.
- New tool: `tools/booty-audio.py` cuts the hosts' takes into clips, matches their loudness, and measures each clip for the mouths (`js/booty-voice.js`).
- Docs: the actor brief is at v0.4, with what the full set taught us and a short list of pieces Mara could touch up.

## v0.20.0 (2026-12-05)

- BOOTY OR BUST!: the first cutout puppet.  Leaky Pete, drawn by Mara, now plays run one as a flat paper puppet: fifteen loose pieces of art on hinges, and a head with twelve swappable faces.  He throws his arms up on every hop, squashes on the landing, windmills on the tipping plate, and flutters like a sheet of paper on the way down.  Each piece casts a small paper shadow.  A puppet can also win and float off, and the rehearsal reel shows both.
- The other two contestants are still drawn in code.  If an actor's image is missing, the code-drawn contestant plays the run, so the show never stops for missing art.
- New: the rehearsal reel, `booty.html?actor=leaky-pete`.  One actor goes through every move up close on the real course, with a corner inset at show size and a strip that marks the face in use.  It ends on a card with all twelve faces.  About 34 seconds.
- First entrance: the boss strut.  Chest out, arms swinging, a side-eye at the camera, then a paper twirl and a flex at the mark.  It shows in the rehearsal reel.  The show cut has no room for it yet, and it joins the cut when the timing is redone for the host voices.
- New tool: `tools/slice-actors.py` cuts an actor's two art sheets into a puppet.  It finds each piece by the empty space around it, lines the twelve heads up with each other, and packs everything into one image.  The actor's file in `tools/actors/` says which piece is which part and where it hinges.
- The show's cameras, the freeze frame circle, and the name tags now fit an actor of any height.
- Docs: the actor brief is at v0.3.  It covers the two sheets an actor needs, what the pilot taught us, the twelve standard faces, and a table of entrances.

## v0.19.1 (2026-12-05)

- BOOTY OR BUST!: a new background with depth.  The arena now floats over a gas giant's cloud sea at dusk, under stars, the planet's ring, and two moons.  Loose clouds, crowd airships with searchlights, six cloud banks with blinking marker buoys, and thin wisps up front all sit at different depths, so they slide and grow at different rates when the camera moves (parallax).
- Wide shots now glide a little with the contestant, so the layers move even in a plain shot.  The decks run on past the screen edges to allow it.
- A contestant who falls now drops into the clouds with a puff.  The replays were re-cut to show it: the follow shot stops at the cloud tops and lets him go.
- Faster to draw.  The sky's fixed pieces are painted once and then copied, and the freeze frame turns gray a cheaper way and is painted only once.  In testing without a graphics card, every scene draws faster than v0.19.0 except the tilted replays, which are a little slower.
- `booty.html?fps=1` shows frames per second in the corner, plus the slowest second so far and the scene it happened in.
- Docs: the actor brief notes the move to flat paper cutout puppets, and gains a section for the three hosts (a cutout bust with four faces each, plus a commentary desk).

## v0.19.0 (2026-12-04)

- New test page: BOOTY OR BUST! (`booty.html`), a pirate game show in the style of a loud TV variety show.  This is a style test for Nathan to judge, with no button on the control page yet.  It plays a title card, the Hull Hopper event card, three contestants, a freeze frame with a red circle, three slow replays, and a results card, then loops (about 46 seconds).
- All drawn in code on one canvas.  Contestants are built from random parts with name tags.  Big stamped captions, snap zooms, speed lines, an impact flash, and screen shake.
- Silent for now, with the announcer's lines as subtitles.  The page already plays announcer clips from `assets/audio/booty/` when they exist.
- Added the Dela Gothic One font (SIL Open Font License) in `assets/fonts/`.

## v0.18.6 (2026-12-04)

- Galaxy Map: the closing card now matches the table cards.  ALL TABLES sits up top, "The Story So Far" is the title, the R.O.C.K. line is the tagline, and the Halas line sits under it in the smaller stakes text.  The closing card can now carry a `stakes` line in `js/galaxy-tables.js`.

## v0.18.5 (2026-12-04)

- Galaxy Map: Nathan's final card wording for Halas Academy, Errans Inter Astra, The Glasshouse Protocol, and the closing card.

## v0.18.4 (2026-12-04)

- Galaxy Map: new card wording from Nathan after the store test.  The first card is now Halas Academy (the name the other table uses).  Errans Inter Astra and The Glasshouse Protocol have new taglines, and Errans has new stakes.  Glasshouse has a new last session and 2 of 6 deployments done.  The closing card has a new title and line.
- The closing view sits further left so the taller closing card leaves every mission tag in the clear.

## v0.18.3 (2026-12-04)

- Galaxy Map: the galaxy is mirrored so its arms trail behind the opening spin, the way a real galaxy turns.  The spin direction is unchanged.  `armWinding` in `js/config.js` flips it back.

## v0.18.2 (2026-12-03)

- Galaxy Map: the dark backing behind the license small print now covers the whole line, so a zoomed-in label can't show through its right end.

## v0.18.1 (2026-12-03)

- Galaxy Map: the closing overview slides up and left (`finaleShift` in `js/config.js`), so the "Story so far" card no longer covers the Errans Inter Astra mission tag.
- The license acknowledgement at the bottom left sits on a dark backing, so map labels behind it can't run into the small print.
- Smoother opening: the baked map is drawn before the loop starts, and the map pictures stay loaded on the graphics card during the spin, so the hand-off from spin to map has nothing new to load.  On Beast in Firefox, the title was the slowest part of the loop (worst frame 23 fps).

## v0.18.0 (2026-12-03)

- Galaxy Map: the still parts of the map are now drawn once into a big picture at start.  That covers region fills, every name and note, worlds, lanes, and the Cascade Line.  The camera slides and scales that picture the same way it moves the stars.  Firefox used to redraw every word and shape on each frame of a camera move, and that is the likely cause of the stutter on Beast.  Borders, gates, ships, routes and mission markers stay live.  The look is unchanged.
- `?fps=1` now also lists the worst frame in each part of the loop (title, start, each table, finale), so a stutter can be pinned to a spot.

## v0.17.3 (2026-12-03)

- Galaxy Map draws at most 60 frames a second (`maxFps` in the galaxy section of `js/config.js`).  On a 240 Hz monitor the browser asked for four times the work a TV needs, and every camera move repaints the whole map, so the extra frames only made it stutter.  `?maxfps=N` tries another cap, and `?maxfps=0` turns it off.

## v0.17.2 (2026-12-03)

- Galaxy Map: `?lite=1` stills the small map motion (ships, twinkles, gate blinks, breathing borders, route dashes) while the camera, spin and cards run as usual.  Compare it against the normal page with `?fps=1` to see whether that motion is what makes a browser stutter.
- The "If it looks choppy" help now covers Firefox, the browser on Nathan's machine.

## v0.17.1 (2026-12-03)

- Galaxy Map runs smoother.  The star field and the title spin no longer redraw each frame: the stars are drawn once and then only moved, a job the graphics card does almost for free.  The spin turns a half-size copy of the galaxy (it's small on screen then) with its glow baked in.  Glow effects that made the browser redraw every frame are gone (the blur behind the cards and the glow filters on the routes), with the same look kept by cheaper means.  In a test browser with no graphics card, the title spin went from about 19 to about 37 frames a second.
- `?fps=1` on the page shows a frame counter in the top left corner, to check a TV or computer.

## v0.17.0 (2026-12-03)

- New page: the Galaxy Map (`galaxy.html`), a store TV guide to every Lancer table.  It stands alone: open it, press F, and it loops forever.  It doesn't touch the table tool.
- The loop tells a story.  The galaxy spins in behind the "powered by lancer" mark and the Third Party License acknowledgement for The Stoned Gnome Lancer Map, settles face on, and becomes the map.  The camera lands on Halas, where both tables began, then flies each table's route out to its mission with a trailer card: the game, its GM, a tagline, the stakes, and the last session.  It closes on the whole galaxy with every route lit.
- The map is alive.  Stars drift on a parallax layer and twinkle, blink gates flicker, ships run the lanes and flash through the gates, and faction borders breathe.
- The atlas is rebuilt from the old Diaspora PNG as live art, with core-book places added (Karrakis, Ras Shamra, Carina, Kibo, Hercynia, Aun'Ist, Boundary Garden, the Dawnline Shore).  Coreward means toward Cradle.
- GMs edit `js/galaxy-tables.js` to update their card.  Map spots and colors live in `js/galaxy-data.js`, numbers in `js/config.js`.  `?hold=N` freezes one step for a screenshot.
- The loop wraps through a short fade to black, so it plays forever without a jump.  `tools/render-galaxy.js` records exactly one loop to an MP4 (smooth on any machine, since it renders on a virtual clock), as a fallback for a TV without a browser.
- New world: Verlassen (Kepler-64432p), on the map as a bare planet and in the Planetary Scan list.  OMNISCREEN now has its own `worlds/worlds.md` in OMNISLATE's format, which `tools/import-worlds.py` reads last.

## v0.16.1 (2026-12-03)

- Control page: the Mission Map card picks a step from a dropdown instead of a list, so it stays small on bigger maps.

## v0.16.0 (2026-12-03)

- New screen: the Mission Map.  A map-table hologram of the whole ship that answers "where are we?"  Nathan's own Proxima Prime line art glows on the TV, every place on the ship is boxed and labeled, the route the party has walked is drawn in, and a pulsing YOU ARE HERE marks the current step.  The next place blinks.  A progress strip along the bottom shows every step of the mission, with the current one lit.
- Control page: a Mission Map card on the right with BACK, ADVANCE, a list of every step to jump to, and SHOW ON TV.  With FLASH ON ADVANCE on, a step change puts the map up for 10 seconds, then hands the TV back to whatever was showing.
- The map is campaign pack data (`campaigns/remnant/mission-map.js`), so any campaign or module can bring its own.  A step marked secret shows ??? on the TV until the party gets there.  REMNANT's last step is secret.
- `tools/holo-art.py` turns black-on-white line art into the two masks the map uses.  `tools/stamp.js` now stamps scripts under `campaigns/` too.

## v0.15.3 (2026-12-03)

- Adventure: the player R.O.C.K. is the same on every screen.  The title screen and character creation use the gameplay cutout in the bottom right corner, with no PLAYER 1 label and no class hat.  His button presses still follow the menus.

## v0.15.2 (2026-12-03)

- Adventure: R.O.C.K. walks behind buildings and trees again, so the town keeps its depth.  Where something covers him, only a gold outline of the hidden part shows through.  At night he stays lit wherever nothing covers him.

## v0.15.1 (2026-12-03)

- Adventure: the player R.O.C.K. is now a VTuber-style cutout over the bottom right corner of the screen, on top of the journal, with no box.  The town view is clear again.  He still mashes, hops, slumps, and dozes.

## v0.15.0 (2026-12-03)

- Adventure: R.O.C.K. the player stays on screen during play.  He sits in a brass-framed PLAYER 1 box in the bottom right corner of the town, holding his tiny controller.  He mashes the buttons while his hero tries a quest, hops on a win or a level up, slumps and sweats on a fail, and dozes when his hero sleeps.  You're watching R.O.C.K. play R.O.C.K.

## v0.14.1 (2026-12-03)

- Control page: the TV preview loads the page at an address with the version in it, so after an update it can't show an old cached copy of the TV.

## v0.14.0 (2026-12-03)

- Adventure: a new look.  The screen now feels like an RPG that R.O.C.K. is playing: dark wood, brass plaques, parchment cards, and a serif font, with no OmniScreen scanlines.
- Adventure: a title screen.  MOSSBOTTOM, A HERO RISES (SLOWLY), and a NEW GAME menu, with R.O.C.K. in the bottom right holding a tiny controller.  Then a short character creation: he looks at human, elf, dwarf, and halfling and picks ROCK, picks his rolled class, types his name, and rolls his abilities (ROCKNESS stamped MAX).  About 27 seconds, then the town fades in.
- Adventure: the town stays clear.  Gear and critters no longer pile onto R.O.C.K.
- Adventure: an inventory on the right.  Shop gear and quest loot (14 kinds, from a Soggy Boot to a rare Moonstone Shard) fill a 5 by 5 grid with counts, and the newest find glows.  A finished quest always drops loot, and a failed one sometimes does.
- Adventure: a companions panel.  Each critter that lands on him or stops by is added to the panel.  Critters he hasn't met show a question mark, and the one with him now glows.
- Adventure: the character sheet moved to the left: portrait with his class hat, level and class, title, XP, gold, abilities, quest record, and current quest.  The quest log is now the Journal under the companions.

## v0.13.0 (2026-12-03)

- Adventure: events show up in the town.  A pigeon, frog, cat, or butterfly lands on R.O.C.K. and rides along for a while, a squirrel, snail, sheep, or tiny R.O.C.K. stops beside him, Little Pip runs up, coins and hearts float, and rain falls over the whole view.
- Adventure: titles.  Milestones earn him a title under his name on the hero sheet (THE EAGER, THE UNRELIABLE, LOAD BEARING, LEGENDARY LETDOWN, and 11 more).
- Adventure: the gold shop.  When he can afford the next piece of gear he walks to Anvil and Daughters and buys it: googly eyes, a flower, a tiny cape, a monocle, a pet pebble that follows him, a shield, a sword stuck in his back, a lantern, and a gold crown.  Each one shows on him.  About five by the 40 minute mark; the crown takes a long night.
- Adventure: bigger hero sheet text.  The quest log shows five lines at a size you can read from across the table.

## v0.12.1 (2026-12-03)

- Adventure: R.O.C.K. is easier to find on the TV.  He shows through buildings (see-through), stays lit at night, the camera sits closer (zoom 1.5), the night is lighter, and his gold ring is brighter.

## v0.12.0 (2026-12-03)

- New TV screen: **Adventure**, an idle RPG for when the table is waiting.  R.O.C.K. rolls Wizard, Barbarian, or Thief, waddles around the isometric town of Mossbottom, takes every quest on the board, and finishes only the ones a rock can do.  Angry quest givers, random events, rare easter eggs, a day and night cycle, and a hero sheet where the numbers go up: level, XP, gold, five stats (MOSS grows on its own), and quests accepted against completed.
- R.O.C.K. is villager sized in the town, with a gold ring at his feet so he's easy to spot.
- 102 quests in three tiers (hard quests unlock at level 3, epic ones at level 6), 46 events plus 8 rare ones.  About one quest in five gets done.
- Control page: ADVENTURE button on the Screen card, above the planet dropdown and PLANETARY SCAN, which now share one row.  Pressing ADVENTURE again rolls a new hero.
- The TV and the control-page preview show the same run.  It only runs while showing, and nothing in it grows over time, so it can run for hours.

## v0.11.3 (2026-12-02)

- Auto chatter: the Burning icon by itself only makes a burn line when the Burn number is 0.  The icon now follows the number, so one burn used to speak twice.

## v0.11.2 (2026-12-02)

- Burning: the bridge adds a Burning status (Foundry's fire icon) to the token status menu, since Lancer's default icons have none.  It follows the Burn number on the sheet: above 0 puts the icon on, 0 takes it off.  BURN on the control page sets the number (at least 1, or 0).  Steps in `docs/FOUNDRY.md`.
- Destroyed fix: a unit with Down and Out, or 0 structure, now counts as destroyed even when it isn't in the combat tracker.  Before, Pirate Seeder Type 2 (Down and Out, not in the tracker) showed as alive, and DESTROYED was undone by the next snapshot.
- DESTROYED on a linked enemy now sets or clears Down and Out in Foundry.

## v0.11.1 (2026-12-02)

- Auto chatter: Burn now fires from the Burn number on the Foundry sheet (the counter that Burn damage adds to), as well as from the Burn status icon.  Lancer's default icon set has no Burn icon, so before this only the alt icon sets could trigger it.
- Bridge sends each unit's Burn number.

## v0.11.0 (2026-12-02)

- Auto chatter from Foundry.  When Foundry shows a hit, a big hit (a quarter of max HP or more), low HP, lost structure, reactor stress, a meltdown, the danger zone, Burn or another condition, a kill, a new turn, a new round, the fight starting, or a new contact, OMNISCREEN picks a line in the right voice for the SHIPNET column.
- New switch on the NPC chatter card: AUTO CHATTER **ASK** (default: the line waits on the control page with SEND, SWAP, and X), **AUTO** (straight to the TV), **OFF**.  One line per Foundry update, at most one every 10 seconds in AUTO (`autoChatter` in `js/config.js`).  A destroyed unit always gets its line.
- Voices by Foundry actor folder: Pirates swagger, Hell's Kraven stay clipped and professional, Hitchhikers only growl and click, the party gets TACNET callouts (never a player character's own words), D33ZNu75 gets his L33T lines, and REMNANT now and then files a work order for the damage.
- AI voice: a mech with an AI item (Lancer's AI tag: COMP/CON unit, any NHP, Technophile, an NPC's NHP Co-pilot) speaks through its AI.  New AI row in the action panel: AUTO / HAS AI / NO AI and a name.  The Goat's COMP/CON is SON GOKU from the roster.
- Invisible or Hidden units never speak, are never talked about, and are left out of the "I see 4 mechs" counts.
- Bridge snapshot v3 adds each unit's AI item name and actor folder.  Lines live in the new `js/barks.js` (about 370).

## v0.10.1 (2026-12-02)

- More Foundry statuses reach OMNISCREEN, both ways: BOLSTER, FLYING, HARD COVER, SOFT COVER, and RES BURN, RES ENERGY, RES EXPLOSIVE, RES HEAT, RES KINETIC.  BURN, SHUT DOWN, and DOWN AND OUT also get buttons.  Resist chips are green on the TV so they read apart from conditions.
- NPC Tier 1, 2, 3 markers set the tier in the enemy's type line (PIRATE // T3) instead of a chip.  T1, T2, T3 buttons in the enemy row of the action panel set the marker in Foundry.  Pressing the lit one clears it.
- The action panel groups its buttons in three rows: CONDITIONS, STATUS, RESIST.
- Smoke test checks that every condition has a Foundry status id and that the bridge may write it.

## v0.10.0 (2026-12-02)

- Two-way Foundry sync (D-009).  New WRITE TO FOUNDRY button (ON by default).  On a linked unit, the +/- steppers, conditions (including LOCK ON), and ACTED now change Foundry too, so Foundry no longer undoes them.
- The bridge accepts only those changes, only for visible tokens on the GM's scene outside Props, and keeps numbers between 0 and max.  A failed change shows a warning in Foundry.
- For 2.5 seconds after a change, snapshots leave that field alone, so the grid doesn't flicker back (`foundry.writeHoldMs`).
- The action panel says whether changes go to Foundry or will be put back.

## v0.9.1 (2026-12-02)

- Bridge: tokens whose actor sits in a Foundry actor folder named Props (or a folder inside it) are skipped, so props never get a card on the grid or the TV.

## v0.9.0 (2026-12-02)

- Control page Combat HUD is now a grid, one row per unit: NAME, TYPE, HP, HEAT, STRUCT, STRESS, STATUS, TURN, REVEAL, FOUNDRY.  Lancers on top in green, enemies below in red.
- Click a row (or use the up and down arrows) to select a unit.  One action panel under the grid works on the selected unit: ACTED, MITOSIS, the four steppers, conditions, and for enemies LOCK ON, PANOPTICON, reveal level, LIVE, RE-STAMP, DESTROYED, HIDE FROM TV, REMOVE, rename, intel, and field overrides.  The per-card buttons are gone.
- TURN shows ACTIVE, READY, or ACTED with the order this round (ACTED #1, #2...).  NEW ROUND clears it, and the Foundry feed fills it in too.
- Combat card order: Foundry, round, the grid and its panel, clocks, then the hand setup (LOAD encounter, ADD ENEMY).
- Conditions Foundry reports show with a dashed border in the panel.  The TV is unchanged.

## v0.8.3 (2026-12-02)

- Control page: the Takeover card moved down, under NPC chatter.  Combat HUD is now first on the left.

## v0.8.2 (2026-12-02)

- Control page layout: Screen on the TV, Mission brief, and Idle screen moved into the right column under the TV preview.  Takeover and Combat HUD get the full left width.  The right column stays in view while you scroll, and scrolls on its own if it's taller than the window.

## v0.8.1 (2026-12-02)

- The TV fits every enemy on the Combat HUD.  With many enemies the cards shrink a step at a time, and gain columns, until they all fit.  Nine enemies with two scanned cards fit at 80% size.  Limits are in `combat` in `js/config.js` (`fitMaxColumns`, `fitMinScale`, `fitStep`).
- Enemy cards are now sized in em so they can scale.  Full size looks the same as before.
- FOUNDRY.md: log out and back in if the bridge pop-up doesn't show after enabling the module.

## v0.8.0 (2026-12-02)

- CONNECT TO FOUNDRY button on the Combat HUD card.  It warns first, then rebuilds every card from the scene open in Foundry, each one linked.  Party mechs keep their callsign when the name matches.  Mechs and NPCs the roster doesn't know get a card from Foundry's numbers and stat block.
- One chip per card shows what it follows (green party, red enemies).
- The status line now says what is wrong: GitHub copy (with the right address to open), not heard, lost, or connected.
- Foundry pops up when the bridge starts, when the control page connects, and after CONNECT.
- The bridge now sends every visible mech and NPC on the GM's scene, before combat too.  Hidden tokens and hidden combatants are still never sent.
- TV header reads TACTICAL // LIVE FEED after a connect.

## v0.7.0 (2026-12-02)

- Foundry bridge.  The repo is now also a Foundry module (`module.json`, `foundry/bridge.js`).  Foundry serves the control and TV pages, so the GM's Foundry tab can talk to them.  Install and test steps: `docs/FOUNDRY.md`.
- The bridge sends the combat tracker from the GM's tab: HP, heat, structure, stress and their maximums, activations, the active turn, defeated, the round, and Lancer conditions.  Hidden combatants and hidden tokens are never sent.  Read-only.
- Control page: a FOUNDRY FEED switch and a LINKED or LOST line on the Combat HUD card, and a FOUNDRY picker on each card (AUTO, NONE, or a token).  Cards link themselves by name.
- TV: the active unit's card lights up and says ACTIVE.  Conditions from Foundry show as chips next to the GM's.  Party bars use Foundry's maximums when linked.
- A linked enemy whose token gets hidden leaves the TV until it's unhidden.
- Smoke test checks the module manifest, the channel name, the hidden-token filter, and the merge rules.

## v0.6.0 (2026-12-02)

- New Planetary Scan screen on the TV.  Pick a world from the dropdown on the Screen card and press PLANETARY SCAN.  Pressing it again replays the scan.
- All 32 OMNISLATE worlds (the 31 shared worlds plus Halas), copied into `js/worlds.js` by `tools/import-worlds.py`.  OMNISLATE itself is only read.
- One screen, no scrolling: name, type, tagline, the rotating wireframe reconstruction with moons and rings, atmosphere, life, settlement, habitability, six planetary data cells, hazard flags, and seven survey panels.  The survey text shrinks to fit the longest worlds.
- Left out on purpose: scan depth, distance gating, drone video feeds, the thermal and surface survey captions, and the cradle comparison bars.
- Smoke test checks the worlds list.

## v0.5.0 (2026-12-01)

- HOLD button at the top of the control page.  The TV goes black with a small R.O.C.K. in the corner while you set things up, and the preview shows the staged result marked STAGED.  RELEASE plays the wipe.
- Screen changes now fade to black with a tiny R.O.C.K. in the corner, then fade in.
- The R.O.C.K. wipe: LOADING..., R.O.C.K. flies in from a corner, pauses, dashes through the letters, and leaves.  Under 2 seconds.  Used into takeovers and on RELEASE.
- Takeover card with five types: Alert (amber, red, white, or green, optional PDX backdrop), Incoming Transmission (replaces the Comms screen), REMNANT intrusion, Reveal stamp, and Blackout (optional SIGNAL LOST drift).  Presets from the session docs, HARD CUT, auto-return, and one-tap RETURN.
- Smoke test checks takeover presets, backdrops, and that the wipe stays under 2 seconds.

## v0.4.4 (2026-12-01)

- Control page: the pre-written REM and RHANT bark buttons are gone.  The REMNANT work orders and static lines stay.  A new "For future use" group holds three empty buttons.  The lines are still in the session barks doc.

## v0.4.3 (2026-12-01)

- Combat HUD: the ship-log trickle is hidden along with SYS, whatever speaker it uses (REMNANT work orders included).  Lines the GM sends by hand still show.  The toggle is now SYS + SHIP LOG ON HUD and brings both back.
- Control page: checks the site every 5 minutes for a newer version and shows an UPDATE READY button.  Pressing it reloads the control page, and the TV follows.

## v0.4.2 (2026-12-01)

- Combat control: LOCK ON now adds only the Lock On condition, since only a Spotter 2 pilot reveals anything.  A new PANOPTICON button on each enemy raises it to LOCKED and stamps the numbers.  The PANOPTICON ON LOCK ON checkbox makes LOCK ON do both, for when the Goat is the one locking.

## v0.4.1 (2026-12-01)

- Combat control: the LOCK ON button is now a toggle.  Once an enemy is locked, it reads CONSUME LOCK ON, and one tap removes the condition.  The reveal level and the AS OF snapshot stay.

## v0.4.0 (2026-12-01)

- Combat HUD.  Round banner with ACTED tallies (no initiative), four Lancer cards (HP and heat bars, structure and stress pips, conditions, MITOSIS tag), enemy cards, and a clocks strip.  The chatter column stays on the right with SYS lines hidden unless the GM shows them.
- Enemy cards reveal in three levels, from the Lancer core book: CONTACT (name, class, template), LOCKED (Spotter 2's stat line: armor, speed, evasion, E-defense, mech skills, HP), SCANNED (everything, plus weapons and systems).  LIVE keeps HP, structure, and heat current.  With LIVE off they show a snapshot stamped AS OF R#.  INTEL adds one revealed secret.  Per-field overrides force any field on or off.
- One-tap LOCK ON: raises the enemy to LOCKED, re-stamps the snapshot to this round, and adds the LOCK ON condition.
- Control page: load SAFE-01 or E-17 (the session rosters), NEW ROUND clears ACTED, add or remove enemies, rename designations, mark destroyed or hide from the TV, and set the clocks (EP-7 locks, mines, enclosure door, Kraven trust).
- L33T box by SEND turns a typed line into leet speak, for D33ZNu75.  A field tag like "P1:" stays readable.
- New files: `js/roster.js` (party, enemy pool, encounters), `js/combat.js` (shared helpers), `js/combat-display.js`, `js/combat-control.js`.

## v0.3.1 (2026-12-01)

- ISOLATE button next to SEND.  It filters the TV chatter column to the speaker picked in the dropdown, and the column title turns amber and names the channel.  Press it again to bring back the full log.  Nothing is deleted.  Picking another speaker while isolated switches the filter.  The ship log holds while a channel is isolated.

## v0.3.0 (2026-12-01)

- Mission brief screen.  Full width, with no chatter column.  Title, location, objective, known details, success, and failure, revealed one block at a time.  Briefs for SAFE-01, E-17, and the Safety Enclosure (next session), word for word from the session docs.
- The Safety Enclosure brief is held for next session.  It's on the control page now so it's ready.
- Control page: a Mission brief card with one button per brief.  A press picks the brief and puts it on the TV.

## v0.2.3 (2026-12-01)

- Chatter speakers: MACHISMO PRIMA ☠, D33ZNu75 ☠, a generic PIRATE ☠, and a generic HELL'S KRAVEN.  Pirates are pink with a skull badge.  Kraven are red with an HK badge.  Type field tags like "P1: Hey!" in the line itself.

## v0.2.2 (2026-12-01)

- Version handshake.  The TV tells the control page which version it runs.  If the TV is older (a cached page), the control page shows VERSION MISMATCH and the TV reloads itself at a fresh address.  The link light now shows the TV's version.
- A TV window from before v0.2.2 can't reload itself.  Press Ctrl+Shift+R on it once.

## v0.2.1 (2026-12-01)

- Control page: a small live preview of the TV, pinned on the right so it stays in view while you scroll the bark buttons.  It's silent, it can be collapsed, and it never counts as the TV for the link light.

## v0.2.0 (2026-12-01)

- NPC chatter column down the right side of the Idle screen (and the Combat HUD once it exists).  Lines type in at the bottom, older lines fade and drop off the top.  REM and RHANT show their pixel heads, REMNANT shows as broken static or plain work orders, SYS is dim ship-log noise.
- Control page: fire any line from the Saturday bark banks, type your own as any speaker, clear the log, and pause the quiet ship-log trickle.
- Blinkspace pulse, manual only: one button logs the pulse and loops Nathan's `pulse.mp3` on the TV until it's turned off.  The control page shows whether the TV's sound is unlocked.
- Ship strip labels shortened to fit beside the column.

## v0.1.1 (2026-12-01)

- Idle screen: R.O.C.K. is now Nathan's pirate-tagged token, recolored green (`assets/rock-token-green.png`).  The original is kept at `assets/rock-pirate-tagged.png`.
- R.O.C.K.'s status and activity lines sit on their own centered rows, so long lines no longer run to the left edge.

## v0.1.0 (2026-12-01)

- First app code.  D-008 records the stack: plain static pages, no build, no server.
- GM control page (`control.html`) and TV display (`display.html`), synced inside the browser.
- Idle screen: R.O.C.K. placeholder, the EP-7 three-lock tracker, and the ship status strip (location, coupler, REM, RHANT, work orders).
- Control: pick the screen, the location, locks done, and work orders open.  Reset the session.
- `js/config.js`, `js/content.js`, `tools/stamp.js`, and `tools/smoke-test.js`.

## 2026-12-01 (boundaries)

- D-007: no map, player-facing only, read-only first.

## 2026-12-01 (definition)

- D-006: what OMNISCREEN is, and Foundry write-back is allowed.  Added to the README.  The proposed boundaries go in DIRECTION as drafts.

## 2026-12-01 (later)

- D-005: committed to Foundry VTT, superseding D-003, with a hand-driven GM laptop fallback.  README and DIRECTION updated to match.

## 2026-12-01

- CLAUDE.md v0.2.  Stub docs for HANDOFF, TASKS, DESIGNS, ARCHITECTURE, ASSETS, ENVIRONMENT, and work orders.
