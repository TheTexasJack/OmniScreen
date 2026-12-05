# BOOTY OR BUST! actor art brief (v0.1, 2026-12-04)

For Nathan and Mara.  This lists the drawings each contestant ("actor") needs, the rules that let them drop straight into the show, and prompts ready to paste.

**Status: draft.**  Run the pilot first (one actor, two images).  The rest of the cast waits until Nathan likes the pilot on screen.

## The short version

| | Per actor | Pilot (one actor) |
| --- | --- | --- |
| Poses | 12 | 6 |
| Frames per pose | 1 | 1 |
| Pose sheets | 2 (six poses each) | 1 (sheet A) |
| Close-up portraits | 2 | 1 (DOOM) |
| Images to make | 4 | 2 |

Launch cast: 8 actors, so 32 images in all.

## How the show uses the art

- **Pose to pose.**  Each pose is one drawing.  The code does the moving: hops, spins, squash, shake, flips, and speed lines.  Mara draws no in-between frames and no walk cycles.  Image generators drift between frames, and that drift shows up as jitter.  Strong single poses are what they do best, and held poses with snap changes are how anime comedy moves anyway.
- **Small most of the time, huge now and then.**  In a wide shot an actor stands about 170 px tall on a 1080p TV.  The snap zooms and replays go in more than three times closer, so draw as large as the image allows.
- **Portraits are the punchlines.**  A portrait is a full-detail still.  DOOM is the freeze frame face.  HERO goes on the contestant intro card and the results card.
- **The code flips the art.**  A pose can be mirrored to face left or to make a flail look frantic.  That is why letters and numbers are banned from the costume.

## Rules for every image

1. **Chibi build.**  About 2.5 heads tall.  Big head, big face, short limbs, clear hands and feet.
2. **Thick dark navy outline** (`#170b2e`), even weight.  Flat bright colors with one shadow tone at most.  No gradients, textures, glow, or soft shading.
3. **Anime comedy faces.**  Go big: white circle eyes, gaping mouths, sweat drops, spiral eyes.  Sweat drops and tears stay touching the head or very close to it.
4. **Facing right** in three-quarter view (the DOOM portrait looks at the viewer).
5. **Transparent background.**  A real one: a gray checkerboard painted into the picture does not count.  If transparency fails, use flat solid magenta (`#ff00ff`) and keep magenta and pink off the character.
6. **Only the character.**  No ground, floor shadow, loose props, motion lines, sparkles, text, letters, numbers, borders, grid lines, or labels.  The code adds every effect.
7. **Same character every time.**  Same costume, colors, and build in every pose and every image.  Attach the approved sheet A as the reference when making the other three images.
8. **Original designs.**  No characters, logos, or costumes from an existing show, game, or book.
9. **Keep the file as it comes.**  Save the PNG that Mara makes.  No screenshots and no JPEG, because both destroy the transparent background.

## Pose sheets

One landscape image per sheet, as large as Mara can make it (1536 x 1024 or bigger).  Six full-body figures in a grid, 3 across and 2 down.  One figure per cell, centered, with clear empty space all around it.  Nothing touches or overlaps a neighbor.  The head is the same size in all six, so a jumping or falling figure is never shrunk to fit.

The figures can sit loosely in their cells.  The slicer finds each one by the empty space around it.

### Sheet A: core poses

| # | Pose | What to draw |
| --- | --- | --- |
| 1 | READY | Standing tall, fists up like a boxer, cocky grin, weight on both feet |
| 2 | HOP | Mid-jump, knees tucked up, both arms thrown overhead, mouth open, thrilled |
| 3 | LAND | Deep crouch on landing, knees bent, arms out wide for balance, teeth gritted |
| 4 | TEETER | Losing balance on one foot, leaning back, arms windmilling, eyes wide, sweat drops |
| 5 | FALL | Falling feet first, arms and legs spread wide and flailing, screaming, eyes as huge white circles |
| 6 | CHEER | Both fists pumped overhead, eyes squeezed shut with joy, huge open smile |

Top row is 1, 2, 3.  Bottom row is 4, 5, 6.

### Sheet B: extended poses

| # | Pose | What to draw |
| --- | --- | --- |
| 7 | RUN A | Sprinting, body leaning far forward, left leg forward, right arm forward |
| 8 | RUN B | The same sprint on the other stride: right leg forward, left arm forward |
| 9 | SNEAK | Exaggerated tiptoe, hunched over, one finger to the lips |
| 10 | PULL | Leaning far back with heels dug in, both hands gripping an unseen rope out front, teeth clenched |
| 11 | SMACKED | Just hit hard and sent flying, spread-eagle, face squashed, spiral dizzy eyes, tongue out |
| 12 | LIMP | Hanging limp as if held up by the back of the collar, arms and legs dangling, blank dead-eyed stare |

Top row is 7, 8, 9.  Bottom row is 10, 11, 12.

### Which game needs which pose

| Game | Poses |
| --- | --- |
| Hull Hopper | READY, HOP, LAND, TEETER, FALL, CHEER, LIMP (drifting away) |
| Asteroid Alley | RUN, HOP, SMACKED, CHEER |
| Pick Your Airlock | RUN, LIMP (sucked out), FALL, CHEER |
| Magboot Malfunction | SNEAK (careful steps), TEETER, LIMP, FALL |
| Don't Wake the Captain | SNEAK, RUN, SMACKED |
| Feed the Void Kraken | RUN, HOP, LIMP (grabbed), CHEER |
| Tractor Beam Tussle | PULL, SMACKED, CHEER |
| Walk the Plank | SNEAK, TEETER, FALL, CHEER |

Sheet A covers all of Hull Hopper except the drift, which borrows HOP until sheet B exists.

## Portraits

One square image each, as large as Mara can make it.  Head and shoulders.  Same outline and flat colors as the sheets.  These are the two images where extra detail in the face is welcome.

| Portrait | What to draw | Where it shows |
| --- | --- | --- |
| DOOM | The face fills the frame and looks straight at the viewer.  This is the instant the pirate knows the fall is coming: eyes huge, pupils tiny, mouth stretched wide, sweat pouring | The freeze frame, beside the red circle |
| HERO | Three-quarter view, chin up, smug grin, thumb pointing at their own chest | The contestant intro card and the results card |

## The cast

Eight actors for launch.  They must be easy to tell apart at a glance from across a room, so give each one a different body shape and one loud signature item.

These are suggestions.  Nathan decides the cast.

| Actor | Build | Signature |
| --- | --- | --- |
| Leaky Pete | Tall and skinny | Cracked bubble helmet held together with tape |
| Scurvy Dave | Barrel chest on tiny legs | Red bandana and a gap-toothed grin |
| Soggy Bill | The smallest of the crew | Tricorn hat three sizes too big, always dripping |
| Mad Mags | Wiry | Tall orange mohawk and welding goggles |
| Gutrot Gus | Round as a ball | Green in the face, one hand on the belly |
| Tin-Ear Tina | Stocky old salt | Gray braid and a brass ear trumpet |
| One-Boot Greg | Lanky | One heavy magboot, one bare foot |
| Half-Tank Hattie | Wide shoulders | Giant air tank on her back, gauge at half |

Guest stars come later, one game at a time: the Captain, the Void Kraken, and a title card for the hosts.  They are outside this brief.

## Prompts to paste

Replace the CHARACTER line each time.  Everything else stays the same for every actor.

### Prompt 1: pose sheet A

```
Draw a character pose sheet for a 2D animated comedy game show.

CHARACTER: [describe the actor: build, costume, colors, signature item, personality]

LAYOUT: One landscape image, as large as you can make it.  Six full-body drawings of the SAME character in a grid, 3 across and 2 down.  One figure per cell, centered, with clear empty space around every figure.  Nothing touches or overlaps.  Keep the head the same size in all six figures.

TOP ROW, left to right:
1. READY: standing tall, fists up like a boxer, cocky grin, weight on both feet.
2. HOP: mid-jump, knees tucked up, both arms thrown overhead, mouth open, thrilled.
3. LAND: deep crouch on landing, knees bent, arms out wide for balance, teeth gritted.

BOTTOM ROW, left to right:
4. TEETER: losing balance on one foot, leaning back, arms windmilling, eyes wide, sweat drops touching the head.
5. FALL: falling feet first, arms and legs spread wide and flailing, screaming, eyes as huge white circles.
6. CHEER: both fists pumped overhead, eyes squeezed shut with joy, huge open smile.

STYLE: Chibi, about 2.5 heads tall.  Big head, big expressive face, short limbs, clear hands and feet.  Thick dark navy outline of even weight.  Flat bright colors with one shadow tone at most.  No gradients, no textures, no glow.  Exaggerated anime comedy expressions.  Every figure faces right in three-quarter view.  Same costume and colors in all six.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: ground, floor shadows, loose props, motion lines, sparkles, text, letters, numbers, borders, grid lines, or labels.  Original design only.
```

### Prompt 2: DOOM portrait

Attach the approved sheet A.

```
Use the attached pose sheet as the character reference.  Draw one close-up portrait of the same character in the same style.

SHOT: One square image, as large as you can make it.  Head and shoulders.  The face fills most of the frame and looks straight at the viewer.

MOMENT: The instant this pirate realizes the fall is coming.  Eyes huge with tiny pupils, mouth stretched wide, sweat pouring down the face.

STYLE: The same thick dark navy outline and flat bright colors as the sheet.  Extra detail in the face is welcome.  Same costume and colors.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: motion lines, sparkles, text, letters, numbers, or borders.
```

### Prompt 3: pose sheet B

Attach the approved sheet A.

```
Use the attached pose sheet as the character reference.  Draw a second pose sheet of the same character in the same style, with the same layout rules: one landscape image as large as you can make it, six full-body figures in a grid, 3 across and 2 down, clear empty space around every figure, nothing touching, the head the same size in all six, every figure facing right in three-quarter view.

TOP ROW, left to right:
1. RUN A: sprinting, body leaning far forward, left leg forward, right arm forward.
2. RUN B: the same sprint on the other stride, right leg forward, left arm forward.
3. SNEAK: exaggerated tiptoe, hunched over, one finger to the lips.

BOTTOM ROW, left to right:
4. PULL: leaning far back with heels dug in, both hands gripping an unseen rope out front, teeth clenched.  Do not draw the rope.
5. SMACKED: just hit hard and sent flying, spread-eagle, face squashed, spiral dizzy eyes, tongue out.
6. LIMP: hanging limp as if held up by the back of the collar, arms and legs dangling, blank dead-eyed stare.  Do not draw whatever holds them.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: ground, floor shadows, loose props, motion lines, sparkles, text, letters, numbers, borders, grid lines, or labels.
```

### Prompt 4: HERO portrait

Attach the approved sheet A.

```
Use the attached pose sheet as the character reference.  Draw one close-up portrait of the same character in the same style.

SHOT: One square image, as large as you can make it.  Head and shoulders in three-quarter view, facing right.

MOMENT: Pure swagger before the run.  Chin up, smug grin, one thumb pointing at their own chest.

STYLE: The same thick dark navy outline and flat bright colors as the sheet.  Extra detail in the face is welcome.  Same costume and colors.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: motion lines, sparkles, text, letters, numbers, or borders.
```

## Check before sending

- Six figures on a sheet, all the same character.
- Nothing touches a neighbor.
- The background is truly transparent, or flat magenta.
- Everyone faces right.
- No text, numbers, ground, or shadows on the floor.
- The head is the same size in every pose.

One wrong pose is fine.  Say which cell it is and Claude can skip it, or Mara can redo that one figure on its own.

## Handing the art over

Name the files `<actor>-sheet-a.png`, `<actor>-sheet-b.png`, `<actor>-doom.png`, and `<actor>-hero.png`, for example `leaky-pete-sheet-a.png`.  Upload them to the BOOTY OR BUST! project thread.

Claude then cuts each sheet into poses, scales the poses to match, lines up the feet, and adds the actor to the show.  The cut poses will live in `assets/booty/actors/`.
