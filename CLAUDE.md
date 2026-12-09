# OmniScreen: notes for Claude (v0.3, 2026-12-05)

A TTRPG screen interface for the Foundry VTT Nathan is building. No build step.  Live on GitHub Pages from `main`.

**Start every session here:** read [docs/HANDOFF.md](docs/HANDOFF.md), then [docs/TASKS.md](docs/TASKS.md), then whatever doc the work needs ([docs/DESIGNS.md](docs/DESIGNS.md) for the next step, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for code, [docs/ASSETS.md](docs/ASSETS.md) for art).

**Table hardware:** [docs/TABLE-RIG.md](docs/TABLE-RIG.md).  **Foundry install and bridge:** [docs/FOUNDRY.md](docs/FOUNDRY.md).

**Future ideas:** [docs/FUTURE.md](docs/FUTURE.md) is the living idea backlog (campaign packs, the next campaign, polish).  Add new ideas there, keep it organized, and move an item to TASKS.md once Nathan approves it.

## Rules

- **Work orders:** on Nathan's machine (as the `OmniSlate` user in `/srv/OMS/Omnislate`), build only from an approved work order in [docs/requests/](docs/requests/README.md), and fill in its Result.  Never install packages or use sudo; report what's missing instead.  Setup and rules for that machine: [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md).
- **Small steps, approval at each.**  Show Nathan a screenshot or short video before anything big goes live.
- **Commit straight to `main`.**  No branches or pull requests.  Pull before starting: other sessions (the cloud Claude, Mara) push to this repo too.
- **Every code change:** bump `OMS.VERSION` in `js/config.js`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, run `node tools/smoke-test.js`, then commit and push.  Keep the docs current.
- **Every number lives in `js/config.js`.**
- **No standard Discord release notes.**  OMNISCREEN is Nathan's own table, so versions here skip the release note that OMNISHARK writes.  Nathan may now and then ask for **open public notes**.  Those follow different criteria: they are written for the wider public (players and anyone at the store), branded "Pyric Seed Omnisystem", with no links, no repo, business, or private details, and no secrets or spoilers.  Same style rules as all prose (no em dashes, two spaces after periods, no "Not X, it's Y").  Hand them to Nathan to post; never post them yourself.
- Ideas are drafts until Nathan approves them.  He wants honest pushback, and his words followed exactly.

## Where things stand (2026-12-09, v0.36.2)

- v1 is complete and in use.  The repo is also the Foundry module `omniscreen`, and Nathan runs the local copy inside Foundry v13 on Beast.  Details: [docs/HANDOFF.md](docs/HANDOFF.md).
- The Saturday 5 December deadline is solved.  Work is design improvement, one approved step at a time.
- Since v0.34.0: REPAIR cap and DUPLICATE enemy (also in OMNISHARK), and the GM control credit "Created By:" plus the PYRIC SEED wordmark only (logo and wordmark never pair).  Brand kit: `brand/pyric-seed/`.  Phone plan: [docs/PLAN-PHONE.md](docs/PLAN-PHONE.md), next up is Phase 0, the alignment pass with OMNISHARK.
- BOOTY OR BUST! (`booty.html`) has ended.  Leave it as it is, and don't build on it unless Nathan restarts it.  A restart is a fresh start.
- Doc-only changes skip the version, stamp, and smoke-test steps.

## Not built yet

- Claude Code is not set up on Nathan's machine.  It will follow the Gnomeworks setup if and when it is needed.  See [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md).
- The table rig (Foundry on the GM laptop, the Cheese Block) is still being set up: [docs/TABLE-RIG.md](docs/TABLE-RIG.md).
- DESIGNS and ENVIRONMENT are stubs.  Fill them in as the work reaches them.

## Carried over from v0.1

### Writing rules for prose (docs, READMEs, player-facing text)

- No em dashes.  Use a colon, a comma, or a new sentence.
- Two spaces after a period.
- No contrastive negation ("Not X, it's Y").
- Plain English.  Other GMs read these docs, and some are not developers.

### Sister projects

[TheTexasJack/omnislate](https://github.com/TheTexasJack/omnislate).  Read it for conventions before proposing new ones.  Do not edit it from work in this repo.  OMNISCREEN backlog IDs will be `SCRN-###` once a backlog exists.

**Dual copy: [TheTexasJack/Omnishark](https://github.com/TheTexasJack/Omnishark).**  OMNISCREEN and OMNISHARK are two copies of the same engine, each set up for one table: OMNISCREEN for Nathan's REMNANT table, OMNISHARK for Jarrett's Landsharks table.  Keep the shared code aligned, so the two differ only in skin and campaign content.  When a change touches shared mechanics in either copy, consider it for the other one too, and note it in that repo's TASKS.md.  OMNISHARK has its own CLAUDE.md and rules: nothing from REMNANT goes there.  Big shared work is built here first, then ported (see [docs/PLAN-PHONE.md](docs/PLAN-PHONE.md)).

### Safety

- This repo is **public**.  Never commit passwords, Tailscale invite links or auth keys, or anything from `/etc/omnislate/`.
- Changes to the unstableNHP server are Nathan's call.  Propose them, do not run them.
- GM secrets are fine here.  Public access is intentional.

### Lancer Third Party License

OMNISCREEN follows the Lancer Third Party License (`docs/LICENSE-LANCER-TPL.md`).

- Lancer mechanics, names, locations, characters, factions, and equipment are fine.
- Never commit Massif Press art or text, including scans or screenshots of book pages.  Cite book and page instead.
- No official Lancer or Massif Press logos.  The only allowed mark is the "powered by lancer" third party asset.
- Keep the acknowledgement and "Lancer is copyright Massif Press" in `README.md`.
