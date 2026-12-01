# CLAUDE.md

Notes for Claude Code (and any assistant) working in this repo.

## What this is

OMNISCREEN is a full-screen display for the wall TV above the gaming table at The Stoned Gnome.  Read `README.md` first, then `docs/DIRECTION.md` and `docs/DECISIONS.md`.

## Where things stand

- Planning stage.  **Do not pick a tech stack or write app code** until `docs/DECISIONS.md` records that choice.
- The sister project is [TheTexasJack/omnislate](https://github.com/TheTexasJack/omnislate).  Read it for conventions before proposing new ones.  Do not edit it from work in this repo.

## How we work

- Nathan and Claudia talk the change through first, then write a work order.
- One work order is one small change.  Do that change and stop.
- Nathan validates it before the next work order starts.
- Claude Code is used only when the work needs hands on a real machine or local tools.

## The owner

Nathan (GitHub `TheTexasJack`) runs Lancer and plays Shadowrun at The Stoned Gnome.  He calls the assistant Claudia.

## Writing rules for prose (docs, READMEs, player-facing text)

- No em dashes.  Use a colon, a comma, or a new sentence.
- Two spaces after a period.
- No contrastive negation ("Not X, it's Y").
- Plain English.  Other GMs read these docs, and some are not developers.

## Conventions carried over from OMNISLATE

- Version the engine and keep a backlog with IDs (OMNISLATE uses `OMNI-###` in `ENHANCEMENTS.md`).  OMNISCREEN will use `SCRN-###` once a backlog exists.
- Never hand-edit build output.  Change the source and rebuild.
- Player-facing screens are checked by screenshot against the previous build.
- Linux Mint 22.3 is the home platform.  Windows GMs reach things over the network instead of installing tools.

## Safety

- This repo is **public**.  Never commit passwords, Tailscale invite links or auth keys, or anything from `/etc/omnislate/`.
- Changes to the unstableNHP server are Nathan's call.  Propose them, do not run them.
- GM secrets are fine here.  Public access is intentional.

## Lancer Third Party License

OMNISCREEN follows the Lancer Third Party License (`docs/LICENSE-LANCER-TPL.md`).

- Lancer mechanics, names, locations, characters, factions, and equipment are fine.
- Never commit Massif Press art or text, including scans or screenshots of book pages.  Cite book and page instead.
- No official Lancer or Massif Press logos.  The only allowed mark is the "powered by lancer" third party asset.
- Keep the acknowledgement and "Lancer is copyright Massif Press" in `README.md`.
