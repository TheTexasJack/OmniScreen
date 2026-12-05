# Tasks

What is in progress and what is next.  Current REMNANT prep lives in [remnant/sessions/](remnant/sessions/).

## OMNISCREEN v1, for Saturday 5 December 2026

Approved scope: five screens driven by hand from the GM laptop.  Target is done by Thursday 3 December, for a dry run on the TV Thursday or Friday.

| Step | What | Status |
| --- | --- | --- |
| 1 | Skeleton: config, control page, display page, sync, stamp, smoke test | Done (v0.1.0) |
| 2 | Idle screen: R.O.C.K., ship status strip, three-lock tracker | Done (v0.1.1), approved |
| 2b | NPC chatter column, bark banks, ship-log trickle, blinkspace pulse audio | Done (v0.2.0) |
| 2c | TV preview on control page, version handshake, pirate and Kraven speakers | Done (v0.2.1 to v0.2.3) |
| 3 | Mission brief screen: SAFE-01, E-17, and the held SC-1 brief | Done (v0.3.0) |
| 4 | Combat HUD: round and ACTED tracker, party cards, enemy reveal levels, clocks strip, L33T chatter | Done (v0.4.0) |
| 5 | Comms: folded into the Incoming Transmission takeover | Done (v0.5.0) |
| 6 | HOLD, the R.O.C.K. wipe, and takeovers: Alert, Incoming Transmission, REMNANT intrusion, Reveal stamp, Blackout | Done (v0.5.0), waiting on Nathan |
| 6a | Planetary Scan screen: OMNISLATE's 32 worlds, GM picks one from a dropdown, one compact screen with the rotating wireframe | Done (v0.6.0), waiting on Nathan |
| 6b | Scene takeover (90s motion comic, panel sequences) | In discussion, not started |
| 7 | Dry run on the TV | Nathan |
| 8 | Foundry bridge: the Combat HUD follows Foundry's combat tracker.  Install and test steps in [FOUNDRY.md](FOUNDRY.md) | v0.7.0 showed nothing in Nathan's test.  v0.8.0 adds CONNECT TO FOUNDRY and clear status, waiting on Nathan |
| 9 | Control page: one compact grid (party green, enemies red: name, type, HP, heat, structure, stress, status, round order) with one shared action panel below | Next, after step 8 checks out |
| 11 | Adventure idler: R.O.C.K.'s idle RPG screen for when the table waits (ADVENTURE button on the Screen card) | Built (v0.12.0), visibility v0.12.1, event drawings, titles, shop, bigger text v0.13.0, tavern look with inventory, companions, and title screen v0.14.0 |
| 13 | BOOTY OR BUST!: a pirate game show the GM starts from the control page (button beside ADVENTURE).  Launch games: Hull Hopper, Asteroid Alley, Pick Your Airlock, Magboot Malfunction, Don't Wake the Captain, Feed the Void Kraken, Tractor Beam Tussle, Walk the Plank | Style test built (v0.19.0, `booty.html`, Hull Hopper only, scripted, silent), waiting on Nathan.  Not on the control page until he approves the look.  Nathan's verdict (12/4): direction good, effects mostly fine, characters need to be a lot better, more parallax and clouds.  v0.19.1: new background, a cloud sea at dusk in parallax layers, waiting on Nathan.  Host booth (12/4): three voices are cast and recorded (Hoshino the MC in Japanese, D33ZNu75, and Miss Maybelle the Texan); the 18 clips are cut and ready, and putting them into the show is next (v0.21.0), with new timing.  Actors: flat paper cutout puppets with art by Mara ([BOOTY-ACTORS.md](BOOTY-ACTORS.md)).  v0.20.0: the pilot works.  Leaky Pete plays run one as a puppet, with a rehearsal reel at `booty.html?actor=leaky-pete`, waiting on Nathan.  The other seven actors wait on his verdict.  Entrances (12/5): each contestant gets a different swagger.  The boss strut is built, and it joins the show cut with the new timing |
| 12 | Mission Map: ship hologram, places, route, YOU ARE HERE, progress strip; control card with stepper and jump list; generic pack format | Step 1 built (v0.16.0) on Nathan's Proxima Prime line art, waiting on Nathan.  Step 2: the REMNANT map redesign that replaces the old scan atlas |
| 10 | Auto chatter from Foundry: triggers, voices by folder, AI voice and name, ASK / AUTO / OFF | First slice done (v0.11.0), waiting on Nathan |

Out of scope for Saturday: LM Studio, live stats, live voice.  Stretch: a slot for pre-rendered ElevenLabs lines.
