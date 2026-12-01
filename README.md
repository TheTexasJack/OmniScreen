# OMNISCREEN

*The big wall display over the gaming table at The Stoned Gnome.*

OMNISCREEN is a new display built for the large TV mounted above the gaming table.  The table itself carries its own screens for battle maps.  The wall TV is the shared view that everyone at the table looks up at.

Today that TV runs OMNISLATE.  OMNISLATE works, but it was designed as a tablet: tabs, scrolling, a mouse and keyboard on the table to drive it.  A wall screen is a different job.  Nobody scrolls it, nobody reads small text across a table, and the GM drives it from somewhere else.  OMNISCREEN is the answer built for that job.

## What it is

OMNISCREEN is the table's campaign status display.  It's a wall screen that shows the players what the GM wants them to see: mission briefs, mech and enemy status, turn order and highlights, rolls, clocks, icons, and NPC comms.  It's fed by Foundry's API, the GM laptop, and local tools like LM Studio.  It shows anything that isn't easy to get from Foundry, plus anything we create and map for our own use.  It can also send things back to Foundry where the API allows (decision D-006).

Boundaries (D-007): no map, player-facing only, and read-only first.

## Status

v1 in progress for the 5 December 2026 session: a hand-driven screen run from the GM laptop (D-005 fallback, D-008 stack).  Foundry comes after that.  Direction is in `docs/DIRECTION.md`, and settled calls go in `docs/DECISIONS.md`.

**Run it.**  Open `control.html` on the laptop.  Press OPEN TV WINDOW, drag the new window onto the TV, and press F on it for full screen.  Both windows must come from the same place (the GitHub Pages site, or one local folder served with `python3 -m http.server`).  See `docs/ARCHITECTURE.md`.

## The setup at the table

| Piece | What it is | What shows there |
| --- | --- | --- |
| Wall TV | Large Philips TV above the GM's seat | OMNISCREEN (OMNISLATE today) |
| Table screens | Two monitors set into the center of the table | Battle maps (Foundry VTT) |
| GM station | Laptop at the GM's elbow | Controls, prep, the map tool |

## Mascot

R.O.C.K. is the project's mascot.  He's an NHP who was told he is a rock, so he wants to be a rock.  He shows up on loading and idle screens and anywhere OMNISCREEN needs a face (decision D-004).  His icons come from Nathan.

## OMNISCREEN and OMNISLATE

| | OMNISLATE | OMNISCREEN |
| --- | --- | --- |
| Form | Tablet in a player's hands | Fixed full-screen wall display |
| Interaction | Touch, tabs, scrolling | None at the screen.  Driven by the GM |
| Reading distance | Arm's length | Across a table |
| Repo | [TheTexasJack/omnislate](https://github.com/TheTexasJack/omnislate) | This one |

The two are sister projects.  OMNISCREEN may borrow from OMNISLATE (see `docs/DIRECTION.md`), but it is its own repo with its own direction.

## Lancer

OMNISCREEN is not an official Lancer product; it is a third party work, and is not affiliated with Massif Press.  OMNISCREEN is published via the Lancer Third Party License.

Lancer is copyright Massif Press.  Thanks to Massif Press for the Lancer setting and system.  See `docs/LICENSE-LANCER-TPL.md`.
