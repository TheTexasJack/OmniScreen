/* OMNISCREEN Adventure idler: the words.  R.O.C.K. takes every quest in town and finishes only the
   ones a rock can do.  Numbers live in js/config.js (adventure).  The town is drawn in js/adventure-display.js.

   A quest:
     t     title                      at    location id (see places)
     tier  1 simple, 2 hard, 3 epic   ok    'win', 'fail', a class id (wins only as that class), or a chance 0..1
     (sure wins come up only winShare of the time, see js/config.js, so most quests fail)
     tr    what R.O.C.K. tries, one line per step (epics have three)
     win / lose   the outcome line     yay / boo   what the quest giver says (optional; generic lines fill in)
   Prose rules apply: no em dashes, two spaces after a period. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.ADVENTURE = {
    town: 'MOSSBOTTOM',
    tag: 'ADVENTURE',
    hero: 'R.O.C.K.',
    dayWord: 'DAY',
    nightWord: 'NIGHT',
    tierWords: ['QUEST', 'HARD QUEST', 'EPIC QUEST'],
    fromWord: 'FROM',
    labels: {
      level: 'LEVEL', xp: 'XP', gold: 'GOLD',
      accepted: 'QUESTS ACCEPTED', done: 'COMPLETED', failed: 'FAILED', rate: 'SUCCESS RATE',
      now: 'CURRENT QUEST', log: 'QUEST LOG', none: 'Looking for work',
      inventory: 'INVENTORY', companions: 'COMPANIONS', journal: 'JOURNAL', riding: 'RIDING', unknown: '?',
      items: 'ITEMS', abilities: 'ABILITIES', record: 'QUEST RECORD', character: 'CHARACTER',
      latest: 'Newest find:', visiting: 'STOPPING BY', empty: 'Nothing yet.  Give it time.'
    },
    stats: [
      { id: 'might', label: 'MIGHT' },
      { id: 'mind', label: 'MIND' },
      { id: 'sneak', label: 'SNEAK' },
      { id: 'rockness', label: 'ROCKNESS' },
      { id: 'moss', label: 'MOSS' }
    ],

    // Each run rolls one.  main = the stat that grows fastest.  start = starting stats.
    classes: [
      { id: 'wizard', name: 'WIZARD', main: 'mind', start: { might: 1, mind: 8, sneak: 2, rockness: 20, moss: 0 },
        flavor: ['Casts STONE SKIN.  Already on.', 'Casts LEVITATE.  Was already floating.', 'Casts MAGIC MISSILE.  Is the missile.',
          'Reads the spellbook.  Upside down.', 'Summons a familiar.  It is a pebble.', 'Casts DETECT ROCK.  Found one.',
          'Waves a wand.  Nobody can tell where.', 'Speaks the word of power.  Silently.'] },
      { id: 'barbarian', name: 'BARBARIAN', main: 'might', start: { might: 9, mind: 1, sneak: 1, rockness: 20, moss: 0 },
        flavor: ['RAGES!  Nothing happens.', 'RAGES LOUDER.  Still nothing.', 'Flexes.  Nothing flexes.',
          'Lets out a mighty war cry.  Silently.', 'CHARGES!  At one inch per minute.', 'Grunts.  It was the wind.',
          'Bites his shield.  Has no shield.  Has no mouth.', 'Enters a berserker trance.  Looks the same.'] },
      { id: 'thief', name: 'THIEF', main: 'sneak', start: { might: 2, mind: 2, sneak: 8, rockness: 20, moss: 0 },
        flavor: ['Hides in plain sight.  It works.', 'Sneaks.  Looks exactly like standing still.', 'Picks a pocket.  Cannot hold it.',
          'Blends into a pile of rocks.', 'Backstab!  From the front.', 'Checks for traps.  Is the trap.',
          'Moves silently.  Moves at all?  Unclear.', 'Casing the joint.  Has been here for an hour.'] }
    ],

    // Places in town.  The quest giver who lives there speaks for that place.
    places: {
      board: { name: 'QUEST BOARD' },
      tavern: { name: 'THE SOGGY BOOT', giver: 'Grizzle the barkeep' },
      smith: { name: 'ANVIL AND DAUGHTERS', giver: 'Brannoc the smith' },
      tower: { name: 'VEY TOWER', giver: 'Madame Vey' },
      farm: { name: 'HOBB FARM', giver: 'Farmer Hobb' },
      graveyard: { name: 'OLD BARROW', giver: 'Sister Ashlow' },
      bakery: { name: 'CRUMB AND CRUST', giver: 'Baker Tilly' },
      pond: { name: 'MUDLARK POND', giver: 'Fisher Nell' },
      cave: { name: 'GOBLIN HOLE', giver: 'Ranger Fennick' },
      hall: { name: 'TOWN HALL', giver: 'Mayor Pumbleton' },
      mill: { name: 'CREEK MILL', giver: 'Miller Oda' },
      gate: { name: 'EAST GATE', giver: 'Captain Bramm' },
      well: { name: 'THE WELL', giver: 'Old Wren' },
      pip: { name: 'PIP HOUSE', giver: 'Little Pip' }
    },

    quests: [
      // ---------- Tier 1: simple ----------
      { t: 'Rescue the cat from the tree', at: 'pip', tier: 1, ok: 'fail', tr: ['ROCK stares up at the cat.  The cat stares down at ROCK.'], lose: 'Hours pass.  Nobody blinks.  The cat wins.', boo: 'You did not even TRY to climb!' },
      { t: 'Hold the tavern door open', at: 'tavern', tier: 1, ok: 'win', tr: ['ROCK parks himself in the doorway.'], win: 'The door stays open all night.  Flawless victory.', yay: 'Best doorstop I ever hired!' },
      { t: 'Be a paperweight for the Mayor', at: 'hall', tier: 1, ok: 'win', tr: ['ROCK settles onto a stack of tax forms.'], win: 'Not one form blows away.  The Mayor weeps with joy.', yay: 'Finally, a staff member who stays put!' },
      { t: 'Dam the creek before the flood', at: 'mill', tier: 1, ok: 'win', tr: ['ROCK wades into the creek and stops.'], win: 'The water piles up behind him.  Flood averted by one stubborn rock.', yay: 'The mill is saved!' },
      { t: 'Deliver a love letter to the baker', at: 'bakery', tier: 1, ok: 'fail', tr: ['ROCK looks at the letter.  ROCK has no hands.'], lose: 'The letter is still on the quest board.  So is the heartbreak.', boo: 'Was there a letter?  Was there EVER a letter?' },
      { t: 'Fetch a bucket of water from the well', at: 'well', tier: 1, ok: 'fail', tr: ['ROCK floats over the well and looks down.'], lose: 'No bucket.  No hands.  No water.', boo: 'I am parched, you lump!' },
      { t: 'Anchor the fishing boat', at: 'pond', tier: 1, ok: 'win', tr: ['ROCK is tied to a rope and tossed in.'], win: 'The boat does not drift an inch.  Perfect anchor.', yay: 'Heavier than my last anchor, and better company!' },
      { t: 'Win the pie eating contest', at: 'bakery', tier: 1, ok: 'fail', tr: ['ROCK approaches the pie table with purpose.'], lose: 'ROCK did not eat a single pie.  He did sit on one.', boo: 'That was a BLUE RIBBON pie!' },
      { t: 'Guard the graveyard tonight', at: 'graveyard', tier: 1, ok: 'win', tr: ['ROCK takes his post among the headstones.'], win: 'He watches the graves all night.  He never flinches.  Ever.', yay: 'Not one grave robber.  Bless you, stone child.' },
      { t: 'Make Mortimer the ghost laugh', at: 'graveyard', tier: 1, ok: 'fail', tr: ['ROCK tells his best joke.  It is silence.'], lose: 'Mortimer sighs a cold sigh.  Tough crowd.', boo: 'Even the dead want their money back.' },
      { t: 'Weigh down the scarecrow in the storm', at: 'farm', tier: 1, ok: 'win', tr: ['ROCK sits on the scarecrow\'s boots.'], win: 'The storm howls.  The scarecrow stays.  Crops saved.', yay: 'You are the best farmhand I never paid!' },
      { t: 'Sharpen the town\'s swords', at: 'smith', tier: 1, ok: 'win', tr: ['Brannoc drags a blade across ROCK.'], win: 'ROCK is a natural whetstone.  Every blade sings.', yay: 'Sharpest batch in forty years!' },
      { t: 'Pump the forge bellows', at: 'smith', tier: 1, ok: 'fail', tr: ['ROCK leans on the bellows.  Then keeps leaning.'], lose: 'One puff of air.  Just the one.  The forge goes out.', boo: 'My forge is COLD, you gravel brain!' },
      { t: 'Find the Mayor\'s lost spectacles', at: 'hall', tier: 1, ok: 'fail', tr: ['ROCK searches the hall by not moving.'], lose: 'ROCK is sitting on the spectacles.  He does not get up.', boo: 'I can SEE the frames poking out from under you!' },
      { t: 'Herd the sheep into the pen', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK rolls toward the flock.'], lose: 'The sheep herd ROCK into the pen instead.', boo: 'Now I have to herd YOU out!' },
      { t: 'Hide from the tax collector', at: 'tavern', tier: 1, ok: 'thief', tr: ['The tax collector walks in.  ROCK holds very still.'], win: 'The tax collector walks right past.  Just a rock.  Taxes dodged.', lose: 'The tax collector writes down: one rock, taxable.', yay: 'You saw nothing.  I saw nothing.  Free drinks.', boo: 'Now HE owes taxes too, somehow.' },
      { t: 'Win the arm wrestling contest', at: 'tavern', tier: 1, ok: 'fail', tr: ['ROCK takes his seat at the table.'], lose: 'ROCK has no arms.  Forfeit.', boo: 'Who signed up the ROCK?' },
      { t: 'Stop the runaway cart', at: 'gate', tier: 1, ok: 'win', tr: ['A cart thunders down the road straight at ROCK.'], win: 'The cart hits ROCK.  The cart stops.  ROCK does not notice.', yay: 'Now that is a road block!' },
      { t: 'Be the anvil while the anvil is fixed', at: 'smith', tier: 1, ok: 'win', tr: ['ROCK takes the anvil\'s place.'], win: 'Brannoc hammers on ROCK all day.  Not a scratch.', yay: 'Good as iron.  Better, honestly.' },
      { t: 'Teach the children to read', at: 'pip', tier: 1, ok: 'fail', tr: ['ROCK sits in front of the class.'], lose: 'The children learn nothing.  Except patience.', boo: 'I still can\'t read and now I\'m BORED!' },
      { t: 'Sing at the tavern', at: 'tavern', tier: 1, ok: 'fail', tr: ['ROCK takes the stage.  The crowd hushes.'], lose: 'Four hours of silence.  Two people clap.', boo: 'That was my best night of stage time GONE!' },
      { t: 'Sit still for the town portrait', at: 'hall', tier: 1, ok: 'win', tr: ['The painter sets up.  ROCK sits.'], win: 'Best subject the painter ever had.  Not one fidget.', yay: 'It\'s going in the Great Hall!' },
      { t: 'Skip across the pond for luck', at: 'pond', tier: 1, ok: 'win', tr: ['Little Pip winds up and throws.'], win: 'Seven skips!  A new Mossbottom record.', yay: 'SEVEN!  Did you SEE that?' },
      { t: 'Crack walnuts for the harvest feast', at: 'bakery', tier: 1, ok: 'win', tr: ['ROCK is dropped on a pile of walnuts.  Then again.'], win: 'Three hundred walnuts.  Every single one cracked.', yay: 'Walnut bread for the WHOLE town!' },
      { t: 'Turn the millstone for a day', at: 'mill', tier: 1, ok: 'win', tr: ['ROCK is rolled onto the grain.'], win: 'ROCK is a millstone for a day.  Flour for everyone.', yay: 'Smoothest grind this side of the creek!' },
      { t: 'Chase the rats out of the cellar', at: 'tavern', tier: 1, ok: 'fail', tr: ['ROCK goes down into the cellar.'], lose: 'The rats now live under ROCK.  Rent free.', boo: 'They have a LANDLORD now!' },
      { t: 'Chop the firewood', at: 'smith', tier: 1, ok: 'fail', tr: ['ROCK sits next to the woodpile.'], lose: 'The wood remains unchopped.  ROCK remains a rock.', boo: 'I gave you the GOOD axe!' },
      { t: 'Return the overdue library books', at: 'well', tier: 1, ok: 'fail', tr: ['A stack of books is placed on ROCK.'], lose: 'ROCK is now part of the library.  The books are still overdue.', boo: 'The fine is now SIX gold!' },
      { t: 'Dig a fresh grave', at: 'graveyard', tier: 1, ok: 'fail', tr: ['ROCK stands over the plot.'], lose: 'No shovel.  No hands.  No grave.  Very respectful, though.', boo: 'Mister Abernathy is STILL WAITING!' },
      { t: 'Mark a fallen hero\'s grave', at: 'graveyard', tier: 1, ok: 'win', tr: ['ROCK takes his place at the head of the grave.'], win: 'ROCK becomes the headstone.  It is beautiful.', yay: 'He would have wanted a rock this solid.' },
      { t: 'Be the counterweight on the drawbridge', at: 'gate', tier: 1, ok: 'win', tr: ['ROCK hops into the counterweight basket.'], win: 'The bridge rises like a dream.', yay: 'Smoothest lift in years!' },
      { t: 'Babysit the twins', at: 'pip', tier: 1, ok: 'win', tr: ['The twins see ROCK.  The twins climb ROCK.'], win: 'Six hours of climbing.  Best day of their lives.', yay: 'They are ASLEEP.  You are a miracle!' },
      { t: 'Be the Mayor\'s alibi', at: 'hall', tier: 1, ok: 'win', tr: ['A guard asks ROCK where the Mayor was last night.'], win: 'ROCK says nothing.  Alibi airtight.', yay: 'Loyal AND quiet.  Promotion!' },
      { t: 'Scare the crows off the corn', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK stands in the corn and looks scary.'], lose: 'The crows hold a town meeting on top of ROCK.', boo: 'They elected a CHAIRMAN on you!' },
      { t: 'Spread the town gossip', at: 'well', tier: 1, ok: 'fail', tr: ['Old Wren whispers everything to ROCK.'], lose: 'ROCK knows every secret in Mossbottom.  ROCK tells no one.', boo: 'What good is a secret nobody SPREADS?' },
      { t: 'Throw the first stone at the festival', at: 'hall', tier: 1, ok: 'win', tr: ['The Mayor looks around for a stone.'], win: 'ROCK is the first stone.  The crowd goes wild.', yay: 'Tradition upheld!' },
      { t: 'Walk the drunk home', at: 'tavern', tier: 1, ok: 'fail', tr: ['The drunk leans on ROCK for support.'], lose: 'The drunk uses ROCK as a pillow.  Neither goes home.', boo: 'Now I have TWO things snoring in my doorway!' },
      { t: 'Find a mysterious rock for a spell', at: 'tower', tier: 1, ok: 'win', tr: ['Madame Vey needs one mysterious rock.'], win: 'ROCK hands himself in.  Very mysterious.', yay: 'Oh, you ARE a mysterious one.' },
      { t: 'Find the missing sheep', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK searches the hills.'], lose: 'ROCK found a rock.  It was not a sheep.', boo: 'Dolly is OUT THERE somewhere!' },
      { t: 'Water the crops', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK sits in the field, hopefully.'], lose: 'The crops are dry.  ROCK is also dry.', boo: 'My turnips are CRYING!' },
      { t: 'Bake the morning bread', at: 'bakery', tier: 1, ok: 'fail', tr: ['ROCK climbs into the oven for an hour.'], lose: 'He comes out as a hotter rock.  No bread.', boo: 'That oven was PREHEATED for bread!' },
      { t: 'Model for the new hammer test', at: 'smith', tier: 1, ok: 'win', tr: ['Brannoc swings the new hammer at ROCK.'], win: 'Hammer tested.  Hammer broken.  ROCK fine.', yay: 'Back to the forge.  Again!' },
      { t: 'Be a statue for the festival', at: 'hall', tier: 1, ok: 'win', tr: ['ROCK is placed on a pedestal in the square.'], win: 'Three hundred people admire him.  He accepts it.', yay: 'The tourists LOVE it!' },
      { t: 'Light the lamps at dusk', at: 'gate', tier: 1, ok: 'fail', tr: ['ROCK goes to the first lamp post.'], lose: 'He looks at it for a while.  It remains unlit.', boo: 'It\'s DARK, you boulder!' },
      { t: 'Keep the ducks off the bread', at: 'pond', tier: 1, ok: 'fail', tr: ['ROCK guards the bread.'], lose: 'The ducks eat the bread off of ROCK.  He was the plate.', boo: 'You were a TABLE for them!' },
      { t: 'Stand guard at the east gate', at: 'gate', tier: 1, ok: 'win', tr: ['ROCK takes his post.'], win: 'Nobody gets in.  Nobody even tries.', yay: 'Best recruit since the gate itself!' },
      { t: 'Clean the chimney', at: 'tavern', tier: 1, ok: 'fail', tr: ['ROCK is lifted onto the roof.'], lose: 'He blocks the chimney.  The tavern fills with smoke.', boo: 'My eyes!  My HAM!' },
      { t: 'Hold down the picnic blanket', at: 'pond', tier: 1, ok: 'win', tr: ['A breeze picks up.  ROCK sits on the corner.'], win: 'The blanket stays.  The picnic is saved.', yay: 'Have a sandwich.  Oh.  Right.' },
      { t: 'Pick apples for the cider', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK sits under the apple tree and waits for gravity.'], lose: 'Gravity works.  The apples land on ROCK and roll away.', boo: 'BRUISED!  Every last one!' },
      { t: 'Deliver the morning mail', at: 'well', tier: 1, ok: 'fail', tr: ['The mailbag is hung on ROCK.'], lose: 'The mail is delivered to ROCK.  He keeps it.', boo: 'My pension check is IN there!' },
      { t: 'Catch the greased pig', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK squares up with the pig.'], lose: 'The pig runs circles around ROCK for an hour.  For fun.', boo: 'He\'s TAUNTING you now!' },
      { t: 'Shoe the Mayor\'s horse', at: 'smith', tier: 1, ok: 'fail', tr: ['ROCK and the horse are left alone together.'], lose: 'The horse looks at ROCK.  ROCK looks at the horse.  The horse leaves.', boo: 'Where did the HORSE go?' },
      { t: 'Paint the garden fence', at: 'pip', tier: 1, ok: 'fail', tr: ['ROCK leans against the fence, brush nearby.'], lose: 'One board is now ROCK colored.  The rest are not.', boo: 'Mum is going to KILL me!' },
      { t: 'Find the lost puppy', at: 'pip', tier: 1, ok: 'fail', tr: ['ROCK searches the lanes.'], lose: 'The puppy finds ROCK first and naps on him.  Nobody goes home.', boo: 'You were supposed to BRING him!' },
      { t: 'Catch fish for supper', at: 'pond', tier: 1, ok: 'fail', tr: ['ROCK sits on the dock.'], lose: 'The fish swim up to look at him.  None get caught.', boo: 'They were LAUGHING at you!' },
      { t: 'Read the ancient scroll', at: 'tower', tier: 1, ok: 'fail', tr: ['ROCK studies the scroll intently.'], lose: 'Six hours later the scroll is still rolled up.', boo: 'You have to OPEN it, dear.' },
      { t: 'Fix the leaky roof', at: 'tavern', tier: 1, ok: 'fail', tr: ['ROCK is placed right under the leak.'], lose: 'The leak goes around him.  Now there are two leaks.', boo: 'My stew is SOUP now!' },
      { t: 'Tune the bard\'s lute', at: 'tavern', tier: 1, ok: 'fail', tr: ['The lute is propped against ROCK.'], lose: 'Every string now plays the same note.  Rock music.', boo: 'The bard is CRYING in the back!' },
      { t: 'Help Old Wren across the square', at: 'well', tier: 1, ok: 'fail', tr: ['ROCK offers his arm.  He has no arm.'], lose: 'Old Wren arrives first.  She waits for ROCK.  He arrives tomorrow.', boo: 'I\'m NINETY, and I beat you!' },
      { t: 'Plant the turnips', at: 'farm', tier: 1, ok: 'fail', tr: ['ROCK is carried out to the turnip rows.'], lose: 'ROCK is planted instead.  Nothing grows.  Yet.', boo: 'That is NOT a turnip!' },
      { t: 'Ring the festival bell', at: 'hall', tier: 1, ok: 'fail', tr: ['ROCK is hoisted to the bell tower.'], lose: 'He sits next to the bell all day.  It does not ring.', boo: 'The festival started in SILENCE!' },
      { t: 'Win the staring contest', at: 'tavern', tier: 1, ok: 'win', tr: ['ROCK and the champion lock eyes.'], win: 'ROCK has no eyelids.  Undefeated.', yay: 'Nobody beats the Boulder!' },

      // ---------- Tier 2: hard ----------
      { t: 'Slay the goblin in the cave', at: 'cave', tier: 2, ok: 'fail', tr: ['ROCK rolls into the Goblin Hole.'], lose: 'ROCK and the goblin reach an understanding.  Neither moves.', boo: 'He\'s still in there, eating MY lunch!' },
      { t: 'Be thrown at the goblin', at: 'cave', tier: 2, ok: 'win', tr: ['Ranger Fennick picks up ROCK.  Aims.  Throws.'], win: 'Critical hit!  The goblin files a complaint.', yay: 'Best throwing rock I ever had!' },
      { t: 'Enchant the well to grant wishes', at: 'well', tier: 2, ok: 'wizard', tr: ['ROCK hovers over the well and hums ominously.'], win: 'Coins thrown in the well now bounce back out.  Technically a wish.', lose: 'The well is now slightly heavier.  That is all.', yay: 'I wished for my coin back and GOT IT!', boo: 'The well is no more magic than you are.' },
      { t: 'Fetch the spellbook from the tower roof', at: 'tower', tier: 2, ok: 'wizard', tr: ['ROCK looks up at the roof.  Way up.'], win: 'ROCK levitates to the roof and sits on the book until it falls down.', lose: 'ROCK floats up one foot and stops.  Good effort.', yay: 'My grimoire!  Only slightly crushed!', boo: 'The pigeons are reading it NOW.' },
      { t: 'Steal the Mayor\'s pie from the sill', at: 'hall', tier: 2, ok: 'fail', tr: ['ROCK creeps up to the windowsill.'], lose: 'ROCK replaces the pie with himself.  The Mayor tries to eat around him.', boo: 'I lost a TOOTH, Pip!' },
      { t: 'Escort the merchant to the next town', at: 'gate', tier: 2, ok: 'fail', tr: ['The merchant sets off down the road with ROCK.'], lose: 'ROCK escorts him three feet.  The merchant leaves without him.', boo: 'Bandits took EVERYTHING but the cart!' },
      { t: 'Rescue the stolen pig from the goblins', at: 'cave', tier: 2, ok: 'fail', tr: ['ROCK enters the goblin camp.'], lose: 'The goblins use ROCK to hold down the pig pen.  Pig still stolen.', boo: 'You HELPED them?' },
      { t: 'Negotiate peace with the goblins', at: 'cave', tier: 2, ok: 0.3, tr: ['ROCK sits between the goblins and the town guard.'], win: 'His silence is taken as wisdom.  A treaty is signed.', lose: 'He says nothing for an hour.  Both sides declare war again.', yay: 'Peace!  Somehow!', boo: 'They threw a SPEAR at me this time!' },
      { t: 'Prove you are a real hero', at: 'gate', tier: 2, ok: 'fail', tr: ['Captain Bramm asks for proof of heroism.'], lose: 'ROCK presents no evidence.  He presents himself.', boo: 'A rock is NOT a credential!' },
      { t: 'Duel the town champion', at: 'gate', tier: 2, ok: 0.5, tr: ['The champion raises her sword.  ROCK raises nothing.'], win: 'She swings.  The sword breaks.  ROCK wins by doing nothing.', lose: 'She kicks ROCK into the moat.  He floats there, unbothered.', yay: 'Undefeated and unbothered!', boo: 'That was embarrassing for EVERYONE.' },
      { t: 'Pick the lock on the old sea chest', at: 'pond', tier: 2, ok: 'thief', tr: ['ROCK studies the lock.'], win: 'ROCK sits on the chest until it gives up.  It pops open.', lose: 'ROCK sits on the chest.  The chest is fine with this.', yay: 'Grandpa\'s old boots!  Treasure!', boo: 'Now it\'s locked AND sat on.' },
      { t: 'Pickpocket the goblin king', at: 'cave', tier: 2, ok: 'thief', tr: ['ROCK slips into the throne room unseen.'], win: 'The goblin king uses ROCK as a footstool and drops his purse.  Got it!', lose: 'The goblin king uses ROCK as a footstool.  For a week.', yay: 'His crown jewels!  Well, his crown pebbles.', boo: 'He\'s still got the key, isn\'t he.' },
      { t: 'Cast fireball at the training dummy', at: 'tower', tier: 2, ok: 'wizard', tr: ['ROCK readies his most powerful spell.'], win: 'ROCK is the ball.  He is briefly on fire.  Dummy destroyed.', lose: 'ROCK is the ball.  He is not on fire.  Dummy mildly bruised.', yay: 'Unorthodox.  Effective.  Ten points.', boo: 'That was a regular throw with extra steps.' },
      { t: 'Brew a healing potion', at: 'tower', tier: 2, ok: 'fail', tr: ['ROCK is placed next to the cauldron.'], lose: 'He falls in.  The potion is now mostly rock.', boo: 'Rock soup heals NOTHING!' },
      { t: 'Rage through the goblin camp', at: 'cave', tier: 2, ok: 'barbarian', tr: ['ROCK lets loose a terrible fury.'], win: 'He rages.  Nothing moves.  The goblins panic anyway and flee.', lose: 'The goblins watch him for a while.  They make popcorn.', yay: 'They ran from a ROCK!', boo: 'They\'re selling TICKETS now.' },
      { t: 'Intimidate the loan shark', at: 'tavern', tier: 2, ok: 'barbarian', tr: ['ROCK stares down the loan shark.'], win: 'The stare lasts three days.  The loan shark forgives every debt.', lose: 'The loan shark puts ROCK down as collateral.', yay: 'I\'m DEBT FREE!', boo: 'Now YOU owe him money!' },
      { t: 'Hatch the dragon egg', at: 'tower', tier: 2, ok: 0.2, tr: ['ROCK sits on the egg.  For a day.  For two.'], win: 'It hatches!  It is a smaller rock.  ROCK is a father.', lose: 'The egg turns out to be another rock.  They become friends.', yay: 'It has his EYES!', boo: 'Do you know what dragon eggs COST?' },
      { t: 'Count the gold in the town vault', at: 'hall', tier: 2, ok: 'fail', tr: ['ROCK is locked in the vault to count.'], lose: 'He counts to zero.  Repeatedly.', boo: 'You were in there for a WEEK!' },
      { t: 'Win the Mossbottom bake-off', at: 'bakery', tier: 2, ok: 'fail', tr: ['ROCK enters himself in the bake-off.'], lose: 'Judges note: crunchy.  Very crunchy.  Last place.', boo: 'Judge Pell CHIPPED A TOOTH!' },
      { t: 'Retrieve the ring from the pond bottom', at: 'pond', tier: 2, ok: 'fail', tr: ['ROCK floats out over the water.'], lose: 'ROCK floats.  The ring stays down there.  He refuses to sink on principle.', boo: 'My WEDDING ring, you buoy!' },
      { t: 'Patrol the walls all night', at: 'gate', tier: 2, ok: 'thief', tr: ['ROCK takes the night watch.'], win: 'Bandits creep past a rock and straight into a guard.  All caught.', lose: 'ROCK patrols one square foot of wall.  Very thoroughly.', yay: 'They never saw it coming.  Neither did I.', boo: 'He patrolled a PEBBLE.' },
      { t: 'Break the cursed music box', at: 'tower', tier: 2, ok: 'win', tr: ['The music box plays an awful tune.  ROCK is dropped on it.'], win: 'Silence.  Blessed silence.  Curse broken.', yay: 'I can finally SLEEP!' },
      { t: 'Keep the wedding cake from tipping', at: 'bakery', tier: 2, ok: 'win', tr: ['The seven tier cake begins to lean.  ROCK leans back.'], win: 'The cake holds.  The wedding is perfect.', yay: 'You saved the marriage!' },
      { t: 'Track the wolf to its den', at: 'cave', tier: 2, ok: 'fail', tr: ['ROCK picks up the trail.'], lose: 'The wolf tracks ROCK instead.  It sniffs him and leaves, disappointed.', boo: 'It ate my CHICKENS while you sat there!' },
      { t: 'Question the goblin prisoner', at: 'gate', tier: 2, ok: 'fail', tr: ['ROCK is placed across the table from the goblin.'], lose: 'The goblin confesses to everything.  None of it is useful.', boo: 'He confessed to stealing the MOON.' },
      { t: 'Carry the supplies up the mountain', at: 'gate', tier: 2, ok: 'fail', tr: ['The pack is strapped to ROCK.'], lose: 'ROCK rolls back down the mountain.  The supplies arrive in the creek.', boo: 'That was a MONTH of rations!' },
      { t: 'Run the message to the next village', at: 'gate', tier: 2, ok: 'fail', tr: ['ROCK takes the message and sets off at a run.'], lose: 'It is the slowest run in recorded history.  The message is now a history lesson.', boo: 'The war ENDED while you were walking!' },

      // ---------- Tier 3: epic ----------
      { t: 'Defeat the Lich of the Old Barrow', at: 'graveyard', tier: 3, ok: 'win', tr: ['ROCK descends into the barrow.', 'The Lich casts DEATH.  ROCK was never alive.', 'The Lich casts it again, louder.  Nothing.'], win: 'The Lich gives up and moves to another town.  Barrow cleared!', yay: 'The dead can rest!  So can I!' },
      { t: 'Slay the dragon of Cinder Hill', at: 'gate', tier: 3, ok: 'fail', tr: ['ROCK rolls toward Cinder Hill.', 'The dragon breathes fire for an hour.', 'ROCK is very warm now.'], lose: 'The dragon adds ROCK to its hoard.  He is mailed back a week later.', boo: 'The dragon sent a THANK YOU card.' },
      { t: 'Close the portal to the Shadow Realm', at: 'tower', tier: 3, ok: 'win', tr: ['The sky over the tower tears open.', 'Shadows pour out.  Madame Vey screams.', 'ROCK floats up and wedges himself into the hole.'], win: 'Portal plugged.  The Shadow Realm reports a draft.', yay: 'He\'s a CORK!  A heroic cork!' },
      { t: 'Find the Lost Crown of Mossbottom', at: 'hall', tier: 3, ok: 'fail', tr: ['ROCK searches the ruins.', 'ROCK searches the crypts.', 'ROCK searches the hills.'], lose: 'The crown was on ROCK the whole time.  He will not give it back.', boo: 'He is WEARING it!  Look at him!' },
      { t: 'Unite the five goblin clans', at: 'cave', tier: 3, ok: 'fail', tr: ['ROCK calls a meeting of the clans.', 'Five chiefs arrive.  ROCK says nothing.', 'The chiefs argue over who gets to sit on ROCK.'], lose: 'There are now six goblin clans.', boo: 'How did you make it WORSE?' },
      { t: 'Survive the Trial of a Thousand Blades', at: 'smith', tier: 3, ok: 'win', tr: ['A thousand blades are raised.', 'The first nine hundred break on ROCK.', 'The last ninety nine break on ROCK too.'], win: 'The final blade is a butter knife.  It also breaks.  Trial survived!', yay: 'I have to make a THOUSAND more now!' },
      { t: 'Break the curse on the mill', at: 'mill', tier: 3, ok: 0.4, tr: ['The mill wheel turns backward at midnight.', 'ROCK stands in front of the wheel.', 'The wheel pushes.  ROCK does not.'], win: 'The wheel gives up and turns the right way.  Curse broken!', lose: 'The wheel goes around ROCK.  Still backward.  Now also crooked.', yay: 'The flour is FLOUR again!', boo: 'My bread is coming out as YESTERDAY\'S bread!' },
      { t: 'Win the heart of the Duchess', at: 'hall', tier: 3, ok: 'fail', tr: ['ROCK is presented at court.', 'The Duchess looks at ROCK for a long time.', 'ROCK looks back.'], lose: 'The Duchess prefers a rock with more personality.', boo: 'There goes my royal wedding!' },
      { t: 'Hold the bridge against the troll army', at: 'mill', tier: 3, ok: 'win', tr: ['Three hundred trolls march on the bridge.', 'One rock blocks the bridge.', 'The trolls push.  ROCK does not move.'], win: 'The trolls take the long way around.  Bridge held!', yay: 'Sing it in the tavern for a HUNDRED years!' },
      { t: 'Defeat the Rock Golem', at: 'cave', tier: 3, ok: 'fail', tr: ['The ground shakes.  The Rock Golem rises.', 'ROCK and the Golem lock eyes.', 'Something passes between them.'], lose: 'ROCK and the Golem fall in love.  The wedding is next week.', boo: 'I am NOT officiating that!' },
      { t: 'Recover the Moonstone from the deep well', at: 'well', tier: 3, ok: 'thief', tr: ['ROCK descends into the dark of the well.', 'He finds the Moonstone guarded by an ancient eel.', 'ROCK pretends to be a rock.'], win: 'The eel ignores him.  ROCK leaves with the Moonstone on his back.', lose: 'The eel adopts ROCK.  The Moonstone stays.  So does ROCK, for a while.', yay: 'It GLOWS!  Oh, it glows!', boo: 'The eel wrote ME a letter about you.' },
      { t: 'Stop the avalanche on the north road', at: 'gate', tier: 3, ok: 'win', tr: ['A rumble from the mountain.', 'Ten thousand rocks come down the road.', 'ROCK stands in the way and gives them a look.'], win: 'They stop.  They respect him.  Avalanche averted.', yay: 'He talked them DOWN!' },
      { t: 'Bring rain to end the drought', at: 'farm', tier: 3, ok: 'wizard', tr: ['ROCK climbs the tallest hill.', 'He raises his staff to the sky.  He has no staff.', 'He waits.'], win: 'Rain falls for three days.  Nobody can prove he did it, but nobody can prove he didn\'t.', lose: 'He waits three weeks.  It stays dry.  MOSS does not grow.', yay: 'RAIN!  Blessed RAIN!', boo: 'My corn is now POPCORN!' }
    ],

    // Random events while he walks.  {gold}, {xp}, and stat changes are in the fx field:
    // fx: { gold: n, xp: n, might: n, mind: n, sneak: n, rockness: n, moss: n, mossZero: true }
    events: [
      { t: 'A pigeon lands on ROCK.  ROCK is now a perch.', vis: 'bird', fx: { moss: 1 } },
      { t: 'Little Pip tries to skip ROCK across the pond.  He skips himself back.', vis: 'kid', fx: { xp: 3 } },
      { t: 'ROCK is mistaken for a different rock.  He takes no offense.', fx: { rockness: 1 } },
      { t: 'A bard writes a ballad about ROCK.  It is very short.', fx: { xp: 4 } },
      { t: 'ROCK finds a coin under himself.  He has no idea how long it was there.', vis: 'coin', fx: { gold: 3 } },
      { t: 'A snail passes ROCK.  ROCK lets it.', vis: 'snail', fx: {} },
      { t: 'A family uses ROCK as a picnic table.  They leave a tip.', vis: 'heart', fx: { gold: 4 } },
      { t: 'A traveling geologist offers 40 gold for ROCK.  ROCK declines.', vis: 'heart', fx: { rockness: 1 } },
      { t: 'It rains.  ROCK is wet now.', vis: 'rain', fx: { moss: 2 } },
      { t: 'A villager stubs a toe on ROCK.  It counts as combat.', fx: { xp: 5 } },
      { t: 'A frog sits on ROCK.  They are friends now.', vis: 'frog', fx: {} },
      { t: 'The tax collector assesses ROCK as property.', fx: { gold: -10 } },
      { t: 'A dog marks ROCK as its territory.  Nobody speaks of this.', fx: { rockness: 1 } },
      { t: 'The town drunk apologizes to ROCK for something from last week.', fx: {} },
      { t: 'Someone sits on ROCK for a rest.  Their back feels great.  They tip.', fx: { gold: 3 } },
      { t: 'ROCK is briefly worshipped by a passing cult.', vis: 'heart', fx: { rockness: 1, xp: 3 } },
      { t: 'A wizard casts IDENTIFY on ROCK.  Result: rock.', fx: { mind: 1 } },
      { t: 'ROCK is added to the Mossbottom historic register.', fx: { rockness: 1 } },
      { t: 'A goblin tries to steal ROCK.  The goblin is still trying.', fx: { might: 1 } },
      { t: 'ROCK falls asleep for a while.  Nobody can tell.', fx: { moss: 1 } },
      { t: 'A butterfly lands on ROCK.  This is the best moment of his day.', vis: 'butterfly', fx: {} },
      { t: 'ROCK rolls downhill.  A rolling stone gathers no moss.', fx: { mossZero: true, xp: 2 } },
      { t: 'A child paints a smiley face on ROCK.  Charisma would go up, if he had any.', vis: 'kid', fx: {} },
      { t: 'Someone carves P + L FOREVER into ROCK.  He will carry it forever.', fx: {} },
      { t: 'The kids use ROCK as a goal post.  Final score: 3 to 2.', vis: 'kid', fx: { xp: 2 } },
      { t: 'A sheep leans on ROCK.  Then all the sheep do.', vis: 'sheep', fx: { might: 1 } },
      { t: 'A merchant sells ROCK a pet rock.  Best purchase ever.', fx: { gold: -15 } },
      { t: 'ROCK is weighed at the market.  New personal best!', fx: { might: 1 } },
      { t: 'Thunder cracks overhead.  ROCK does not flinch.', vis: 'rain', fx: { xp: 4 } },
      { t: 'A cat curls up asleep on ROCK.  It is the cat from the tree.', vis: 'cat', fx: {} },
      { t: 'ROCK is nominated for Mayor.  Polls show a landslide.', fx: { rockness: 1 } },
      { t: 'A WANTED poster goes up with ROCK on it.  For loitering.', fx: { sneak: 1 } },
      { t: 'A villager asks ROCK for directions.  He points nowhere.  They thank him.', fx: {} },
      { t: 'Someone tries to lift ROCK.  They pull a muscle.', fx: { might: 1 } },
      { t: 'A squirrel buries a nut under ROCK.  He will guard it with his life.', vis: 'squirrel', fx: {} },
      { t: 'A fortune teller reads ROCK\'s palm.  He has no palm.  She charges anyway.', fx: { gold: -5 } },
      { t: 'ROCK trips a pickpocket by being there.  Reward from the guard!', vis: 'coin', fx: { gold: 8, xp: 4 } },
      { t: 'A crow drops a shiny button on ROCK.  It is a gift.', vis: 'bird', fx: { gold: 1 } },
      { t: 'ROCK gets stuck in a puddle.  He makes it look intentional.', vis: 'rain', fx: { moss: 1 } },
      { t: 'A small boy announces that ROCK is his best friend now.', vis: 'kid', fx: { xp: 2 } },
      { t: 'ROCK is used as a doorstop for a stranger.  Unpaid.  Unbothered.', fx: { rockness: 1 } },
      { t: 'The town crier announces ROCK\'s quest record.  People wince.', fx: {} },
      { t: 'ROCK hums a little tune.  Wait.  That was the well.', fx: {} },
      { t: 'Two knights argue over who gets to stand on ROCK for the speech.', fx: { xp: 3 } },
      { t: 'A sculptor studies ROCK for a statue.  The statue is just a rock.', fx: { rockness: 1 } },
      { t: 'ROCK is rated five stars on the Mossbottom sitting stones guide.', fx: { gold: 2 } }
    ],

    // Rare events (easter eggs).
    rare: [
      { t: 'A tiny R.O.C.K. waddles past the other way.  They nod at each other.', vis: 'minirock', fx: { rockness: 2 } },
      { t: 'A lost mech pilot asks for the nearest hangar.  ROCK points at the sky.', fx: { xp: 6 } },
      { t: 'A very relaxed gnome waves from the tavern porch.', fx: { xp: 4 } },
      { t: 'A seer gazes deep into ROCK\'s future: You will remain a rock.', fx: { mind: 1 } },
      { t: 'The quest board falls over.  ROCK holds it up.  Quest complete?  Nobody is sure.', fx: { xp: 8 } },
      { t: 'A dwarf offers to marry ROCK.  ROCK declines politely.', fx: { rockness: 1 } },
      { t: 'ROCK finds a sword in a stone.  He is the stone.  He keeps it.', vis: 'coin', fx: { might: 2, gold: 20 } },
      { t: 'Somewhere, a dice tower rattles.  ROCK rolls a natural 20 on doing nothing.', fx: { xp: 10 } }
    ],

    // Milestone titles.  The newest one earned shows under his name.  kind: a counter on the run.
    titles: [
      { kind: 'acc', n: 10, title: 'THE EAGER' },
      { kind: 'fail', n: 10, title: 'THE DISAPPOINTING' },
      { kind: 'done', n: 5, title: 'OCCASIONALLY USEFUL' },
      { kind: 'items', n: 2, title: 'THE ACCESSORIZED' },
      { kind: 'acc', n: 50, title: 'THE OVERCOMMITTED' },
      { kind: 'events', n: 20, title: 'LOCAL LANDMARK' },
      { kind: 'fail', n: 50, title: 'THE UNRELIABLE' },
      { kind: 'level', n: 10, title: 'SEASONED PEBBLE' },
      { kind: 'done', n: 20, title: 'LOAD BEARING' },
      { kind: 'moss', n: 25, title: 'THE MOSSY' },
      { kind: 'items', n: 6, title: 'WELL EQUIPPED' },
      { kind: 'acc', n: 150, title: 'SERIAL VOLUNTEER' },
      { kind: 'fail', n: 150, title: 'LEGENDARY LETDOWN' },
      { kind: 'done', n: 50, title: 'PILLAR OF THE COMMUNITY' },
      { kind: 'level', n: 20, title: 'ELDER STONE' }
    ],

    // The gold shop at Anvil and Daughters.  He buys the next one when he can afford it.  Each one shows on him.
    shop: [
      { id: 'eyes', name: 'Googly eyes', price: 40, line: 'ROCK buys googly eyes.  He can see the same as before.' },
      { id: 'flower', name: 'A flower', price: 70, line: 'ROCK buys a flower to wear.  It is the nicest thing about him.' },
      { id: 'cape', name: 'A tiny cape', price: 110, line: 'ROCK buys a tiny cape.  It does not help.  It looks great.' },
      { id: 'monocle', name: 'A monocle', price: 150, line: 'ROCK buys a monocle.  Very distinguished.  Very rock.' },
      { id: 'pebble', name: 'A pet pebble', price: 200, line: 'ROCK adopts a pet pebble.  It joins his companions.  Somehow it keeps up.' },
      { id: 'shield', name: 'A shield', price: 260, line: 'ROCK buys a shield he cannot hold.  It leans on him.' },
      { id: 'sword', name: 'A sword', price: 330, line: 'ROCK buys a sword.  The smith sticks it in him for safekeeping.' },
      { id: 'lantern', name: 'A lantern', price: 420, line: 'ROCK buys a lantern.  He cannot hold it.  It goes in the bag.' },
      { id: 'crown', name: 'A gold crown', price: 700, line: 'ROCK buys a gold crown.  He does not give it back this time either.' }
    ],

    // Loot.  A finished quest always drops one, a failed one sometimes does (consolation prize).
    // at: places that tend to drop it.  rare: only epic quests drop it.
    loot: [
      { id: 'boot', name: 'Soggy Boot', at: ['tavern', 'pond'] },
      { id: 'cheese', name: 'Wheel of Cheese', at: ['tavern', 'bakery', 'farm'] },
      { id: 'tooth', name: 'Goblin Tooth', at: ['cave', 'gate'] },
      { id: 'letter', name: 'Undelivered Letter', at: ['bakery', 'well', 'pip'] },
      { id: 'spectacles', name: 'Cracked Spectacles', at: ['hall', 'well'] },
      { id: 'turnip', name: 'Suspicious Turnip', at: ['farm', 'mill'] },
      { id: 'tail', name: 'Rat Tail', at: ['tavern', 'graveyard'] },
      { id: 'book', name: 'Overdue Book', at: ['tower', 'well', 'pip'] },
      { id: 'spoon', name: 'Bent Spoon', at: ['smith', 'bakery'] },
      { id: 'mushroom', name: 'Mystery Mushroom', at: ['tower', 'graveyard', 'cave'] },
      { id: 'feather', name: 'Pigeon Feather', at: ['hall', 'gate', 'mill'] },
      { id: 'key', name: 'Rusty Key', at: ['smith', 'graveyard', 'hall'] },
      { id: 'button', name: 'Shiny Button', at: ['pip', 'pond', 'tavern'] },
      { id: 'moonstone', name: 'Moonstone Shard', at: [], rare: true }
    ],

    // Companions: critters that ride along or stop by.  Ids match an event's vis, plus the pet pebble from the shop.
    pets: [
      { id: 'bird', name: 'Pigeon' }, { id: 'frog', name: 'Frog' }, { id: 'cat', name: 'The Tree Cat' },
      { id: 'butterfly', name: 'Butterfly' }, { id: 'squirrel', name: 'Squirrel' }, { id: 'snail', name: 'Snail' },
      { id: 'sheep', name: 'Sheep' }, { id: 'kid', name: 'Little Pip' }, { id: 'minirock', name: 'Tiny R.O.C.K.' },
      { id: 'pebble', name: 'Pet Pebble' }
    ],

    // The game around the game: R.O.C.K. is playing an RPG and picked himself as the avatar.
    game: {
      title: 'MOSSBOTTOM',
      sub: 'A HERO RISES (SLOWLY)',
      menu: ['NEW GAME', 'CONTINUE', 'OPTIONS', 'CREDITS'],
      footer: 'PRESS ANY BUTTON.  ANY OF THEM.  PLEASE.',
      steps: { ancestry: 'CHOOSE YOUR ANCESTRY', cls: 'CHOOSE YOUR CLASS', name: 'NAME YOUR HERO', abilities: 'ROLL YOUR ABILITIES', begin: 'BEGIN YOUR ADVENTURE' },
      ancestries: [
        { id: 'human', name: 'HUMAN', desc: 'Versatile.  Ambitious.  Squishy.' },
        { id: 'elf', name: 'ELF', desc: 'Graceful.  Long lived.  Will mention it.' },
        { id: 'dwarf', name: 'DWARF', desc: 'Sturdy and bearded.  Close, but no.' },
        { id: 'halfling', name: 'HALFLING', desc: 'Lucky.  Hungry.  Small.' },
        { id: 'rock', name: 'ROCK', desc: 'Is a rock.' }
      ],
      classDesc: { wizard: 'Bends reality.  Reality bends back.', barbarian: 'Pure rage.  Very slow rage.', thief: 'Unseen, mostly because nobody looks at rocks.' },
      heroName: 'R.O.C.K.',
      maxed: 'MAX',
      stepOf: 'STEP {n} OF {m}',
      chosen: 'CHOSEN',
      keys: ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', '.'],
      end: 'END',
      reroll: 'REROLL',
      accept: 'ACCEPT',
      dice: 'The dice are also rocks.',
      player: 'PLAYER 1'
    },

    // Generic quest giver lines, used when a quest has none of its own.
    angry: ['I\'m telling the guild!', 'One star.  Would not hire again.', 'That was MY quest!', 'You took the advance, didn\'t you?',
      'My grandmother fails faster than that!', 'REFUND!', 'I put that on the board in GOOD FAITH!', 'Useless!  Utterly, solidly useless!',
      'Never again.  Never EVER again.', 'Why do we let him take quests?', 'I hope you get mossy!', 'You are a PEBBLE of a hero!',
      'I want to speak to your adventuring guild!', 'Get off my porch!', 'Every time.  EVERY TIME.'],
    happy: ['Hero of Mossbottom!', 'Worth every coin!', 'Solid work.  Very solid.', 'I\'ll tell everyone!', 'Rock on!',
      'Stone cold legend!', 'You rock!  Literally!', 'Hire that rock again!'],

    // Story lines.  {n} = a number, {lvl} = level, {cls} = class name.
    lines: {
      start: 'R.O.C.K. the {cls} arrives in Mossbottom, looking for work.',
      toBoard: 'ROCK heads for the quest board.',
      accept: 'ROCK accepts every quest on the board.',
      accepted: 'ACCEPTED!',
      heading: 'ROCK sets off for {place}.',
      level: 'LEVEL UP!  ROCK is now level {lvl}.  He feels exactly the same.',
      levelBubble: 'LEVEL {lvl}!',
      rest: 'Night falls.  ROCK spends it at the Soggy Boot.  He is asked to leave at closing.  He does not.',
      dawn: 'Dawn breaks over Mossbottom.  Day {n}.',
      dusk: 'The lamps are lit.  Night falls on Mossbottom.',
      tryXp: 'XP for trying',
      titleLead: 'THE HERO KNOWN AS: ',
      noTitle: 'NO TITLE YET.  GIVE IT TIME.',
      shopHead: 'SHOPPING',
      loot: 'LOOT: {item}',
      petNew: 'NEW COMPANION: {pet}',
      toShop: 'ROCK has gold burning a hole where his pocket would be.  He heads for Anvil and Daughters.',
      bought: 'BOUGHT: {item}',
      title: 'NEW TITLE: {title}',
      win: 'QUEST COMPLETE',
      fail: 'QUEST FAILED'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
