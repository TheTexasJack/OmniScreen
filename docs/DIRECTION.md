# Direction (open)

Working notes for what OMNISCREEN should be.  Nothing here is settled.  When a question is answered, move it to `DECISIONS.md`.

## Who it's for

Nathan's own table first.  It could become a product for the shop or other tables later, but only after it works in play.  Nothing gets built for sale ahead of that.

## Outside tools on the table (notes, 2026-12-01)

- **Roll20.**  Integration is weak.  Mod (API) scripts need a Pro subscription and run sandboxed inside Roll20 with no outside network calls, and there is no public API to read a game from outside.  If OMNISCREEN needs to stay in sync with the table map, Foundry VTT (self-hosted, open module system) or Owlbear Rodeo (extension SDK) are friendlier options.  Cost to players matters: Foundry is a one-time license for the GM only and players join free, Owlbear has a free tier, and Roll20 players can play free.
- **ElevenLabs.**  Text to speech through their server API could voice briefs, alerts, and NPC lines.  Nathan has a Creator account and already owns custom voices made for the REMNANT ARG trailer.  Render the audio ahead of time at build so it stays cheap and still plays with no network, the same way OMNISLATE bakes in trigger sounds.  An API key would live on the server, never in this repo.
- **Engines outside the browser.**  A local Claude Code environment can run tools like Godot if OMNISCREEN needs them.  A browser page is still the easier thing to deploy to a wall TV, so a game engine has to earn its place.

## Foundry VTT (decided, D-005)

**Foundry VTT as the brain.**  Committed 2026-12-01, mostly for its API.  A small Foundry module pushes table events (scene change, combat start, turn change, NPC speech) to OMNISCREEN on the wall TV.  The table screens show the Foundry map; the TV shows the story around it.

Screens under consideration:

- **Brief and planet scan.**  The OMNISLATE brief and scan, redrawn for a wall at a distance.
- **Enemy contact.**  Who just showed up, pulled from the Foundry combat tracker.
- **NPC comms.**  A line of dialogue voiced with ElevenLabs, shown with the speaker's art (see Art below).
- **Clocks and alerts.**  Countdowns, attack alerts, reveals.
- **Ambient idle.**  Something alive but quiet between beats.

**Art.**  No character portraits.  The screen reuses the mech token images already in Foundry, since those get made anyway.  A boss can get a portrait on the rare occasion it earns one.  Everyone else gets a text plate with callsign and class.

AI options:

- **LM Studio on Beast** serves a local OpenAI-compatible API.  It is the candidate for live NPC replies at the table, with no per-use cost.
- **Claude (Max plan) and ChatGPT (Mara, $20 plan)** are chat subscriptions with no API access.  They are prep tools: writing NPCs, briefs, and scripts ahead of the session.
- **Claude API** is the backup if the local model falls short.  Nathan's Max plan includes $100 a month in API credits.
- **Guardrail:** AI output is approved by the GM before it reaches the screen or the speakers.

**AI scope is light.**  This is a strategy mech game, not a visual novel.  OMNISCREEN is a reactive tactical display, and players are not chatting with it.  Most of what it shows comes from scripted reactions to Foundry events:

- Turn and round banners
- Damage and structure alerts
- Heat warnings
- Kill confirms
- Map zone triggers

AI covers short enemy barks only: LM Studio plus a personality sheet per NPC, voiced with ElevenLabs.  By default the barks are rendered ahead of time into a bank per NPC.  Live generation is kept for surprises.

**Proposed boundaries (drafts, not approved yet)**

- **No map.**  The map lives in Foundry on the table screens, and OMNISCREEN never copies it.
- **Player-facing only.**  Anything hidden in Foundry, such as enemy HP or hidden tokens, never shows on the wall unless the GM pushes it.
- **Read-only first.**  v1 only reads from Foundry.  Write-back (allowed by D-006) comes later as tools the GM sets off.

**Proposed roadmap**

1. A static screen on the TV
2. Foundry events reaching the screen
3. Scripted reactions to those events
4. AI barks

## Ideas from the REMNANT table

- **Jolly Roger tracker for Alpha.**  Alpha's Kidd builds a Jolly Roger die from 1 to 6, and it pays off at 3 (Plunder), 5 (Swindle), and 6 (Shiver Timbers).  A small d6 dial on the wall with those three marks gives the whole table something to cheer at as it climbs.  The die resets to 1 when it's spent.  A Skull and Bones flag can show for the rest of the scene once the active is used.  The GM or Alpha's player ticks it by hand.

- **Work-order queue.**  REMNANT sent each player five or six work orders, and every one was dismissed.  A small panel on the wall lists each callsign with OPEN and OVERDUE counts that never go down.  REMNANT wants the ship repaired, and the orders are ordinary repair jobs.  If a player ever actually does one, the count finally goes down and the whole table sees it.  The GM edits the counts by hand.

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
