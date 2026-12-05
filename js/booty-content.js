/* BOOTY OR BUST! words: names, telops, and the announcer's captions.  Numbers live in js/config.js. */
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
    crewCam: 'CREW CAM',
    voidSign: 'VOID',
    start: 'START',
    booty: 'BOOTY',
    bust: 'BUST',
    names: ['SCURVY DAVE', 'LEAKY PETE', 'ONE-BOOT GREG', 'GUTROT GUS', 'RUSTY KARL', 'TIN-EAR TOM',
            'SOGGY BILL', 'MAD MORT', 'BILGE BARRY', 'CRUSTY NED', 'WRONG-WAY RON', 'HALF-TANK HANK'],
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
      moves: { strut: 'THE BOSS STRUT', hop: 'HOP AND LAND', teeter: 'TEETER', fall: 'THE FALL', slow: 'THE FALL, SLOW', win: 'WINNER', drift: 'FLOATING OFF' }
    },
    // What the announcer says, shown as subtitles.  at and to are show seconds.
    captions: [
      { at: 0.1,  to: 3.3,  text: 'Welcome, you beautiful bilge rats, to...' },
      { at: 6.2,  to: 8.3,  text: "Tonight's event..." },
      { at: 8.5,  to: 11.7, text: 'Hop the plates.  Do NOT touch the void!' },
      { at: 12.1, to: 13.8, text: 'Here comes our first contestant.' },
      { at: 14.0, to: 15.5, text: 'Look at that confidence!' },
      { at: 15.7, to: 16.8, text: 'Oh no.' },
      { at: 16.9, to: 18.6, text: 'Oh no no no no...' },
      { at: 20.6, to: 22.4, text: "Let's see that again!" },
      { at: 32.1, to: 34.1, text: 'He made it!  Somebody give that pirate some BOOTY!' },
      { at: 37.1, to: 40.1, text: "And he's gone.  Space is big, folks." },
      { at: 40.6, to: 42.8, text: 'Next time on Booty or Bust...' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
