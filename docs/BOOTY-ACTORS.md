# BOOTY OR BUST! actor art brief (v0.3, 2026-12-05)

For Nathan and Mara.  This lists the drawings each contestant ("actor") needs, the rules that let them drop straight into the show, and what the first test taught us.

**Status: the cutout pilot works.**  Leaky Pete is in the show as a paper cutout puppet (v0.20.0).  His rehearsal reel is at `booty.html?actor=leaky-pete`: every move up close, then every face.  The other seven actors wait for Nathan's verdict on Pete.

## The short version

| | Per actor |
| --- | --- |
| Expressions sheet (12 heads) | 1 |
| Parts sheet (the body in loose pieces) | 1 |
| Images to make | 2 |

Launch cast: 8 actors, so 16 images in all.  Leaky Pete's two are done.

The pose sheets and portraits from the first version of this brief are the fallback plan now.  They are kept at the end.

## How the show uses the art

- **Paper cutout puppets.**  Each actor is a set of flat paper parts, and the code moves the parts.  Every part hangs from a hinge on the part above it: the forearm on the upper arm, the upper arm on the shoulder, the boot on the leg.  A puppet can strut, hop, squash on a landing, flail, and turn edge-on like a sheet of paper spinning in the air.  The look is our own.
- **The face is a swap.**  The code changes the whole head to change the face.  That is why the twelve heads must match each other everywhere except the face.
- **One set of parts does every move.**  Mara draws no poses, no walk cycles, and no in-between frames.  A new move is new code, and the art stays the same.
- **Small most of the time, huge now and then.**  In a wide shot Pete stands about 230 px tall on a 1080p TV.  The snap zooms and replays go in more than three times closer.  Draw as large as the image allows.
- **The code flips the paper.**  A spin shows the back of the puppet as a mirror image.  That is why letters and numbers are banned from the costume.
- **The code adds every effect:** the shadow under each piece of paper, motion lines, puffs of cloud, and name tags.

## Rules for every image

1. **Chibi build.**  About 2.5 heads tall.  Big head, big face, short limbs, clear hands and feet.
2. **Thick dark navy outline** (`#170b2e`), even weight.  Flat bright colors with one shadow tone at most.  No gradients, textures, glow, or soft shading.
3. **Anime comedy faces.**  Go big: white circle eyes, gaping mouths, sweat drops, spiral eyes.  Sweat drops and tears stay touching the head or very close to it.
4. **Body front-on, head in three-quarter view.**  The body parts are drawn straight on, like a paper doll laid out on a table.  The head looks toward the viewer's right, the way the course runs.
5. **Transparent background.**  A real one: a gray checkerboard painted into the picture does not count.  If transparency fails, use flat solid magenta (`#ff00ff`) and keep magenta and pink off the character.
6. **Only the character.**  No ground, floor shadow, loose props, motion lines, sparkles, text, letters, numbers, borders, grid lines, or labels.
7. **Same character on both sheets.**  Same costume, colors, and line weight.  Attach the approved expressions sheet as the reference when making the parts sheet.
8. **Original designs.**  No characters, logos, or costumes from an existing show, game, or book.
9. **Keep the file as it comes.**  Save the PNG that Mara makes.  No screenshots and no JPEG, because both destroy the transparent background.
10. **Stay off the edge.**  Leave empty space between every piece and the edge of the image.  A piece that touches the edge arrives cut off.

## The two sheets

### Expressions sheet

One landscape image.  Twelve copies of the same head in a grid, 4 across and 3 down, each with a different face.  Pete's sheet was 1448 x 1086.

- The head, hair, helmet or hat, and collar are the same drawing in all twelve.  Only the face changes.  Tears and sweat may spill onto the helmet.
- Same size and same place in every cell.  Pete's twelve helmets matched within 2 px, and the tool lines up the rest.
- Clear empty space around every head.
- The faces and their order are in "The twelve faces" below.

### Parts sheet

One landscape image.  Every body part as its own loose piece, standing apart from the others.  Pete's sheet was 1672 x 941.

| Part | Pieces | Notes |
| --- | --- | --- |
| Torso | 1 | Shoulders to waist, with the collar the head sits in |
| Hips | 1 | Waist to the tops of the legs, belt included |
| Upper arm | 2, left and right | Shoulder to elbow |
| Forearm | 2 | Elbow to wrist |
| Fist | 2 | With the cuff |
| Open hand | 2 | Fingers spread, with the cuff |
| Leg | 2 | Hip to ankle in one piece |
| Boot | 2 | Side view, toes pointing outward |
| Signature item | 1 or more | Anything that should swing, bounce, or come off.  Pete's is his belt pouch |

That is fifteen pieces for Pete.

- **Round ends.**  The top and bottom of every limb piece end in a round cap, so a turning joint shows no corners.
- **A little extra at the joints.**  Draw the top of each limb a bit longer than what shows, because it tucks under the part above it.
- **Draw each piece the way it hangs** when the actor stands at rest with arms down.
- **All pieces on this sheet at one scale.**  The heads can be drawn at any size on their own sheet: the actor's file sets how big the head is against the body.
- **Clear empty space** between pieces.  The tool finds each piece by the empty space around it.

Pete's two sheets came from Nathan's own prompts to Mara.  Keep using those, with the changes below.

## What the pilot taught us

Worked well, so keep doing it:

- Truly transparent backgrounds on both sheets.
- Plenty of empty space between pieces.  The tool found every piece on its own.
- Left and right pieces drawn separately, so pads and straps sit on the correct side.
- Fists and open hands.  Fists for the strut and the flex, open hands for the flail and the wave.
- Round ends on every limb.
- The pouch as its own piece.  It swings on his belt and flies up when he falls.

Change for the other seven:

1. **Keep every piece off the edge of the image.**  Pete's bottom row of heads ran about 3 px off the bottom of the sheet.  The tool trims all twelve heads at the same line so they still match, and a trim that small can't be seen.  A bigger miss would show.
2. **One head style.**  The head on Pete's parts sheet was drawn in a different style from the twelve expression heads, so the show leaves it out.  Skip the head on the parts sheet, or keep it only as a guide to how big the head is against the body.
3. **One pair of legs.**  Pete's parts sheet had two pairs of padded leg pieces of different lengths.  The show uses the longer pair as one-piece legs, and the shorter pair is unused.  One piece from hip to ankle is all this show needs.  For a knee that bends, draw a plain thigh and a shin with the knee pad.
4. **Forearms the right way up.**  Pete's came with the wrist cuff on top.  The tool can turn a piece, so this one is minor.

## The twelve faces

Reading order: left to right, top row first.  Every actor uses the same twelve in the same order, so one set of acting works for the whole cast.

| # | Face | Where the show uses it |
| --- | --- | --- |
| 1 | Smug | Standing ready, the strut, after the flex |
| 2 | Excited | Hopping, the twirl, the first moment of floating off |
| 3 | Angry | The flex |
| 4 | Side-eye | A look at the camera mid strut, and the calm part of floating away |
| 5 | Surprised | Losing balance |
| 6 | Scream | The last wobble and the fall.  This is the freeze frame face |
| 7 | Dizzy | The results card after a fall |
| 8 | Stunned | The plate starts to tip, and the moment the float stops being fun |
| 9 | Laugh | Winning, and the results card after a win |
| 10 | Furious | Spare for now.  Good for the tussle games |
| 11 | Cry | Drifting away for good, and the results card after it |
| 12 | Sick | Spare for now.  Good for the spinning games |

An actor can trade a face for one that suits them better, as long as the slot still fits its job.  Gutrot Gus might be a little green in all twelve.

## Entrances (added 2026-12-05)

Nathan's idea: every contestant comes on with a different swagger, so the laughs start before the run does.  The same parts do all of them, so an entrance needs no new art.  Each one lasts about five seconds.

| Entrance | What happens | Suggested actor |
| --- | --- | --- |
| Boss strut | Chest out, arms swinging wide, big rocking steps, a side-eye at the camera.  At the mark: a paper twirl and a flex | Leaky Pete (built) |
| Sprint and leap | No entrance at all.  Runs on at full speed and jumps straight for the first plate | Scurvy Dave |
| Watch check | Walks on, stops, stares at one wrist for far too long, looks at the camera, carries on | Soggy Bill |
| Slow march | A slow pallbearer march, shoulders dipping in time, the tank carried high | Half-Tank Hattie |
| Breakdance | Drops to the floor, spins on the back, freezes on one hand | Mad Mags |
| Pop star spin | Glides in backward, spins on the spot, pops up on the toes, points at the sky | One-Boot Greg |
| The charge | Stomps in angry, fists pounding, yells at the camera | Tin-Ear Tina |
| Warm-up | Stretches for far too long, touches the toes, shadow boxes, pulls something | Gutrot Gus |

The pairings are suggestions.  Nathan decides who gets which.

The boss strut is built and shows in the rehearsal reel.  The show cut has no room for it yet: it joins the cut when the timing is redone for the host voices.

Art notes: a signature item that should move on its own needs to be its own piece (Hattie's tank, Tina's ear trumpet).  A wristwatch drawn on one cuff would help the watch check.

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

Guest stars come later, one game at a time: the Captain and the Void Kraken.  They are outside this brief.

Each actor's file says how tall the actor stands, so the builds can differ.  Pete stands 200 against 150 for the code-drawn pirates.

## The host booth (added 2026-12-05)

The show has three hosts.  They are heard in every game, so they are drawn small and simple: one cutout bust each (head and shoulders, hands where a face needs them), with four faces.

Where the hosts show:

- **The corner bubble.**  Variety shows keep the hosts in a small window in the corner, reacting to the footage.  Ours shows the bust of whoever is talking.  With three voices and one of them in Japanese, the face tells the room who is speaking.
- **The intro card.**  All three behind a beat-up commentary desk.

Size: a bust is about 240 px across in the corner bubble and up to 500 px tall on the intro card.  Draw as large as the image allows.

All three are original characters.  Their voices are stock or designed voices, and none of them is a real person or a character from another show.  The looks below are suggestions, and Nathan decides.

| Host | Who they are | Look (suggestion) | Four faces |
| --- | --- | --- | --- |
| Hoshino | The MC.  Speaks only Japanese, fast and loud.  The one professional in the booth | A dapper pirate in a sequin jacket and bow tie, slick hair, one gold tooth, a hand mic | 1. Announcer shout, mouth huge.  2. Horror, hands on cheeks.  3. Deadpan side-eye, mid sigh.  4. Pure joy, fist up |
| D33ZNu75 | The pirate boss from REMNANT, here as a loud co-host.  Swears, understands nothing, and is sure the MC agrees with him | Nathan sets his look, since he comes from the campaign.  A streamer headset is the one thing to add | 1. Cocky smirk.  2. Blank confusion.  3. Hype scream.  4. Sulking, arms crossed |
| Miss Maybelle | A Texas woman who takes no guff.  Mad that anything is bigger than Texas.  She wins every exchange | Big hair under a wide cattleman hat with a skull pin, bolo tie, bandana, arms crossed | 1. Unimpressed, one eyebrow up.  2. Smug grin, eyes shut.  3. Hopping mad, jabbing a finger.  4. Sweet fake smile |

The rules for every image above apply here too: thick navy outline, flat colors, transparent background, three-quarter view facing right, and no text or numbers.  The code adds name tags, question marks, and sweat drops.

Images to make: four.  One sheet per host, and one desk.

- **Host sheet.**  One square image.  The same bust four times in a grid, 2 across and 2 down, one face each, with clear empty space around every bust.  The head is the same size in all four.
- **The desk.**  One wide image of a beat-up commentary desk seen from the front: three mismatched microphones, hull plate patches, tape, and scorch marks.  No characters and no text.  Transparent background.

When the hosts come as cutout parts, the same notes as the actors apply: one bust layer per host, plus the four faces as swaps.

Pilot: one host sheet.  Miss Maybelle is a good first pick, because her four faces are the furthest apart.

### Prompt 5: host sheet

```
Draw a character expression sheet for a 2D animated comedy game show.

CHARACTER: [describe the host: build, costume, colors, signature item, personality]

LAYOUT: One square image, as large as you can make it.  Four head-and-shoulders busts of the SAME character in a grid, 2 across and 2 down.  One bust per cell, centered, with clear empty space around every bust.  Nothing touches or overlaps.  Keep the head the same size in all four.

FACES, left to right, top row then bottom row:
1. [face 1]
2. [face 2]
3. [face 3]
4. [face 4]

STYLE: Chibi proportions with a big head and a big expressive face.  Thick dark navy outline of even weight.  Flat bright colors with one shadow tone at most.  No gradients, no textures, no glow.  Exaggerated anime comedy expressions.  Three-quarter view facing right.  Same costume and colors in all four.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: furniture, loose props, motion lines, sparkles, text, letters, numbers, borders, grid lines, or labels.  Original design only.
```

## Check before sending

- Twelve heads on the expressions sheet, and the same head every time.
- Both lefts and both rights on the parts sheet, with fists and open hands.
- Nothing touches a neighbor or the edge of the image.
- The background is truly transparent, or flat magenta.
- No text, numbers, ground, or shadows.

One wrong piece is fine.  Say which one it is and Claude can leave it out, or Mara can redo that one piece on its own.

## Handing the art over

Name the files `<actor>-expressions.png` and `<actor>-parts.png`, for example `scurvy-dave-parts.png`.  Upload them to the BOOTY OR BUST! project thread.  Host files are `<host>-faces.png` (for example `maybelle-faces.png`) and `host-desk.png`.

What happens next:

1. Claude writes the actor's file, `tools/actors/<actor>.json`: which piece is which part, and where each part hinges, as points read off the sheet.
2. `python3 tools/slice-actors.py <actor> <folder with the sheets>` finds the pieces, lines up the twelve heads, packs everything into one image (`assets/booty/actors/<actor>.webp`), and writes the hinge points the show reads.
3. The rehearsal reel, `booty.html?actor=<actor>`, runs the new actor through every move and every face.
4. A line in `js/config.js` puts the actor into a run.

Mara's sheets stay in the project files.  Only the packed image goes into this repo.

## Fallback: pose sheets and portraits (the earlier plan)

This was the plan before the cutout puppets: twelve drawn poses and two portraits per actor, with the code moving whole drawings.  It stays here for the record.  The portraits could still be added to a cutout actor later, for a bigger punchline on the freeze frame.

- **Pose to pose.**  Each pose is one drawing.  The code does the moving: hops, spins, squash, shake, flips, and speed lines.
- **Portraits are the punchlines.**  A portrait is a full-detail still.  DOOM is the freeze frame face.  HERO goes on the contestant intro card and the results card.
- In this plan every figure faces right in three-quarter view (the DOOM portrait looks at the viewer), and the same character rules apply.

### Pose sheets

One landscape image per sheet, as large as Mara can make it (1536 x 1024 or bigger).  Six full-body figures in a grid, 3 across and 2 down.  One figure per cell, centered, with clear empty space all around it.  Nothing touches or overlaps a neighbor.  The head is the same size in all six, so a jumping or falling figure is never shrunk to fit.

The figures can sit loosely in their cells.  The slicer finds each one by the empty space around it.

#### Sheet A: core poses

| # | Pose | What to draw |
| --- | --- | --- |
| 1 | READY | Standing tall, fists up like a boxer, cocky grin, weight on both feet |
| 2 | HOP | Mid-jump, knees tucked up, both arms thrown overhead, mouth open, thrilled |
| 3 | LAND | Deep crouch on landing, knees bent, arms out wide for balance, teeth gritted |
| 4 | TEETER | Losing balance on one foot, leaning back, arms windmilling, eyes wide, sweat drops |
| 5 | FALL | Falling feet first, arms and legs spread wide and flailing, screaming, eyes as huge white circles |
| 6 | CHEER | Both fists pumped overhead, eyes squeezed shut with joy, huge open smile |

Top row is 1, 2, 3.  Bottom row is 4, 5, 6.

#### Sheet B: extended poses

| # | Pose | What to draw |
| --- | --- | --- |
| 7 | RUN A | Sprinting, body leaning far forward, left leg forward, right arm forward |
| 8 | RUN B | The same sprint on the other stride: right leg forward, left arm forward |
| 9 | SNEAK | Exaggerated tiptoe, hunched over, one finger to the lips |
| 10 | PULL | Leaning far back with heels dug in, both hands gripping an unseen rope out front, teeth clenched |
| 11 | SMACKED | Just hit hard and sent flying, spread-eagle, face squashed, spiral dizzy eyes, tongue out |
| 12 | LIMP | Hanging limp as if held up by the back of the collar, arms and legs dangling, blank dead-eyed stare |

Top row is 7, 8, 9.  Bottom row is 10, 11, 12.

#### Which game needs which pose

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

### Portraits

One square image each, as large as Mara can make it.  Head and shoulders.  Same outline and flat colors as the sheets.  These are the two images where extra detail in the face is welcome.

| Portrait | What to draw | Where it shows |
| --- | --- | --- |
| DOOM | The face fills the frame and looks straight at the viewer.  This is the instant the pirate knows the fall is coming: eyes huge, pupils tiny, mouth stretched wide, sweat pouring | The freeze frame, beside the red circle |
| HERO | Three-quarter view, chin up, smug grin, thumb pointing at their own chest | The contestant intro card and the results card |

### Prompts to paste

Replace the CHARACTER line each time.  Everything else stays the same for every actor.

#### Prompt 1: pose sheet A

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

#### Prompt 2: DOOM portrait

Attach the approved sheet A.

```
Use the attached pose sheet as the character reference.  Draw one close-up portrait of the same character in the same style.

SHOT: One square image, as large as you can make it.  Head and shoulders.  The face fills most of the frame and looks straight at the viewer.

MOMENT: The instant this pirate realizes the fall is coming.  Eyes huge with tiny pupils, mouth stretched wide, sweat pouring down the face.

STYLE: The same thick dark navy outline and flat bright colors as the sheet.  Extra detail in the face is welcome.  Same costume and colors.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: motion lines, sparkles, text, letters, numbers, or borders.
```

#### Prompt 3: pose sheet B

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

#### Prompt 4: HERO portrait

Attach the approved sheet A.

```
Use the attached pose sheet as the character reference.  Draw one close-up portrait of the same character in the same style.

SHOT: One square image, as large as you can make it.  Head and shoulders in three-quarter view, facing right.

MOMENT: Pure swagger before the run.  Chin up, smug grin, one thumb pointing at their own chest.

STYLE: The same thick dark navy outline and flat bright colors as the sheet.  Extra detail in the face is welcome.  Same costume and colors.

BACKGROUND: Transparent.  If you cannot make it truly transparent, use flat solid magenta #FF00FF and keep magenta and pink off the character.

DO NOT DRAW: motion lines, sparkles, text, letters, numbers, or borders.
```

### Check before sending a pose sheet

- Six figures on a sheet, all the same character.
- Nothing touches a neighbor.
- The background is truly transparent, or flat magenta.
- Everyone faces right.
- No text, numbers, ground, or shadows on the floor.
- The head is the same size in every pose.

Name the files `<actor>-sheet-a.png`, `<actor>-sheet-b.png`, `<actor>-doom.png`, and `<actor>-hero.png`.
