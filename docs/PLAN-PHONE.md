<p align="center"><img src="../brand/pyric-seed/assets/Logos/pyric-seed-logo-pss-v1.1.svg" alt="Pyric Seed Software logo" width="120"></p>

# Plan: phone interface and local server

*Approved by Nathan 2026-12-08.  Written down 2026-12-09.  Docs only: no phase has started.*

Players at Jarrett's table (12/8) asked for a phone interface: their pilot and mech sheet in hand, rolls, and a way to talk to NPCs.  This plan gets there one small step at a time.  Ideas that came up in the same talk but are not part of the plan live in [FUTURE.md](FUTURE.md#phones-dice-and-minigames).

## How the work runs

- Each numbered item below is one work order.  Build it, Nathan validates it, then the next one starts.
- Finish everything in OMNISCREEN and get it working first.  Then duplicate it to OMNISHARK (Phase 4).
- The usual rules still apply: every number in `js/config.js`, version bump, stamp, changelog, smoke test, commit to `main`.

## Decisions

- **A local server is the base.**  A small Python server on the GM laptop serves the pages and relays live data between the TV, the GM control page, and the phones.  It uses only what ships with Python, so there is nothing extra to install.
- **Phones join with a QR code.**  The TV shows a room QR code.  Phones scan it and join over the table router's wifi.
- **No player accounts.  No internet needed.**  Everything stays on the table network.
- **Foundry is optional.**  Foundry feeds in through the existing bridge when it is there.  The screen and the phones must work with Roll20, with no VTT at all, and with other games later.
- **Phone pages don't care how data arrives.**  They talk to a small transport layer, so a hosted backend could slot in later without rewriting them.
- **Player chat to NPCs has a GM toggle.**  DIRECT sends a message straight to the TV.  QUEUE holds it for the GM to approve first.
- **Player images stay on the laptop.**  Chat icons, pilot pictures, and mech pictures are stored on the laptop and never committed to git.  The GM picks AUTO (show on upload) or APPROVE (GM checks each one).

## Phase 0: alignment pass

| # | Work order | Notes |
| --- | --- | --- |
| 0 | Compare OMNISCREEN and OMNISHARK and list every place the shared code drifted.  Clean up so the two match except for skin and campaign content | Makes the Phase 4 port a copy instead of a merge.  Read-only in OMNISHARK until Nathan opens a work order there |

## Phase 1: quick wins (OMNISCREEN)

| # | Work order | Notes |
| --- | --- | --- |
| 1 | **Burn stack number.**  Burn shows its stack (Burn 1, Burn 2, Burn 3) on the GM control page and the TV | Table ask |
| 2 | **Dice roller overlay.**  A big dice overlay with an on/off toggle for each screen (TV, GM, later phones), and a simple hurray on a crit | Bowling-alley crit animations are a future idea |

## Phase 2: local server (OMNISCREEN)

| # | Work order | Notes |
| --- | --- | --- |
| 3 | **Local server.**  A small Python server that serves the pages and relays live data | Standard library only |
| 4 | **Move the TV and control page onto it.**  The GitHub Pages copy stays as a fallback for now | The Foundry bridge keeps working as an optional feed |
| 5 | **Room QR and join.**  The TV shows a room QR code, phones join, and the GM sees who is connected | The table display machine (the Cheese Block) can join as a guest too |

## Phase 3: phone interface (OMNISCREEN)

| # | Work order | Notes |
| --- | --- | --- |
| 6 | **Pilot and mech sheet.**  Import from a COMP/CON share code.  Show stats, talents, triggers, and systems | Check the Lancer Third Party License before showing any Massif rules text on a phone |
| 7 | **Player chat to NPCs.**  With the GM toggle: DIRECT or QUEUE | |
| 8 | **Images.**  Chat icons, pilot pictures, and mech pictures | Stored on the laptop, never in git.  GM toggle: AUTO or APPROVE |
| 9 | **Roll from the phone.**  Rolls show on the dice overlay from item 2 | |
| 10 | **Turret marker and tracker.**  One per player | Table ask |

## Phase 4: port to OMNISHARK

| # | Work order | Notes |
| --- | --- | --- |
| 11 | **Duplicate everything to OMNISHARK** and test it at Jarrett's table | Keeps OMNISHARK's own module id, sync channel, and storage keys |

## Phase 5: go private

| # | Work order | Notes |
| --- | --- | --- |
| 12 | **Installer and updater, private repos, software license** | The GitHub Pages copy ends here.  History that was public before this point stays public |
