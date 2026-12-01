# Decisions

One entry per settled call, newest at the bottom.  Each entry says what was decided, when, and why.  Open questions live in `DIRECTION.md` until they land here.

| ID | Date | Decision | Why |
| --- | --- | --- | --- |
| D-001 | 2026-12-01 | OMNISCREEN is its own repo, separate from OMNISLATE | The wall TV is a different job from a tablet: fixed, unscrolled, read from across the table, driven by the GM |
| D-002 | 2026-12-01 | OMNISLATE stays as it is.  OMNISCREEN may read OMNISLATE's campaign file format but never changes the omnislate repo | OMNISLATE still does its own job on the tablet and is not up for change yet |
| D-003 | 2026-12-01 | *Superseded by D-005.*  Syncing with a VTT (Roll20, Foundry, or another) is an optional add-on.  OMNISCREEN must work on its own without one | Jarrett runs Roll20 and other tables may differ, so the core can't depend on any one map tool |
| D-004 | 2026-12-01 | R.O.C.K. is the project mascot and generic symbol: loading states, idle screens, placeholders, and anywhere a project icon is needed.  Nathan supplies the R.O.C.K. icons | He already exists across Nathan's projects (OMNISLATE has a R.O.C.K. scan and idler), the players love him, and a recurring mascot gives every tool the same face |
| D-005 | 2026-12-01 | OMNISCREEN is built on Foundry VTT.  This supersedes D-003.  A hand-driven mode, run from the GM laptop, stays as the fallback | Nathan, 2026-12-01: "we've committed now to Foundry VTT mostly for the API alone."  Roll20 has no outside API, and Foundry's module system lets table events reach the wall TV.  The table still plays on paper, so the screen has to work when Foundry isn't running |
