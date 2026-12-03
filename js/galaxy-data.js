/* OMNISCREEN Galaxy Map data: the store TV guide to every Lancer table's mission location.
   Coordinates are on the 1932 x 1932 atlas frame (galactic core at 966,966, Cradle at 966,1418,
   galactic north up).  Worlds come from OMNISLATE's 32 surveyed worlds (the old atlas);
   canon places are Lancer setting locations, cited from the core book, blurbs in our own words.
   Mission games are the tables that rotate on the TV.  Prose rules apply: no em dashes. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};

  OMS.GALAXY = {
    title: 'ATLAS OF THE KNOWN DIASPORA',
    subtitle: 'Active mission locations',

    // kind: settled | station | grave | quarantine
    worlds: [
      { name: 'Dykuma', x: 767, y: 293, kind: 'station', note: 'the Router at the End of Everything' },
      { name: 'Cinder Crown', x: 458, y: 602, kind: 'station', note: 'deep-field relay', left: true },
      { name: 'Sunder', x: 1385, y: 591, kind: 'station', note: 'Union Far-Field mission' },
      { name: 'Nephele', x: 1560, y: 930, kind: 'station', note: 'astrocartography' },
      { name: 'Ory', x: 1081, y: 1104, kind: 'station', note: 'forward post' },
      { name: 'Alecto', x: 908, y: 1117, kind: 'quarantine', note: 'gamma exclusion zone', left: true },
      { name: 'Morricone', x: 924, y: 1181, kind: 'grave', note: 'empty embassy', left: true },
      { name: 'Mourn', x: 977, y: 1228, kind: 'grave', note: 'dead municipal world' },
      { name: 'Carcosa', x: 1096, y: 1209, kind: 'quarantine', note: 'quarantined drill colony' },
      { name: 'Rasal', x: 878, y: 1261, kind: 'grave', note: 'powered capital, no one home', left: true },
      { name: 'Ashfall', x: 1060, y: 1283, kind: 'grave', note: 'waste dump' },
      { name: 'Azula', x: 1375, y: 1242, kind: 'station', note: 'proving ground' },
      { name: 'Janus', x: 1270, y: 1369, kind: 'settled', note: 'new colony' },
      { name: 'Chitin', x: 580, y: 1402, kind: 'settled', note: 'first-gen colony', left: true },
      { name: 'Vesper', x: 913, y: 1380, kind: 'settled', note: 'metroswathe', left: true },
      { name: 'Dunwich', x: 1013, y: 1366, kind: 'station', note: 'orbital lab' },
      { name: 'Selene', x: 1040, y: 1410, kind: 'station', note: 'astrocartography' },
      { name: 'Ferrovia', x: 875, y: 1424, kind: 'quarantine', note: 'quarantined capital', left: true },
      { name: 'Pelagos', x: 897, y: 1468, kind: 'settled', note: 'SysComm naval', left: true },
      { name: 'Palisade', x: 1024, y: 1463, kind: 'settled', note: 'metroswathe' },
      { name: 'Magnus', x: 1148, y: 1457, kind: 'settled', note: 'aerostat arcologies' },
      { name: 'Nacre', x: 795, y: 1496, kind: 'settled', note: 'uplift spaceport', left: true },
      { name: 'Harbinger', x: 665, y: 1504, kind: 'station', note: 'SIGINT station', left: true },
      { name: 'Sif', x: 952, y: 1493, kind: 'settled', note: 'Union administrator', left: true },
      { name: 'Thalassa', x: 1019, y: 1524, kind: 'settled', note: 'SysComm naval' },
      { name: 'Veil', x: 1214, y: 1540, kind: 'settled', note: 'aerostat settlement' },
      { name: 'Icarus', x: 1357, y: 1531, kind: 'station', note: 'corpro enclave' },
      { name: 'Nix', x: 845, y: 1559, kind: 'settled', note: 'under-ice cities', left: true },
      { name: 'Lacuna', x: 1118, y: 1584, kind: 'settled', note: 'orbital arcologies' },
      { name: 'Navini', x: 917, y: 1606, kind: 'settled', note: 'research settlement', left: true },
      { name: 'Larkspur', x: 770, y: 1647, kind: 'settled', note: 'Greyhaven, Ravelin', left: true },
      { name: 'Halas', x: 1000, y: 1645, kind: 'settled', note: 'Halas Academy' },
      // Verlassen: a bare planet with nothing attached.  The spot is approximate (between Cinder Crown and the Baronies).
      { name: 'Verlassen', x: 330, y: 940, kind: 'settled' }
    ],

    // Lancer setting locations (core book).  faction picks the color.
    canon: [
      { name: 'Karrakis', x: 505, y: 1300, faction: 'ktb', note: 'Baronic capital', left: true, big: true },
      { name: 'Ras Shamra', x: 1440, y: 1318, faction: 'ha', note: 'Armory capital', big: true },
      { name: 'Carina', x: 1150, y: 1338, faction: 'ipsn', note: 'IPS-N, Argo Navis' },
      { name: 'Kibo', x: 650, y: 1448, faction: 'ssc', note: 'SSC, Arusha Cluster', left: true },
      { name: 'Hercynia', x: 1470, y: 1665, faction: 'union', note: 'first contact world, distal' },
      { name: "Aun'Ist", x: 470, y: 1790, faction: 'aun', note: 'Ascendancy capital', left: true, big: true }
    ],

    // Shaded regions: circles (x, y, r) or labels only.
    regions: [
      { name: 'UNION CORE', x: 966, y: 1418, r: 125, color: 'union', lx: 835, ly: 1326 },
      { name: 'KARRAKIN TRADE BARONIES', x: 545, y: 1350, r: 135, color: 'ktb', lx: 545, ly: 1204 },
      { name: 'HARRISON ARMORY PURVIEW', x: 1352, y: 1278, r: 108, color: 'ha', lx: 1352, ly: 1150 },
      { name: 'ASTER COMPACT', x: 767, y: 1680, r: 62, color: 'ssc', lx: 767, ly: 1736 },
      { name: 'BOUNDARY GARDEN', x: 540, y: 1745, r: 95, color: 'aun', lx: 610, ly: 1860 }
    ],

    // The Dawnline Shore: a dozen Armory colony worlds (DS1 to DS12).  Core book: coreward (toward Cradle), Armory space,
    // opposite Boundary Garden.  So it sits near the Union core, across Cradle from Boundary Garden, beside the Purview.
    dawnline: { name: 'THE DAWNLINE SHORE', x: 1272, y: 1058, rx: 86, ry: 56, note: 'Armory colonies DS1 to DS12' },

    // Mission locations, one per table.  The words for each live in js/galaxy-tables.js, matched by id.
    //   at: a world or canon name, or 'dawnline'.  color: marker and route color.
    //   start: true marks the shared starting point.  Every other table gets a route out from it.
    //   tx, ty: where the label box sits, from the marker (negative tx puts it on the left).
    missions: [
      { id: 'halas', at: 'Halas', color: '#5fd3ff', tx: -40, ty: 30, start: true },
      { id: 'errans', at: 'Magnus', color: '#ffa23e', tx: 30, ty: -66 },
      { id: 'glasshouse', at: 'dawnline', color: '#ff6f91', tx: 60, ty: -24 }
    ],

    // Blink gates: they flicker, and ships flash in and out of them.
    gates: ['Cradle', 'Karrakis', 'Ras Shamra', 'Carina', 'Kibo', 'Halas', 'Magnus', 'dawnline', 'Larkspur', 'Janus', "Aun'Ist", 'Hercynia'],

    // Shipping lanes between gates.  Traffic runs both ways.
    lanes: [
      ['Cradle', 'Karrakis'], ['Cradle', 'Ras Shamra'], ['Cradle', 'Carina'], ['Cradle', 'Magnus'], ['Cradle', 'Halas'],
      ['Cradle', 'Kibo'], ['Ras Shamra', 'dawnline'], ['Carina', 'dawnline'], ['Karrakis', 'Kibo'], ['Halas', 'Larkspur'],
      ['Magnus', 'Janus'], ['Janus', 'Ras Shamra'], ['Larkspur', "Aun'Ist"], ['Magnus', 'Hercynia']
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
