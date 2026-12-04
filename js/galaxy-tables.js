/* OMNISCREEN Galaxy Map: the words on the store TV.  GMs, this is the file you edit.
   Change a line, save, push.  The TV picks it up on its next reload.

   Rules for every line here:
   - It has to read from across the store in a few seconds.  Short beats long.
   - Both tables watch each other's card, so write nothing a player handout hasn't already shown.
   - No em dashes.  Two spaces after a period.

   Each table:
     id           matches a mission in js/galaxy-data.js (that file holds the map spot and color)
     game, gm     the name on the card, and who runs it
     tagline      one punchy line, the trailer voice
     stakes       one line: what's on the line right now
     lastSession  one line: what just happened.  Update it after each session.  Leave '' to hide it.
     progress     optional pips: { label, done, total }
     crew         reserved for the crew rosters (not shown yet) */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.GALAXY_TABLES = {
    // Opening title card, then the closing beat before the loop starts over.
    // The intro shows the Powered by Lancer mark with this acknowledgement (Nathan's wording).  The footer uses it too.
    title: { legal: 'This map is not an official Lancer product; it is a third party work, and is not affiliated with Massif Press.  The Stoned Gnome Lancer Map is published via the Lancer Third Party License.  Lancer is copyright Massif Press.' },
    finale: { kicker: 'THE STORY SO FAR', game: 'No matter where you go, someone always needs a smack!', tagline: 'Out of the fires of destruction comes two groups, solving the galaxy\'s problems, one mech at a time.' },

    tables: [
      { id: 'halas',
        kicker: 'WHERE IT BEGAN',
        game: 'Halas Academy',
        tagline: 'Destroyed, two class groups set out for answers',
        stakes: 'Both tables started here, at Halas Academy, out near the Cascade Line.',
        lastSession: '' },

      { id: 'errans',
        game: 'Errans Inter Astra',
        gm: 'Nathan',
        // Wording from Nathan, 2026-12-04.
        tagline: 'A lost ship in time appears from the void of space.',
        stakes: 'A pulsing wave echoes through blinkspace.  A massive, capital derelict hangs off Magnus.  Secure it and save the crew.',
        lastSession: 'The Lance boarded the derelict and walked into a pirate ambush, mines and all.',
        crew: [] },

      { id: 'glasshouse',
        game: 'The Glasshouse Protocol',
        gm: 'Jarrett',
        // Wording from Nathan, 2026-12-04 (store feedback).
        tagline: 'Abduction and contracts with no refunds.',
        stakes: 'Halas graduates signed to Mirrorsmoke as the Landsharks, bound for the Dawnline Shore.',
        lastSession: 'The lance investigates a weapons factory, as enemies displace factory workers.',
        progress: { label: 'DEPLOYMENTS', done: 2, total: 6 },
        crew: [] }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
