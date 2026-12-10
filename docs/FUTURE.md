# Future

A living backlog of ideas for OMNISCREEN after REMNANT.  Nathan and Claude add to it as ideas come up, and Claude keeps it sorted.  Every item here is a draft until Nathan approves it.  When an item gets approved and scheduled, it moves to [TASKS.md](TASKS.md) (and to [DESIGNS.md](DESIGNS.md) once it has a design).

Each item has three parts: the idea, why it matters, and its status.

*Started 2026-12-03.  Updated 2026-12-09 (v0.36.0).*

## Campaign packs

**Idea.**  Keep the engine generic and put each campaign in its own "pack."  The engine is everything that works for any campaign: the control page grid, the Foundry bridge, the TV screens, takeovers, NPC chatter, the Adventure idler, and R.O.C.K.  A pack is one folder (for example `campaigns/regulators/`) holding everything that belongs to one campaign:

- Factions and their chatter voices
- Brief and comms text
- Skin and colors
- Idle art
- Special NPC voices (the slot REMNANT fills today)
- The session list

A dropdown on the control page loads a pack.  REMNANT becomes pack number one.

**Why.**  The next campaign starts from a working screen instead of a copy of REMNANT with names swapped by hand.  Pulling REMNANT out of the core code is cheapest now, before more campaign-specific code piles up.

**Status.**  Nathan agreed to this plan for Regulators.  Not scheduled, no code yet.  The Mission Map already uses the pack format (`campaigns/<name>/mission-map.js`).

### Setup checklist for a new campaign

Run the same steps, in order, for every campaign:

1. **Overview.**  The campaign in a page or two.
2. **Fight list.**  Every planned fight, in order.
3. **Fight sheets.**  One per fight: enemies, map idea, the twist, and what winning or losing looks like.
4. **COMP/CON builds.**  Build every NPC there first.  It doubles as the checklist for Foundry.
5. **Foundry world.**  Scenes, actors, tokens, and folders (see [FOUNDRY.md](FOUNDRY.md)).
6. **OMNISCREEN pack.**  Factions, voices, briefs, skin, idle art.
7. **Rehearsal.**  A dry run on the TV before the first session.

**Status.**  Agreed with the pack plan.  Regulators is the first campaign to use it.

### Sharing with other GMs

**Idea.**  Another GM takes the engine, writes their own pack, and never touches the engine code.

**Why.**  Packs are what make the screen useful past Nathan's table.

**Cautions.**

- This repo is public, so every pack in it is public too, spoilers included.  That is fine by Nathan.
- A public pack must follow the Lancer Third Party License: no Massif Press art or text.
- A public pack must not use names lifted from BattleTech or any other licensed setting.  Original names only.

**Status.**  Idea.  Depends on packs existing first.

## Public release (not yet, no date)

**Idea.**  Once other Lancer players see the screen, some will push for a full public release on the Lancer forums.  It is not ready for that.  This started as a personal project for Nathan's table, and any release comes only when Nathan decides.

**Why.**  Writing down what a release needs now means it can be built in along the way.  Then it won't turn into a scramble later.

**Needed before any release.**

- The "powered by lancer" third party mark, used the way the license allows.  The full license text and what it means for us are in [LICENSE-LANCER-TPL.md](LICENSE-LANCER-TPL.md).  The two logo files are in `assets/` (`powered-by-lancer_1.svg` black, `_2.svg` white).
- A full check against the Lancer Third Party License.
- Campaign packs, so the engine ships without REMNANT baked in.
- Other items still to be worked out.

**Maybe, much later.**  A demo on an AI forum, such as a Claude or Claude Code community.  This comes after the future design work and Regulators, if it happens at all.

**Status.**  Idea only.  Nothing to build.

## Next campaign: Regulators

**Idea.**  Nathan's original take on a classic mercenary-company origin story.  It runs after REMNANT ends.

**Why.**  It will be the first campaign set up with the checklist above, and the test of whether packs work.

**Status.**  The overview is done and already uses original names.  The fight list and fight sheets are next, in a planning thread of their own.  No rush while REMNANT runs.  It will be set up as a campaign pack.

**Rule for this file.**  Keep borrowed setting names out of anything committed here.  Use the campaign's own names only.

## Backlog

### Table flow

| Idea | Why | Status |
| --- | --- | --- |
| **Session save and restore** | Pick up exactly where the last session stopped: screen, clocks, chatter, combat state | Backlog |
| **GM hotkeys** | Fire common actions (HOLD, takeovers, next turn) without hunting for buttons mid-fight | Backlog |
| **Offline mode** | The store network can drop.  The screen should keep running without it | Backlog |
| **Break screen** | A clear "back in 10" screen for snack and bathroom breaks | Polish |
| **Recap card** | A short "last time on" card to open a session | Polish |
| **Damage-prompt alerts** | A nudge on the wall when a hit needs a player's reaction or roll | Polish |

### Combat HUD follow-ups

Spotted while building v0.22 to v0.34.  Also listed in [TASKS.md](TASKS.md#noted-follow-ups-not-requested-yet).

| Idea | Why | Status |
| --- | --- | --- |
| **TEMP HP takes damage first** | Lancer's overshield soaks damage before HP.  Today the HP stepper ignores TEMP and the GM steps it down by hand | Idea, not requested |
| **Elevation synced with Foundry** | EL lives only in OMNISCREEN.  Foundry tokens have their own elevation, so the two can drift | Idea, not requested |
| **Labels on the P buttons** | The protocol buttons are bare G, Y, R, OFF.  Nathan's meaning: green available, yellow active, red used | Idea, not requested |

### Downtime and enemy gear

Nathan, 12/10.  Discuss how before building either one.  Both may apply to OMNISHARK too.

| Idea | Why | Status |
| --- | --- | --- |
| **Downtime actions page** | A page the GM can put on the TV that lists the downtime actions players can pick between missions.  All wording is our own, short and plain.  The book's text is wordy and can't be copied, and the rules invite GMs to make their own downtime actions | Idea, discuss first |
| **Enemy equipment** | A way to give each NPC its equipment and mark when an item has been used (charges, limited uses, recharge).  Foundry does this by dragging items onto the NPC, so first check what the Lancer system (3.1.3) stores for NPC items and uses, and whether the bridge can read it.  Today the bridge reads stats and conditions only | Idea, discuss first |
| **NPC equipment reference list** | A list of each NPC class and template and the few items it can take.  Names, stats, and tags are fine under the Lancer Third Party License.  Effect text gets rewritten short in our own words, which also fixes how wordy the book is | Idea.  Goes with enemy equipment |

### Screens and moments

| Idea | Why | Status |
| --- | --- | --- |
| **Scene takeover** | A 90-second motion comic in the style of 90s mech game cutscenes: panel sequences for big story beats | In discussion, not started |
| **Adventure camera zoom** | Zoom the Adventure idler's camera in on R.O.C.K. so he is easy to spot | Built in v0.12.1 (zoom 1.5, see-through, lit at night) |
| **Nested mission maps** | The Mission Map holds one map per campaign today (an image, labeled zones, and a step order in `campaigns/<name>/mission-map.js`).  Nesting would let a step open a child map, for example planet, then region, then site | Idea.  REMNANT doesn't need it.  Build it when a campaign does |
| **Blender parallax scenes** | Hard-surface scenes rendered as Freestyle line art, with render layers used as parallax depth for backgrounds and scene takeovers | Idea.  Needs Claude Code on Beast |

### Sound and voice

| Idea | Why | Status |
| --- | --- | --- |
| **Voiced barks and an SFX bank** | 8 to 10 sound cues for big moments (not one per attack), plus a few voiced barks.  Pre-rendered mp3 files live in the repo.  An API key never goes in this public site.  A later option is a local helper on the laptop that holds the key, the same pattern as LM Studio | Tabled |
| **D33ZNu75 chatter presets** | Autofill presets that make this NPC extra annoying: L33T trash talk, brain-rot slang, chain-mail copypasta.  The draft lines stay in the private project files, not in this repo | Noted only |

### BOOTY OR BUST!

**Ended 2026-12-05.**  Nathan ended this effort and will start over from scratch some day.  The last build (`booty.html`, v0.21.0) stays in the repo as it is, and the art and voices are kept.  The ideas below belong to the ended version.  They are a record only and don't carry over to a restart unless Nathan says so.

| Idea | Why | Status |
| --- | --- | --- |
| **A new cast every loop** | The show plays three of the eight contestants.  Picking a different three on each loop would put all eight entrances on screen over time, and no two loops would match | Idea.  Needs lines that do not name a contestant, or a name clip for each |
| **Riffs on Miss Maybelle** | D33ZNu75 and Hoshino take shots at her, and she wins every exchange.  The cut has two quiet stretches with room for it: about 2.5 seconds before the plate tips, and about 6 seconds while the second contestant runs | Was planned for the next script, ended with the effort |
| **A second outfit for D33ZNu75** | His art came in two outfits.  The spare could be his look for a second game, or a costume change between loops | Idea |
| **Sound effects** | Hops, the bust, the splash into the clouds, and a sting for the stamps, under the hosts' voices | Idea.  Same rule as the voices: pre-rendered files only |
| **From a scripted cut to a real game** | The cut is scripted today: the same three results every loop.  A real game would roll each run, and the hosts would call it from a bank of lines | Idea, ended with the effort |

### Phones, dice, and minigames

From Jarrett's table on 12/8.  These sit after the phone plan in [PLAN-PHONE.md](PLAN-PHONE.md), and most need its local server first.

| Idea | Why | Status |
| --- | --- | --- |
| **Effect icons for every status** | A small icon per status on the HUD, for example fire for Burn | Idea |
| **Bowling-alley crit animations** | A big, silly celebration on a crit, past the simple hurray in the plan | Idea.  Builds on the dice overlay |
| **Three arcade minigames** | Players play on their phones between turns.  Three starters, each with our own spin and our own names: a rock-field shooter, a diving swarm shooter, and maybe a mech lander.  Original games only, never remakes | Idea |
| **Minigame saves and leaderboards** | Saves and a leaderboard per campaign, kept on the laptop and shown on HOLD and Idle | Idea.  Goes with the minigames |
| **High-score trash talk** | An alert on the TV when someone takes a high score | Idea |
| **Minigame table controls** | A GM switch that turns games off, a turn kick that pauses a player's game when their turn comes up, and a "<pilot> is playing ___ in their mech!" alert to the table | Idea.  Goes with the minigames |
| **On-rails mech shooter** | An original on-rails shooter for the phones | Idea |

### Ideas from the REMNANT table

The Jolly Roger tracker and the work-order queue are written up in [DIRECTION.md](DIRECTION.md#ideas-from-the-remnant-table).

### Nathan's machine

| Idea | Why | Status |
| --- | --- | --- |
| **Foundry shortcut in the Mint menu** | Launch Foundry on Beast without the terminal | Backlog |
| **Claude Code on Beast** | "Work hands" for Blender and local helpers.  Follows the Gnomeworks setup when needed (see [ENVIRONMENT.md](ENVIRONMENT.md)) | Not set up |

## How to add to this file

- Put a new idea in the section where it fits, or start a section if none fits.
- Keep each item short: the idea, why, and status.
- Status words: **Idea**, **Proposed**, **Backlog**, **Polish**, **Tabled**, **In discussion**, **Approved** (then move it to TASKS.md).
- No secret campaign plot, no passwords or keys, no Massif Press art or text, and no names from other licensed settings.
