# Assets

Art, icons, and media: where they live and the rules for them.  R.O.C.K. is the mascot (D-004).  Massif Press art is never committed.

| Asset | Where | Notes |
| --- | --- | --- |
| R.O.C.K., pirate tagged | `assets/rock-pirate-tagged.png` | Nathan's Foundry token art, cropped.  Source for the green version |
| R.O.C.K. on the Idle screen | `assets/rock-token-green.png` | The token recolored to the green skin (each shade of grey mapped to a shade of green), 640 px wide |
| PDX backdrops for Alert takeovers | `assets/pdx/pdx-warning.jpg`, `assets/pdx/pdx-flatline.jpg` | Nathan's PDX console art from `reference/remnant/pdx/`, saved as JPEG to load faster |
| Blinkspace pulse | `assets/audio/pulse.mp3` | Nathan's audio.  Made to loop cleanly.  Manual only |
| PDX console backgrounds | `reference/remnant/pdx/` | Nathan's art.  Reference for warning takeovers later |
| REM and RHANT heads | `assets/icons/` | Copies of `reference/remnant/icons/`.  64 x 64 pixel art, scaled with hard pixel edges |
| Dela Gothic One font | `assets/fonts/dela-gothic-one-latin-400-normal.woff2` | The heavy caption font for BOOTY OR BUST!.  SIL Open Font License, license text in `assets/fonts/DelaGothicOne-OFL.txt`.  Latin letters only |
| BOOTY OR BUST! host lines (effort ended 12/5, kept) | `assets/audio/booty/<line>.mp3` | 18 clips for the three hosts: `h` for Hoshino, `d` for D33ZNu75, `m` for Miss Maybelle.  Pre-rendered ElevenLabs speech from stock and designed voices, cut from three takes by `tools/booty-audio.py`.  The takes stay in the project files.  The script order is `booty.script` in `js/config.js` |
| BOOTY OR BUST! actors (effort ended 12/5, kept) | `assets/booty/actors/<actor>.webp` | Cutout puppet art by Mara (ChatGPT), directed by Nathan.  One packed image per actor: twelve heads and the loose body parts.  Made from Mara's two sheets by `tools/slice-actors.py`.  The sheets themselves stay in the project files.  Eleven actors: eight contestants and three hosts.  Brief: [BOOTY-ACTORS.md](BOOTY-ACTORS.md) |
| "powered by lancer" marks | `assets/powered-by-lancer_1.svg` (black, for light backgrounds), `assets/powered-by-lancer_2.svg` (white, for dark backgrounds) | The only Lancer mark allowed under the Third Party License.  Added by Nathan 12/3.  Not on any screen yet |
| Pyric Seed Software brand kit | `brand/pyric-seed/` | Nathan's company brand guide v1.1: logo v1.1 (flaming book with PSS@), Sunset Stripes wordmarks, color tokens, and the TeX Gyre Adventor fonts.  The fonts ship unmodified under the GUST Font License, with `GUST-FONT-LICENSE.txt` and `lppl.txt` beside them in `brand/pyric-seed/fonts/`.  Start at `brand/pyric-seed/README.md`.  Reference only: the GM control credit loads `assets/pyric-seed-wordmark.png` (wordmark only, per the brand rule that logo and wordmark never pair).  The logo lives only in the kit (`brand/pyric-seed/assets/Logos/`) |
