/* BOOTY OR BUST! words: names, telops, and what the hosts say.  Numbers live in js/config.js. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.BOOTY = {
    show: ['BOOTY', 'OR', 'BUST!'],
    network: 'THE BLACK NEBULA NETWORK PRESENTS',
    eventKicker: "TONIGHT'S EVENT",
    eventName: 'HULL HOPPER',
    rules: ['HOP THE PLATES', 'DO NOT TOUCH THE VOID'],
    topic: 'WHO GETS THE BOOTY?!',
    live: 'LIVE',
    voidSign: 'VOID',
    start: 'START',
    booty: 'BOOTY',
    bust: 'BUST',
    // Spare names, for a contestant with no cutout puppet (the code-drawn pirate).  The cast of eight have their own.
    names: ['RUSTY KARL', 'MAD MORT', 'BILGE BARRY', 'CRUSTY NED', 'WRONG-WAY RON', 'ONE-LUNG LOU'],
    telop: {
      confidence: 'SO CONFIDENT',
      ohno: 'OH NO',
      thisGuy: 'THIS GUY',
      doomed: 'DOOMED',
      bust: 'BUST!!',
      replay: 'REPLAY',
      take: 'TAKE',
      slow: 'SLOW',
      takes: ['WATCH THE FEET', 'GRAVITY: STILL UNDEFEATED', 'AAAAAAAAAA'],
      madeIt: 'HE MADE IT!',
      booty: 'BOOTY!!',
      gone: '...and he is gone.',
      stillGoing: 'STILL GOING',
      results: 'RESULTS',
      nextKicker: 'NEXT TIME',
      nextName: 'ASTEROID ALLEY'
    },
    // The rehearsal page (booty.html?actor=<name>): one actor goes through every move.
    rehearsal: {
      title: 'REHEARSAL',
      wide: 'SHOW SIZE',
      faces: 'EVERY FACE',
      moves: { enter: 'THE ENTRANCE', hop: 'HOP AND LAND', teeter: 'TEETER', fall: 'THE FALL', slow: 'THE FALL, SLOW', win: 'WINNER', drift: 'FLOATING OFF' }
    },
    // The entrances, by the names in `swagger` (js/config.js).
    swaggers: {
      boss: 'THE BOSS STRUT', sprint: 'SPRINT AND LEAP', watch: 'THE WATCH CHECK', march: 'THE SLOW MARCH',
      breakdance: 'THE FLOOR SPIN', popstar: 'THE POP STAR SPIN', charge: 'THE CHARGE', warmup: 'THE WARM-UP'
    },
    // The cast card (booty.html?cast=1): every actor side by side.
    cast: {
      title: 'THE CAST',
      hosts: 'YOUR HOSTS',
      moves: { stand: 'STANDING', wait: 'READY', hop: 'HOPPING', teeter: 'TEETERING', fall: 'FALLING', cheer: 'WINNING', float: 'FLOATING OFF' }
    },
    // The host booth.  name: on the name plate and the subtitles.  job: the small line under the name.
    booth: {
      title: 'THE HOST BOOTH',
      cam: 'BOOTH CAM',
      hosts: {
        hoshino:  { name: 'HOSHINO',       job: 'MASTER OF CEREMONIES' },
        deez:     { name: 'D33ZNU75',      job: 'COLOR COMMENTARY' },
        maybelle: { name: 'MISS MAYBELLE', job: 'TRANSLATION' }
      }
    },
    // What the hosts say, by clip (assets/audio/booty/<line>.mp3).  who: the host.  say: the subtitles, one per cue
    // in `script` (js/config.js).  Hoshino speaks Japanese; his subtitles are what he really says.
    // faces: the two faces the host flips between while talking, mouth shut and mouth open, when the line needs
    // other than the host's usual pair.  react: the faces the other hosts pull while this line plays.
    // hand: what the free hand does during each subtitle: point, shrug, pump, wave, or '' for nothing.
    lines: {
      'h1-welcome':   { who: 'hoshino',  say: ['Here we are again this week!', 'Booty or Bust!'], faces: ['smile', 'laugh'], hand: ['wave', 'pump'] },
      'd1-noidea':    { who: 'deez',     say: ['I have no fucking idea what he just said.', "But he's agreeing with me.", 'Obviously.'], react: { hoshino: 'smile', maybelle: 'side-eye' }, hand: ['shrug', 'point', ''] },
      'm1-deal':      { who: 'maybelle', say: ["Now here's the deal, sugar.", "He said you ain't got the sense God gave a goose.", 'And I speak the language.'], react: { hoshino: 'laugh', deez: 'shocked' }, hand: ['point', '', ''] },
      'h2-event':     { who: 'hoshino',  say: ["Today's event: Hull Hopper!", "Fall and it's over!"], hand: ['point', ''] },
      'd2-rules':     { who: 'deez',     say: ['Hop the plates.', "Don't touch the void.", 'Fuck around, find out.'], hand: ['', 'point', 'shrug'] },
      'm2-pete':      { who: 'maybelle', say: ['First up, Leaky Pete.', 'All hat, no cattle.', "I reckon he couldn't hit the ground if he fell."], hand: ['point', '', 'shrug'] },
      'h3-ohno':      { who: 'hoshino',  say: ['Oh no!  No no no no!'], faces: ['surprised', 'scream'], hand: ['wave'] },
      'd3-fine':      { who: 'deez',     say: ["He's fine.  He's fine!", '...Oh, he is so cooked.'], faces: ['blank', 'shocked'], hand: ['wave', ''] },
      'h4-bust':      { who: 'hoshino',  say: ['BUST!!'], faces: ['scream', 'scream'], hand: ['pump'] },
      'm3-seethere':  { who: 'maybelle', say: ['See there?', 'Plumb missed the ground.', 'Bless his heart.', 'Run it back, slow.', 'I wanna watch gravity whup him twice.'], faces: ['grin', 'laugh'], hand: ['point', '', '', 'point', ''] },
      'h5-madeit':    { who: 'hoshino',  say: ['He did it!', 'Booty acquired!'], faces: ['laugh', 'tears'], hand: ['pump', 'pump'] },
      'd4-letsgo':    { who: 'deez',     say: ["LET'S GOOO!", "That's my boy!", 'Taught him everything he knows.'], faces: ['wink', 'laugh'], hand: ['pump', 'point', ''] },
      'm4-boot':      { who: 'maybelle', say: ["Hon, you couldn't pour water out of a boot with the directions wrote on the heel.", "It's just that simple."], faces: ['unimpressed', 'talk'], hand: ['', 'shrug'] },
      'h6-where':     { who: 'hoshino',  say: ["...Where do you think you're going."], faces: ['deadpan', 'displeased'], hand: ['point'] },
      'm5-yonder':    { who: 'maybelle', say: ['Yonder he goes.'], faces: ['unimpressed', 'talk'], hand: ['point'] },
      'm6-texas':     { who: 'maybelle', say: ["And don't y'all tell me space is big.", 'TEXAS is big.', 'Space is just empty.'], faces: ['glare', 'angry'], hand: ['', 'pump', 'shrug'] },
      'h7-next':      { who: 'hoshino',  say: ['Next time: Asteroid Alley!', 'See you next week!'], hand: ['point', 'wave'] },
      'd5-subscribe': { who: 'deez',     say: ['He said smash that subscribe.', 'Probably.', 'D33Z out.'], hand: ['point', 'shrug', 'wave'] }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
