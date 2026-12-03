# How to Update Yourself

This is for the Galaxy Map on the store TV (The Stoned Gnome Lancer Map).  Any GM can update their own table's card from a web browser.  You don't need to install anything.

The live page is here: **https://thetexasjack.github.io/OmniScreen/galaxy.html**.  Open it in a browser on the TV and press **F** for full screen.  It loops forever.

## Change what your card says

1. Go to https://github.com/TheTexasJack/OmniScreen/blob/main/js/galaxy-tables.js and sign in.  You need write access to the repo, so ask Nathan if the pencil icon is missing.
2. Click the **pencil icon** (Edit this file) near the top right of the file.
3. Find your table.  Each one starts with a line like `{ id: 'glasshouse',`.
4. Change only the words **inside the quotes** on these lines:
   - `tagline`: one punchy line, like a movie trailer.
   - `stakes`: one line about what's on the line right now.
   - `lastSession`: one line about what just happened.  Update this one after each session.  To hide it, leave it empty: `lastSession: '',`
5. Click **Commit changes**, then **Commit changes** again in the box that pops up.
6. Wait a few minutes.  The page updates by itself, and a TV that's already showing it picks up the change on its next reload.  To see it right away, press **F5** on the TV.

### Things that break the page

- **Apostrophes.**  Every line is wrapped in single quotes, so an apostrophe inside the words needs a backslash in front of it.  Write `Jarrett\'s`, not `Jarrett's`.
- **Quotes and commas.**  Leave the quote marks at both ends of the line and the comma after the closing quote.
- If the page goes black or stops moving after an edit, open the file again and check the line you changed.  GitHub keeps every old version, so nothing is ever lost.

### Keep it short and spoiler safe

- It has to read from across the store in a few seconds.  Short beats long.
- Both tables watch each other's card, so write only what your players already know.
- No em dashes.  Use a period, a comma, or a colon instead.

## Fill a deployment pip (Glasshouse)

The Glasshouse card has six pips for the six deployments.  In the `glasshouse` table, find this line:

```
progress: { label: 'DEPLOYMENTS', done: 0, total: 6 },
```

Change `done: 0` to the number of deployments finished, like `done: 1`.  Any table can have pips: copy that line into its section and change the label and numbers.

## Make a new video (MP4)

The web page is the main version.  The MP4 is a backup for a TV with no browser or no internet.  After you change the cards, make a fresh video so the backup matches.

This part needs a computer with Node, Playwright (with Chromium), and ffmpeg, plus a copy of the repo.  If that's not you, ask Nathan or Claude to run it.

```
node tools/render-galaxy.js galaxy-map.mp4
```

It records exactly one loop at 1920 x 1080, 30 frames a second, and the video loops cleanly because both ends are black.  It takes around 15 minutes.  Options: `--fps 24`, `--width 1280 --height 720`.

## If it looks choppy

Add `?fps=1` to the end of the address (https://thetexasjack.github.io/OmniScreen/galaxy.html?fps=1).  A small counter in the top left corner shows frames per second and the worst frame.  Around 60 is smooth, and under 30 looks choppy.  The second line lists the worst frame in each part of the loop (title, start, each table, finale), so let it run a full loop and read that line to see where it stutters.

To find the cause, try `?fps=1&lite=1` too.  That stills the small motion on the map (ships, twinkles, gate blinks, breathing borders) and leaves the camera, spin and cards alone.  If the counter jumps a lot higher, that motion is the problem.

**Firefox:**

- Open `about:support` and scroll to **Graphics**.  The **Compositing** line should say `WebRender`.  If it says `WebRender (Software)`, Firefox is drawing everything without the graphics card.
- To turn the graphics card on: Settings, General, Performance, untick "Use recommended performance settings", then tick "Use hardware acceleration when available".  Restart Firefox and check `about:support` again.

**Chrome or Chromium:**

- Settings, System, "Use graphics acceleration when available".
- Open `chrome://gpu`.  Most lines should say "Hardware accelerated".

**Fast monitors and more than one screen:**  The page draws at most 60 frames a second, which is all a TV shows.  To try another cap, add `?maxfps=30` (or `?maxfps=0` for no cap).  On Linux, Firefox times every window to one monitor's refresh rate.  If one screen runs at 240 Hz and the page sits on a 60 Hz screen, it can stutter.  To test that, drag the page to the fast screen and compare.

If the TV computer still can't keep up, play the MP4 instead.

## Where everything else lives

- The words on the cards: `js/galaxy-tables.js` (this is the only file a GM needs).
- Map places, mission spots, and colors: `js/galaxy-data.js`.
- Timing and look (how long each card stays up, zoom, spin): the `galaxy` section of `js/config.js`.
