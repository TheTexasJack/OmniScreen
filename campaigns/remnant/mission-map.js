/* REMNANT mission map: Proxima Prime, the two ships docked nose to nose.
   Pack data for the Mission Map screen (js/missionmap-display.js).  Format: docs/ARCHITECTURE.md, Mission map.
   All x and y are pixels on the art (1373 by 457), measured from its top-left corner.
   The art is Nathan's own line art (reference/remnant/Proxima_Prime-Line.png), turned into masks by tools/holo-art.py.
   Zone names are the player-safe names from the scan atlas.  No encounter content goes here: name the place, never what waits in it. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};
  OMS.MISSION_MAPS = OMS.MISSION_MAPS || [];

  OMS.MISSION_MAPS.push({
    id: 'remnant',
    title: 'PROXIMA PRIME',
    tag: 'SHIPBOARD POSITION // NOT TO SCALE',
    art: { lines: 'campaigns/remnant/proxima-prime-lines.png', hull: 'campaigns/remnant/proxima-prime-hull.png', w: 1373, h: 457 },

    // Hull name tags: a bracket over x1..x2, drawn at y.
    hulls: [
      { label: 'PCV-L DEIMOS', x1: 12, x2: 400, y: 196 },
      { label: 'PCV-EN PROXIMA', x1: 410, x2: 1366, y: 6 }
    ],

    // Places on the ship.  A box on the art (x, y, w, h).  side: where its label sits, above or below the ship.
    zones: [
      { id: 'd03', code: 'D-03', name: 'RESEARCH BAY', x: 19, y: 242, w: 180, h: 85, side: 'top' },
      { id: 'd02', code: 'D-02', name: 'WEAPONS ACCESS', x: 199, y: 222, w: 110, h: 120, side: 'bottom' },
      { id: 'd04', code: 'D-04', name: 'SECURE SYSTEMS', x: 249, y: 342, w: 80, h: 40, side: 'bottom' },
      { id: 'd01', code: 'D-01', name: 'DOCKING SPINE', x: 309, y: 212, w: 100, h: 140, side: 'top' },
      { id: 'p02', code: 'P-02', name: 'TRANSIT SPINE', x: 409, y: 264, w: 820, h: 26, side: 'top', lx: 640 },
      { id: 'p03', code: 'P-03', name: 'CARGO TRANSFER', x: 429, y: 292, w: 155, h: 90, side: 'bottom' },
      { id: 'p01', code: 'P-01', name: 'SERVICE HANGAR', x: 589, y: 332, w: 160, h: 80, side: 'bottom' },
      { id: 'med', code: 'MED', name: 'CREW SUPPORT', x: 589, y: 132, w: 150, h: 80, side: 'top' },
      { id: 'p04', code: 'P-04', name: 'ENGINEERING', x: 814, y: 207, w: 140, h: 130, side: 'top' },
      { id: 'p06', code: 'P-06', name: 'SECURE SYSTEMS', x: 959, y: 242, w: 80, h: 50, side: 'top' },
      { id: 'p05', code: 'P-05', name: 'SUPPORT / FAB', x: 879, y: 337, w: 290, h: 85, side: 'bottom' }
    ],

    // The planned route, in order.  The stepper walks this list, and the GM can jump to any step.
    // at: the point on the art the route passes through (default: the middle of the zone).
    // secret: the TV shows ??? for this step and doesn't mark its zone NEXT until the party gets there.
    steps: [
      { id: 'board', label: 'BOARDING', place: 'SERVICE HANGAR', zone: 'p01', at: [669, 372] },
      { id: 'jct14', label: 'TRANSFER JUNCTION', place: 'JCT-14', zone: 'p02', at: [520, 277] },
      { id: 'lock1', label: 'EP-7 STAGE 1', place: 'ISOLATION INTERLOCK', zone: 'd01', at: [359, 282] },
      { id: 'b08', label: 'GATE B-08', place: 'TRANSIT SPINE', zone: 'p02', at: [660, 277] },
      { id: 'e17', label: 'CORRIDOR E-17', place: 'ENGINEERING APPROACH', zone: 'p04', at: [832, 280] },
      { id: 'lock2', label: 'EP-7 STAGE 2', place: 'STAGED DISCONNECT // SC-1', zone: 'p04', at: [884, 262] },
      { id: 'printer', label: 'SHIP PRINTER', place: 'SUPPORT / FAB', zone: 'p05', at: [1020, 380] },
      { id: 'lock3', label: 'EP-7 STAGE 3', place: 'INDEPENDENT CYCLE', zone: 'p04', at: [900, 240] },
      { id: 'final', label: 'LANCE BAY', place: 'RESEARCH BAY', zone: 'd03', at: [110, 285], secret: true }
    ],
    startStep: 2   // where the table is when a session is reset (0 is the first step)
  });
})(typeof window !== 'undefined' ? window : globalThis);
