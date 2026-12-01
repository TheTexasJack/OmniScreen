# Direction (open)

Working notes for what OMNISCREEN should be.  Nothing here is settled.  When a question is answered, move it to `DECISIONS.md`.

## What the wall TV needs to do

- Fill the screen with no scrolling and no tabs.
- Read clearly from every seat at the table.
- Change when the GM says so, from the GM's laptop or phone, with nobody touching the TV.
- Sit quietly with ambient content between beats (clock, status, a slow globe or feed) and take over the screen for a moment that matters (attack alert, brief reveal, decrypted signal).

## Open questions

1. **What drives the TV?**  A small PC or stick on the TV, a Raspberry Pi, a browser cast from the GM laptop, or the GM laptop on a second output.
2. **How does the GM control it?**  A remote page on the GM's laptop or phone talking to the screen live, or prebuilt scenes the GM steps through.
3. **Does it need a network at the table?**  OMNISLATE is offline by design.  Live control needs at least a local link, and maybe Tailscale to unstableNHP.
4. **How does it relate to the table maps?**  Fully separate, or aware of the map (for example, showing the zone or sector the party is in).
5. **Which systems?**  Lancer first, Shadowrun later, or a skin system from day one.
6. **Does one session file still make sense?**  Or does the screen load scenes from a server.

## What OMNISLATE gives us to reuse

| Piece in omnislate | What it does there | Use for OMNISCREEN |
| --- | --- | --- |
| `build.py` | Turns campaign Markdown into one self-contained HTML file per session | The same Markdown campaign format could feed screen scenes, so a GM writes once for both |
| `app/display.html` (engine 3.6.8) | The tablet display: skins, triggers, briefs, ANDIS terminal, globe | Skins, alert styling, the globe, and the trigger model are good to lift.  The tab and scroll layout is the part to leave behind |
| Triggers (`attack`, held briefs, countdowns) | GM-fired events on the tablet | The heart of a GM-driven screen.  These become live pushes instead of taps |
| `server/web.py`, `server/omnictl.py` | Standard-library build server on unstableNHP, logins per GM, auto-build | A natural home for a control page and for serving scenes to the TV over Tailscale |
| OMNI-080 (table-monitor mode) | Parked idea to scale OMNISLATE text for big screens | Largely answered by OMNISCREEN.  Worth closing or linking once this direction lands |
| OMNI-098 (`claudia` account) | Parked plan for a no-sudo assistant user on unstableNHP | The likely way to give Claude Code "work hands" on the server for this project too |

## Not decided yet

- Tech stack
- Hardware behind the TV
- Whether OMNISCREEN shares an engine with OMNISLATE or forks one
