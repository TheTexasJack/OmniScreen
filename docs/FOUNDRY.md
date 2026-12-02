# Foundry bridge

The bridge lets Foundry feed the Combat HUD.  When it's on, the TV follows Foundry by itself: HP, heat, structure, stress, who has acted, whose turn it is, the round, and conditions.  The control page still works the way it always has, and you can switch the feed off at any time.

Status: built in v0.7.0, waiting on Nathan's dry run.  Read-only: it never changes anything in Foundry.

## How it works, in one paragraph

OMNISCREEN's pages talk to each other inside one browser, and a browser only lets pages talk when they come from the same address.  So the trick is to let Foundry serve OMNISCREEN.  The whole OMNISCREEN folder goes into Foundry's `modules` folder.  Foundry then does two things with it: it runs the small bridge script inside your GM tab, and it serves the control and TV pages at `http://localhost:30000/modules/omniscreen/`.  Now Foundry, the control page, and the TV all share one address, and the bridge can talk to the control page directly.  No server, no internet, no extra programs.

## What the TV gets, and what it never gets

- **Never sent:** a combatant that is hidden in the combat tracker, or whose token is hidden (the eye toggle).  Its name and numbers never leave Foundry.  The mines on SAFE-01 are safe.
- **Sent:** everyone else in the combat tracker.  Enemy numbers go to the control page, and the TV still shows only what the reveal level allows (CONTACT, LOCKED, SCANNED).  A scan snapshot stays a snapshot until you press LIVE or RE-STAMP.
- If you hide a linked enemy's token in the middle of a fight, its card leaves the TV.  Unhide it and the card comes back.

## Install (once, on Beast)

Foundry can be open or closed for this part.  You will type a few lines in the Terminal.  Copy each line, paste it with Ctrl+Shift+V, and press Enter.

1. Open the Terminal (the black square icon in the Mint menu, or Ctrl+Alt+T).
2. Go to Foundry's modules folder:

   ```
   cd ~/.local/share/FoundryVTT/Data/modules
   ```

3. Copy OMNISCREEN into it.  The last word, `omniscreen`, is the folder name, and it has to be exactly that, all lower case:

   ```
   git clone https://github.com/TheTexasJack/OmniScreen.git omniscreen
   ```

   If the Terminal says `git: command not found`, install git first with `sudo apt install git` (it asks for your password), then run the line again.

   **No Terminal?**  Download https://github.com/TheTexasJack/OmniScreen/archive/refs/heads/main.zip, extract it, rename the folder `OmniScreen-main` to `omniscreen`, and move it into `~/.local/share/FoundryVTT/Data/modules`.  The `.local` folder is hidden in the file manager: press Ctrl+H to see it.

4. Start Foundry if it isn't running, and launch the **remnant** world.
5. In Foundry, open **Game Settings** (the gear tab on the right), then **Manage Modules**.  Tick **OMNISCREEN Bridge** and press **Save Module Settings**.  Foundry reloads.

## Every session: open things in this order

The one rule: **Foundry's GM tab, the control page, and the TV window all live in the same browser, at the same address.**  Use `localhost` every time.  `127.0.0.1` or the machine's network address counts as a different address, and the pages won't hear each other.

1. Start Foundry.  If Foundry opens its own app window, leave that window open, because it is the server.  Log out of the GM there (or leave it on the join screen) so it doesn't hold the Gamemaster login.
2. In Firefox (or whichever browser runs OMNISCREEN), go to `http://localhost:30000` and log in as **Gamemaster**.
3. In a new tab in the same browser, open:

   ```
   http://localhost:30000/modules/omniscreen/control.html
   ```

   Bookmark it.  This replaces the GitHub Pages address on Foundry nights.
4. Press **OPEN TV WINDOW** as usual, drag it to the TV, and press F.
5. On the control page, under **Combat HUD**, the line under the FOUNDRY FEED button should say **FOUNDRY: LINKED**.

The control page saves its session separately for each address.  The GitHub Pages copy and the Foundry copy don't share a session, so pick one for the night.

## Test it (dry run checklist)

1. On the SAFE-01 scene in Foundry, put the mechs and pirates in the combat tracker (select the tokens, right-click one, and press the crossed swords on the token menu).  Leave the mines hidden and add one to the tracker anyway, as a test.
2. Press **Begin Combat** in the tracker.
3. On the control page press **LOAD SAFE-01**.  The line should now say how many cards are linked.
4. Look at the **FOUNDRY** picker on each card in the Units list.  Each one should name the Foundry token it follows.  Fix any that are wrong by picking the right token.  Pick **NONE** for a card you want to run by hand.  The hidden mine must not be in any picker.
5. Change The Goat's HP on Deez's sheet in Foundry.  The TV should follow within a few seconds.
6. Activate a mech in the tracker.  Its card on the TV lights up white and says ACTIVE.  When its activation is spent, it shows ACTED.
7. Put a condition on a mech in Foundry (Lock On, Slowed, Shredded).  The chip shows on its card.
8. Hide the Assault's token.  Its card leaves the TV.  Unhide it and it comes back.
9. Close the Foundry tab.  Within ten seconds the control page says FOUNDRY: LOST, and the TV keeps the last numbers.  Everything still works by hand.

## How the cards link

Each card on the control page has a FOUNDRY picker:

- **AUTO** (the start): the card links itself to the first good match by name the next time Foundry talks.  Party cards look for their mech's name (Drake, Deez, Orange, Blue) and enemy cards look for their class (Assault, Mirage, Seeder T1 or T2).  The names live in `js/roster.js` under `foundry`.
- **NONE (by hand):** Foundry never touches this card.
- **A token's name:** the card follows that token.  Player mechs stay linked across scenes.

A linked card takes from Foundry: HP, heat, structure, stress, their maximums, ACTED, the active turn, DESTROYED (defeated in the tracker), the round, and conditions.  You still own reveal levels, LOCK ON, PANOPTICON, LIVE, intel, field overrides, and MITOSIS.  If you change a linked card's numbers by hand, Foundry puts its own numbers back within a few seconds, so set the card to NONE first.

**Blue** may not link by itself, since Nathan's Foundry mech names were not known when this was built.  Pick it in the picker once and it stays.

## Switching it off

- **One card:** set its picker to NONE.
- **Everything:** press **FOUNDRY FEED: ON** to turn it OFF.  The board stays as it is and everything is by hand again.
- **No Foundry at all:** use the GitHub Pages address, exactly like before.

## Updating

When OMNISCREEN changes:

```
cd ~/.local/share/FoundryVTT/Data/modules/omniscreen
git pull
```

Then press F5 in the Foundry tab.  The control page shows UPDATE READY on its own, and the TV follows.  (If you used the ZIP, download and replace the folder instead.)

## Moving to the laptop

The module lives in Foundry's Data folder, so copying the Data folder to the laptop copies the bridge too.  Same steps on the laptop: Foundry GM, control page, and TV window, all in one browser, at `http://localhost:30000`.

## For developers

- `module.json` at the repo root makes the whole repo a Foundry module with the id `omniscreen`.  `tools/stamp.js` keeps its version equal to `OMS.VERSION`.
- `foundry/bridge.js` runs in the GM's Foundry tab only.  It posts `{ type: 'foundry', data: snapshot }` on the `omniscreen` BroadcastChannel after any combat, actor, token, or effect change, and whenever the control page asks with `foundry?` (every `foundry.pingMs`).
- `js/foundry-feed.js` merges a snapshot into `state.combat` on the control page.  The TV still hears only the control page.
- Lancer data paths (system 3.1.3): `actor.system.hp`, `heat`, `structure`, `stress` as `{ value, max }`; `combatant.system.activations`; status ids in `actor.statuses`.  The id to chip map is `foundryConditions` in `js/content.js`.
