# Handoff

Where the project stands right now, for a fresh session.

**2026-12-09, v0.36.2 on `main`.**  OMNISCREEN v1 is complete and in use.  The Saturday 5 December deadline is solved and no longer drives the work.  The focus now is improving the design one small, approved step at a time.  See [TASKS.md](TASKS.md) for what is open, [ARCHITECTURE.md](ARCHITECTURE.md) for the code, and [FUTURE.md](FUTURE.md) for ideas.

## How it runs today

- The repo is also the Foundry module **OMNISCREEN Bridge** (id `omniscreen`).  Nathan runs the local copy inside Foundry: the control page at `http://localhost:30000/modules/omniscreen/control.html`, in the same browser as the GM's Foundry login.  Updating it is `git pull` in that folder, F5 in Foundry, then reload the pages and press CONNECT TO FOUNDRY.  Steps: [FOUNDRY.md](FOUNDRY.md).
- The GitHub Pages copy is the fallback for a table without Foundry (hand-driven mode, D-005).
- Foundry v13 (build 13.351) with the Lancer system lives on Beast, which is the master copy.  The world `remnant` has its scenes, actors, and tokens.  The laptop copy and the table rig come later: [TABLE-RIG.md](TABLE-RIG.md).

## What is built

- **v1 screens (v0.1 to v0.5):** Idle with R.O.C.K., NPC chatter, mission brief, Combat HUD with enemy reveal levels, HOLD, the R.O.C.K. wipe, and five takeovers.
- **Planetary Scan (v0.6):** OMNISLATE's 32 worlds.
- **Foundry bridge (v0.7 to v0.10):** CONNECT TO FOUNDRY, the compact control grid (party green, enemies red, one shared action panel), and WRITE TO FOUNDRY (D-009).  Tested by Nathan on the real TV.
- **Auto chatter (v0.11):** NPC lines triggered by Foundry events, ASK / AUTO / OFF.
- **Adventure idler (v0.12 to v0.15):** R.O.C.K.'s idle RPG for wait times.  Done.
- **Mission Map (v0.16):** ship hologram and progress stepper (D-010).  Step 2, the REMNANT map redesign, is still to do.
- **Store galaxy map (`galaxy.html`, v0.17 to v0.18.6):** approved 12/4.  The MP4 is in the store's TV rotation.  Complete until the table's story updates it.
- **Control page and HUD upgrades (v0.22 to v0.34, all 12/5):** editable max stats with RESET MAX, renaming Lancers and mechs with RESET NAMES, editable AI names with RESET AI, PICK A LINE (NPC chatter by hand, no Foundry needed), elevation (EL 1 to 13), ADD TO PARTY (a Lancer or a deployable) and REMOVE, TEMP HP synced with Foundry's overshield, the P (protocol) light, editable ARMOR, a slim deployable strip on the TV, a max-HP snapshot fix, and LIVE on by default for every enemy.  Nathan confirmed v0.34.0 as right for his table.
- **Live table asks (v0.35 to v0.36, 12/8 and 12/9):** a REPAIR cap for player Lancers (default 4, pips on the TV card, synced with Foundry's repairs) and DUPLICATE for an enemy already on the board.  Built in OMNISHARK too.
- **Pyric Seed credit (v0.34.1 to v0.36.2):** the bottom of the GM control page reads "Created By:" with the PYRIC SEED wordmark only.  Brand rule: the company logo and the wordmark never sit together.  It never shows on the TV.  The full brand kit (guide v1.1) lives in `brand/pyric-seed/` as reference.
- **Phone interface and local server:** planned, not built.  The plan is [PLAN-PHONE.md](PLAN-PHONE.md).  Phase 0 is an alignment pass so OMNISCREEN and OMNISHARK match except for skin and campaign content.

## Ended or paused

- **BOOTY OR BUST!** (`booty.html`, v0.19.0 to v0.21.0): Nathan ended this effort on 12/5.  The build stays in the repo as it is, never wired to the control page.  All art and voices are kept.  If he restarts it, it is a fresh start: ask what he wants before building.
- **Scene takeover** (90s motion comic): in discussion, not started.

## Next campaign

Regulators follows REMNANT, set up with the campaign pack plan in [FUTURE.md](FUTURE.md#campaign-packs).

The R.O.C.K. on the Idle screen is Nathan's pirate-tagged token, recolored green.  He has other R.O.C.K. variants that are lower priority.
