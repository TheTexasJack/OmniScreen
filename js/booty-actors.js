/* BOOTY OR BUST! cutout puppets: where each actor's parts sit in its packed image, and where they hinge.
   Made by tools/slice-actors.py from tools/actors/<actor>.json.  Change the actor file and run the tool again:
   edits made here are lost.  Distances are px in the packed image.  y points down. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};
  OMS.BOOTY_ACTORS = {
 "d33znu75": {
  "faces": [
   "grin",
   "laugh",
   "shout",
   "smirk",
   "bored",
   "shocked",
   "furious",
   "blank",
   "wink",
   "tears",
   "cry",
   "sick"
  ],
  "height": 879.2,
  "image": "assets/booty/actors/d33znu75.webp",
  "middle": 0.45,
  "name": "D33ZNU75",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "mic",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [31.8, 89.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [31.8, 25.2],
      "rect": [957, 1094, 57, 107]
     }
    },
    "on": [-65.1, -122.7],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [25.7, 87.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [25.8, 25.7],
      "rect": [1022, 1094, 60, 107]
     }
    },
    "on": [63.7, -122.7],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [97.0, 20.3],
      "rect": [586, 1094, 150, 141]
     }
    },
    "on": [0.0, 109.4],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [59.2, 20.4],
      "rect": [424, 1094, 154, 142]
     }
    },
    "on": [0.0, 108.7],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [23.8, 130.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [23.8, 20.8],
      "rect": [171, 1094, 51, 149]
     }
    },
    "on": [0.1, 64.0],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [26.8, 130.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [26.9, 20.7],
      "rect": [230, 1094, 52, 148]
     }
    },
    "on": [-0.1, 62.0],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [34.6, 12.4],
      "rect": [209, 1317, 66, 70]
     },
     "open": {
      "pivot": [46.2, 21.9],
      "rect": [8, 1317, 92, 91]
     },
     "point": {
      "pivot": [26.6, 22.8],
      "rect": [1229, 1094, 62, 96]
     }
    },
    "on": [0.1, 109.3],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [31.1, 12.3],
      "rect": [283, 1317, 65, 69]
     },
     "open": {
      "pivot": [46.3, 20.7],
      "rect": [108, 1317, 93, 91]
     },
     "point": {
      "pivot": [35.6, 22.2],
      "rect": [1299, 1094, 62, 96]
     }
    },
    "on": [-0.1, 110.0],
    "parent": "foreR"
   },
   "head": {
    "look": "grin",
    "looks": {
     "blank": {
      "pivot": [156.0, 329.0],
      "rect": [1046, 370, 338, 354]
     },
     "bored": {
      "pivot": [156.0, 329.0],
      "rect": [8, 370, 338, 354]
     },
     "cry": {
      "pivot": [156.0, 329.0],
      "rect": [700, 732, 338, 354]
     },
     "furious": {
      "pivot": [156.0, 329.0],
      "rect": [700, 370, 338, 354]
     },
     "grin": {
      "pivot": [156.0, 329.0],
      "rect": [8, 8, 338, 354]
     },
     "laugh": {
      "pivot": [156.0, 329.0],
      "rect": [354, 8, 338, 354]
     },
     "shocked": {
      "pivot": [156.0, 329.0],
      "rect": [354, 370, 338, 354]
     },
     "shout": {
      "pivot": [156.0, 329.0],
      "rect": [700, 8, 338, 354]
     },
     "sick": {
      "pivot": [156.0, 329.0],
      "rect": [1046, 732, 338, 354]
     },
     "smirk": {
      "pivot": [156.0, 329.0],
      "rect": [1046, 8, 338, 354]
     },
     "tears": {
      "pivot": [156.0, 329.0],
      "rect": [354, 732, 338, 354]
     },
     "wink": {
      "pivot": [156.0, 329.0],
      "rect": [8, 732, 338, 354]
     }
    },
    "on": [-3.3, -180.9],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [15.7, 66.1],
     "hipR": [115.3, 66.1],
     "waist": [65.5, 9.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [65.5, 9.5],
      "rect": [1090, 1094, 131, 96]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [32.9, 98.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.9, 18.9],
      "rect": [807, 1094, 67, 123]
     }
    },
    "on": [-49.8, 56.6],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [33.3, 101.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [33.3, 18.7],
      "rect": [882, 1094, 67, 123]
     }
    },
    "on": [49.8, 56.6],
    "parent": "hips"
   },
   "mic": {
    "look": "",
    "looks": {
     "": {
      "pivot": [21.5, 29.8],
      "rect": [744, 1094, 55, 124]
     }
    },
    "on": [-0.1, 110.0],
    "parent": "foreR"
   },
   "shinL": {
    "joints": {
     "ankle": [30.7, 128.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [30.7, 18.6],
      "rect": [290, 1094, 59, 146]
     }
    },
    "on": [0.0, 80.0],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [27.6, 127.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [27.6, 18.6],
      "rect": [357, 1094, 59, 146]
     }
    },
    "on": [0.0, 82.3],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [74.2, 17.0],
     "shoulderL": [12.4, 75.3],
     "shoulderR": [141.2, 75.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [77.5, 198.0],
      "rect": [8, 1094, 155, 215]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1392, 1416],
  "stand": 369.3,
  "tall": 200
 },
 "gutrot-gus": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 837.7,
  "image": "assets/booty/actors/gutrot-gus.webp",
  "middle": 0.45,
  "name": "GUTROT GUS",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [60.9, 129.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [61.0, 57.5],
      "rect": [366, 1471, 109, 164]
     }
    },
    "on": [-155.2, -254.2],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [49.1, 126.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [49.0, 57.8],
      "rect": [483, 1471, 112, 162]
     }
    },
    "on": [154.5, -254.2],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [65.5, 8.2],
      "rect": [390, 1815, 107, 85]
     }
    },
    "on": [0.0, 13.5],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [42.7, 8.8],
      "rect": [505, 1815, 110, 85]
     }
    },
    "on": [0.0, 13.5],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [53.3, 125.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [53.2, 30.7],
      "rect": [603, 1471, 90, 161]
     }
    },
    "on": [-0.1, 72.0],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [35.2, 125.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [35.2, 31.8],
      "rect": [701, 1471, 91, 161]
     }
    },
    "on": [0.1, 68.3],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [48.8, 36.5],
      "rect": [8, 1815, 94, 111]
     },
     "open": {
      "pivot": [71.9, 32.9],
      "rect": [1178, 1471, 136, 129]
     }
    },
    "on": [0.1, 95.2],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [45.3, 37.2],
      "rect": [110, 1815, 95, 108]
     },
     "open": {
      "pivot": [62.8, 32.6],
      "rect": [1037, 1471, 133, 133]
     }
    },
    "on": [0.1, 93.7],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [176.0, 312.0],
      "rect": [8, 439, 350, 336]
     },
     "cry": {
      "pivot": [176.0, 312.0],
      "rect": [724, 1127, 350, 336]
     },
     "dizzy": {
      "pivot": [176.0, 312.0],
      "rect": [366, 783, 350, 336]
     },
     "excited": {
      "pivot": [176.0, 312.0],
      "rect": [793, 8, 350, 336]
     },
     "furious": {
      "pivot": [176.0, 312.0],
      "rect": [366, 1127, 350, 336]
     },
     "laugh": {
      "pivot": [176.0, 312.0],
      "rect": [8, 1127, 350, 336]
     },
     "scream": {
      "pivot": [176.0, 312.0],
      "rect": [8, 783, 350, 336]
     },
     "sick": {
      "pivot": [176.0, 312.0],
      "rect": [8, 1471, 350, 336]
     },
     "side-eye": {
      "pivot": [176.0, 312.0],
      "rect": [366, 439, 350, 336]
     },
     "smug": {
      "pivot": [176.0, 312.0],
      "rect": [435, 8, 350, 336]
     },
     "stunned": {
      "pivot": [176.0, 312.0],
      "rect": [724, 783, 350, 336]
     },
     "surprised": {
      "pivot": [176.0, 312.0],
      "rect": [724, 439, 350, 336]
     }
    },
    "on": [0.0, -351.5],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [18.3, 44.7],
     "hipR": [134.7, 44.7],
     "waist": [76.8, 23.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [76.8, 23.9],
      "rect": [623, 1815, 153, 80]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [55.7, 105.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [55.7, 42.2],
      "rect": [800, 1471, 109, 144]
     }
    },
    "on": [-58.6, 20.8],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [52.7, 104.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [52.7, 42.7],
      "rect": [917, 1471, 112, 144]
     }
    },
    "on": [57.9, 20.8],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [40.3, 49.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [40.3, 35.5],
      "rect": [213, 1815, 81, 106]
     }
    },
    "on": [0.0, 63.2],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [39.1, 47.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [39.1, 34.4],
      "rect": [302, 1815, 80, 106]
     }
    },
    "on": [0.0, 61.8],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [209.8, 29.5],
     "shoulderL": [54.7, 126.8],
     "shoulderR": [364.3, 126.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [209.8, 381.0],
      "rect": [8, 8, 419, 423]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1322, 1934],
  "stand": 174.3,
  "tall": 200
 },
 "half-tank-hattie": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 838.0,
  "image": "assets/booty/actors/half-tank-hattie.webp",
  "middle": 0.45,
  "name": "HALF-TANK HATTIE",
  "order": [
   "tank",
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [60.2, 150.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [60.2, 50.5],
      "rect": [411, 1404, 109, 184]
     }
    },
    "on": [-113.1, -146.1],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [49.0, 150.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [49.0, 51.2],
      "rect": [292, 1404, 111, 185]
     }
    },
    "on": [113.1, -146.1],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [103.6, 17.6],
      "rect": [8, 1643, 144, 144]
     }
    },
    "on": [0.1, 72.5],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [41.7, 17.6],
      "rect": [160, 1643, 148, 144]
     }
    },
    "on": [0.1, 71.1],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [49.5, 126.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [49.4, 35.2],
      "rect": [528, 1404, 100, 155]
     }
    },
    "on": [0.0, 100.2],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [51.1, 125.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [51.1, 35.1],
      "rect": [636, 1404, 102, 154]
     }
    },
    "on": [-0.1, 99.5],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [49.8, 14.8],
      "rect": [697, 1643, 101, 100]
     },
     "open": {
      "pivot": [73.6, 35.5],
      "rect": [746, 1404, 143, 152]
     }
    },
    "on": [0.1, 91.7],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [50.7, 14.8],
      "rect": [806, 1643, 102, 100]
     },
     "open": {
      "pivot": [70.0, 35.7],
      "rect": [897, 1404, 144, 152]
     }
    },
    "on": [0.0, 90.5],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [192.0, 312.0],
      "rect": [738, 8, 357, 341]
     },
     "cry": {
      "pivot": [192.0, 312.0],
      "rect": [373, 1055, 357, 341]
     },
     "dizzy": {
      "pivot": [192.0, 312.0],
      "rect": [8, 706, 357, 341]
     },
     "excited": {
      "pivot": [192.0, 312.0],
      "rect": [373, 8, 357, 341]
     },
     "furious": {
      "pivot": [192.0, 312.0],
      "rect": [8, 1055, 357, 341]
     },
     "laugh": {
      "pivot": [192.0, 312.0],
      "rect": [738, 706, 357, 341]
     },
     "scream": {
      "pivot": [192.0, 312.0],
      "rect": [738, 357, 357, 341]
     },
     "sick": {
      "pivot": [192.0, 312.0],
      "rect": [738, 1055, 357, 341]
     },
     "side-eye": {
      "pivot": [192.0, 312.0],
      "rect": [8, 357, 357, 341]
     },
     "smug": {
      "pivot": [192.0, 312.0],
      "rect": [8, 8, 357, 341]
     },
     "stunned": {
      "pivot": [192.0, 312.0],
      "rect": [373, 706, 357, 341]
     },
     "surprised": {
      "pivot": [192.0, 312.0],
      "rect": [373, 357, 357, 341]
     }
    },
    "on": [0.0, -194.6],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [33.1, 82.7],
     "hipR": [159.9, 82.7],
     "waist": [96.5, 25.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [96.5, 25.5],
      "rect": [316, 1643, 193, 127]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [54.3, 108.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [54.3, 33.1],
      "rect": [1049, 1404, 115, 149]
     }
    },
    "on": [-63.4, 57.1],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [60.5, 108.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [60.5, 33.6],
      "rect": [1172, 1404, 116, 149]
     }
    },
    "on": [63.4, 57.1],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [42.2, 101.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [42.1, 28.8],
      "rect": [517, 1643, 82, 123]
     }
    },
    "on": [0.0, 75.3],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [39.7, 100.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [39.6, 28.9],
      "rect": [607, 1643, 82, 122]
     }
    },
    "on": [0.0, 74.5],
    "parent": "legR"
   },
   "tank": {
    "look": "",
    "looks": {
     "": {
      "pivot": [120.3, 119.8],
      "rect": [1103, 1055, 210, 297]
     }
    },
    "on": [-127.2, -115.8],
    "parent": "torso"
   },
   "torso": {
    "joints": {
     "neck": [138.0, 18.2],
     "shoulderL": [24.9, 66.7],
     "shoulderR": [251.1, 66.7],
     "tank": [10.8, 97.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [138.0, 212.8],
      "rect": [8, 1404, 276, 231]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1321, 1795],
  "stand": 331.3,
  "tall": 200
 },
 "hoshino": {
  "faces": [
   "smile",
   "happy",
   "laugh",
   "stern",
   "surprised",
   "scream",
   "teary",
   "deadpan",
   "tears",
   "displeased",
   "cry",
   "sick"
  ],
  "height": 877.1,
  "image": "assets/booty/actors/hoshino.webp",
  "middle": 0.45,
  "name": "HOSHINO",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "mic",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [31.2, 160.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [31.2, 28.3],
      "rect": [235, 1091, 75, 183]
     }
    },
    "on": [-92.5, -136.2],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [42.8, 161.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [42.8, 29.2],
      "rect": [318, 1091, 74, 183]
     }
    },
    "on": [91.9, -136.2],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [67.7, 19.0],
      "rect": [509, 1327, 103, 68]
     }
    },
    "on": [0.0, 101.8],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [33.9, 18.4],
      "rect": [397, 1327, 104, 69]
     }
    },
    "on": [-0.1, 101.8],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [30.5, 119.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [30.5, 22.5],
      "rect": [874, 1091, 59, 140]
     }
    },
    "on": [-0.1, 132.1],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [29.6, 121.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [29.6, 22.5],
      "rect": [806, 1091, 60, 141]
     }
    },
    "on": [0.0, 131.9],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [40.2, 11.0],
      "rect": [230, 1327, 77, 73]
     },
     "open": {
      "pivot": [53.0, 20.9],
      "rect": [119, 1327, 103, 98]
     },
     "point": {
      "pivot": [27.5, 20.6],
      "rect": [1225, 1091, 66, 115]
     }
    },
    "on": [0.0, 97.5],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [35.6, 10.4],
      "rect": [315, 1327, 74, 73]
     },
     "open": {
      "pivot": [51.3, 24.3],
      "rect": [8, 1327, 103, 101]
     },
     "point": {
      "pivot": [36.7, 20.2],
      "rect": [1152, 1091, 65, 118]
     }
    },
    "on": [0.0, 99.4],
    "parent": "foreR"
   },
   "head": {
    "look": "smile",
    "looks": {
     "cry": {
      "pivot": [160.0, 326.0],
      "rect": [654, 730, 315, 353]
     },
     "deadpan": {
      "pivot": [160.0, 326.0],
      "rect": [977, 369, 315, 353]
     },
     "displeased": {
      "pivot": [160.0, 326.0],
      "rect": [331, 730, 315, 353]
     },
     "happy": {
      "pivot": [160.0, 326.0],
      "rect": [331, 8, 315, 353]
     },
     "laugh": {
      "pivot": [160.0, 326.0],
      "rect": [654, 8, 315, 353]
     },
     "scream": {
      "pivot": [160.0, 326.0],
      "rect": [331, 369, 315, 353]
     },
     "sick": {
      "pivot": [160.0, 326.0],
      "rect": [977, 730, 315, 353]
     },
     "smile": {
      "pivot": [160.0, 326.0],
      "rect": [8, 8, 315, 353]
     },
     "stern": {
      "pivot": [160.0, 326.0],
      "rect": [977, 8, 315, 353]
     },
     "surprised": {
      "pivot": [160.0, 326.0],
      "rect": [8, 369, 315, 353]
     },
     "tears": {
      "pivot": [160.0, 326.0],
      "rect": [8, 730, 315, 353]
     },
     "teary": {
      "pivot": [160.0, 326.0],
      "rect": [654, 369, 315, 353]
     }
    },
    "on": [0.0, -186.4],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [57.1, 121.3],
     "hipR": [145.9, 121.3],
     "waist": [101.5, 16.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [101.5, 16.7],
      "rect": [941, 1091, 203, 138]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [41.7, 131.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [41.6, 24.1],
      "rect": [478, 1091, 83, 153]
     }
    },
    "on": [-44.4, 104.6],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [42.5, 131.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [42.5, 23.7],
      "rect": [569, 1091, 84, 153]
     }
    },
    "on": [44.4, 104.6],
    "parent": "hips"
   },
   "mic": {
    "look": "",
    "looks": {
     "": {
      "pivot": [34.7, 31.8],
      "rect": [400, 1091, 70, 159]
     }
    },
    "on": [0.0, 99.4],
    "parent": "foreR"
   },
   "shinL": {
    "joints": {
     "ankle": [32.6, 123.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.6, 21.4],
      "rect": [661, 1091, 64, 144]
     }
    },
    "on": [0.1, 107.3],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [32.4, 123.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.5, 22.0],
      "rect": [733, 1091, 65, 144]
     }
    },
    "on": [0.0, 107.6],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [109.8, 18.5],
     "shoulderL": [17.3, 68.7],
     "shoulderR": [201.7, 68.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [109.8, 204.9],
      "rect": [8, 1091, 219, 228]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1300, 1436],
  "stand": 364.7,
  "tall": 200
 },
 "leaky-pete": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 830.2,
  "image": "assets/booty/actors/leaky-pete.webp",
  "middle": 0.45,
  "name": "LEAKY PETE",
  "order": [
   "legL",
   "legR",
   "bootL",
   "bootR",
   "hips",
   "pouch",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [34.1, 122.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [49.6, 42.8],
      "rect": [794, 1088, 93, 145]
     }
    },
    "on": [-69.9, -130.0],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [57.0, 121.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [41.5, 42.6],
      "rect": [895, 1088, 91, 144]
     }
    },
    "on": [69.9, -130.0],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [126.8, 31.0],
      "rect": [416, 1088, 179, 155]
     }
    },
    "on": [-3.7, 150.1],
    "parent": "legL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [58.9, 30.9],
      "rect": [603, 1088, 183, 154]
     }
    },
    "on": [3.1, 150.3],
    "parent": "legR"
   },
   "foreL": {
    "joints": {
     "wrist": [36.0, 107.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [36.0, 20.4],
      "rect": [1259, 1088, 72, 127]
     }
    },
    "on": [-15.5, 79.3],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [36.0, 108.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [36.0, 21.1],
      "rect": [1179, 1088, 72, 128]
     }
    },
    "on": [15.5, 79.1],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [48.5, 21.0],
      "rect": [285, 1317, 84, 107]
     },
     "open": {
      "pivot": [52.2, 13.6],
      "rect": [147, 1317, 130, 111]
     }
    },
    "on": [0.0, 86.7],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [34.2, 27.9],
      "rect": [377, 1317, 82, 106]
     },
     "open": {
      "pivot": [72.0, 13.0],
      "rect": [8, 1317, 131, 112]
     }
    },
    "on": [0.0, 87.0],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [174.0, 330.0],
      "rect": [694, 8, 335, 352]
     },
     "cry": {
      "pivot": [174.0, 330.0],
      "rect": [694, 728, 335, 352]
     },
     "dizzy": {
      "pivot": [174.0, 330.0],
      "rect": [694, 368, 335, 352]
     },
     "excited": {
      "pivot": [174.0, 330.0],
      "rect": [351, 8, 335, 352]
     },
     "furious": {
      "pivot": [174.0, 330.0],
      "rect": [351, 728, 335, 352]
     },
     "laugh": {
      "pivot": [174.0, 330.0],
      "rect": [8, 728, 335, 352]
     },
     "scream": {
      "pivot": [174.0, 330.0],
      "rect": [351, 368, 335, 352]
     },
     "sick": {
      "pivot": [174.0, 330.0],
      "rect": [1037, 728, 335, 352]
     },
     "side-eye": {
      "pivot": [174.0, 330.0],
      "rect": [1037, 8, 335, 352]
     },
     "smug": {
      "pivot": [174.0, 330.0],
      "rect": [8, 8, 335, 352]
     },
     "stunned": {
      "pivot": [174.0, 330.0],
      "rect": [1037, 368, 335, 352]
     },
     "surprised": {
      "pivot": [174.0, 330.0],
      "rect": [8, 368, 335, 352]
     }
    },
    "on": [0.0, -175.2],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [42.2, 93.1],
     "hipR": [135.4, 93.1],
     "pouch": [31.1, 49.6],
     "waist": [88.8, 42.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [88.8, 42.2],
      "rect": [994, 1088, 177, 139]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "ankle": [44.4, 184.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [48.1, 34.1],
      "rect": [222, 1088, 87, 201]
     }
    },
    "on": [-46.6, 50.9],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "ankle": [46.4, 183.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [43.3, 33.5],
      "rect": [317, 1088, 91, 200]
     }
    },
    "on": [46.6, 50.9],
    "parent": "hips"
   },
   "pouch": {
    "look": "",
    "looks": {
     "": {
      "pivot": [59.0, 17.4],
      "rect": [467, 1317, 108, 99]
     }
    },
    "on": [-57.8, 7.4],
    "parent": "hips"
   },
   "torso": {
    "joints": {
     "neck": [103.3, 27.2],
     "shoulderL": [33.4, 72.4],
     "shoulderR": [173.2, 72.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [103.3, 202.4],
      "rect": [8, 1088, 206, 221]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1380, 1437],
  "stand": 325.0,
  "tall": 200
 },
 "mad-mags": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 913.1,
  "image": "assets/booty/actors/mad-mags.webp",
  "middle": 0.45,
  "name": "MAD MAGS",
  "order": [
   "shinL",
   "shinR",
   "legL",
   "legR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [29.8, 93.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [29.8, 28.0],
      "rect": [635, 1106, 57, 109]
     }
    },
    "on": [-62.4, -108.1],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [27.8, 90.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [27.8, 28.0],
      "rect": [700, 1106, 59, 107]
     }
    },
    "on": [62.4, -108.1],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [90.6, 19.2],
      "rect": [91, 1106, 133, 157]
     }
    },
    "on": [0.1, 120.5],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [45.3, 18.7],
      "rect": [232, 1106, 132, 157]
     }
    },
    "on": [-0.1, 119.4],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [22.9, 108.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [22.9, 15.9],
      "rect": [516, 1106, 52, 124]
     }
    },
    "on": [0.0, 64.9],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [28.9, 109.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [28.8, 15.4],
      "rect": [576, 1106, 51, 124]
     }
    },
    "on": [0.0, 62.6],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [27.8, 17.7],
      "rect": [1094, 1106, 55, 75]
     },
     "open": {
      "pivot": [42.7, 17.4],
      "rect": [767, 1106, 84, 94]
     }
    },
    "on": [0.0, 92.8],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [27.1, 18.1],
      "rect": [1157, 1106, 55, 75]
     },
     "open": {
      "pivot": [42.1, 17.3],
      "rect": [859, 1106, 85, 94]
     }
    },
    "on": [0.1, 94.2],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [167.0, 339.0],
      "rect": [582, 8, 279, 358]
     },
     "cry": {
      "pivot": [167.0, 339.0],
      "rect": [582, 740, 279, 358]
     },
     "dizzy": {
      "pivot": [167.0, 339.0],
      "rect": [582, 374, 279, 358]
     },
     "excited": {
      "pivot": [167.0, 339.0],
      "rect": [295, 8, 279, 358]
     },
     "furious": {
      "pivot": [167.0, 339.0],
      "rect": [295, 740, 279, 358]
     },
     "laugh": {
      "pivot": [167.0, 339.0],
      "rect": [8, 740, 279, 358]
     },
     "scream": {
      "pivot": [167.0, 339.0],
      "rect": [295, 374, 279, 358]
     },
     "sick": {
      "pivot": [167.0, 339.0],
      "rect": [869, 740, 279, 358]
     },
     "side-eye": {
      "pivot": [167.0, 339.0],
      "rect": [869, 8, 279, 358]
     },
     "smug": {
      "pivot": [167.0, 339.0],
      "rect": [8, 8, 279, 358]
     },
     "stunned": {
      "pivot": [167.0, 339.0],
      "rect": [869, 374, 279, 358]
     },
     "surprised": {
      "pivot": [167.0, 339.0],
      "rect": [8, 374, 279, 358]
     }
    },
    "on": [0.0, -146.4],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [18.8, 57.5],
     "hipR": [115.2, 57.5],
     "waist": [67.0, 16.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [67.0, 16.5],
      "rect": [952, 1106, 134, 82]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [34.8, 146.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [34.8, 18.3],
      "rect": [8, 1106, 75, 164]
     }
    },
    "on": [-48.2, 41.0],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [38.8, 147.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [38.7, 18.8],
      "rect": [1320, 740, 72, 165]
     }
    },
    "on": [48.2, 41.0],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [33.0, 136.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.9, 16.0],
      "rect": [372, 1106, 64, 152]
     }
    },
    "on": [0.0, 127.9],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [30.9, 135.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [30.9, 16.5],
      "rect": [444, 1106, 64, 151]
     }
    },
    "on": [0.1, 129.0],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [78.0, 13.8],
     "shoulderL": [15.6, 52.1],
     "shoulderR": [140.4, 52.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [78.0, 160.2],
      "rect": [1156, 740, 156, 174]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1400, 1278],
  "stand": 427.7,
  "tall": 200
 },
 "miss-maybelle": {
  "faces": [
   "smile",
   "happy",
   "grin",
   "talk",
   "surprised",
   "yell",
   "side-eye",
   "glare",
   "laugh",
   "angry",
   "cry",
   "unimpressed"
  ],
  "height": 874.6,
  "image": "assets/booty/actors/miss-maybelle.webp",
  "middle": 0.45,
  "name": "MISS MAYBELLE",
  "order": [
   "tail",
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "mic",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [41.1, 87.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [41.1, 39.5],
      "rect": [522, 1444, 83, 112]
     }
    },
    "on": [-70.2, -121.2],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [42.4, 84.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [42.4, 40.9],
      "rect": [756, 1444, 86, 109]
     }
    },
    "on": [69.6, -121.2],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [61.5, 27.1],
      "rect": [8, 1444, 99, 153]
     }
    },
    "on": [0.0, 108.9],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [38.1, 27.5],
      "rect": [115, 1444, 108, 152]
     }
    },
    "on": [0.1, 109.1],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [33.7, 82.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [33.7, 25.3],
      "rect": [1072, 1444, 66, 107]
     }
    },
    "on": [0.0, 47.5],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [31.5, 84.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [31.5, 28.6],
      "rect": [850, 1444, 66, 109]
     }
    },
    "on": [0.0, 43.7],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [38.2, 8.9],
      "rect": [340, 1605, 74, 59]
     },
     "open": {
      "pivot": [41.6, 16.4],
      "rect": [1146, 1444, 83, 107]
     },
     "point": {
      "pivot": [28.4, 21.2],
      "rect": [684, 1444, 64, 109]
     }
    },
    "on": [0.0, 57.5],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [35.9, 8.8],
      "rect": [422, 1605, 74, 59]
     },
     "open": {
      "pivot": [42.1, 16.4],
      "rect": [981, 1444, 83, 108]
     },
     "point": {
      "pivot": [35.1, 20.9],
      "rect": [613, 1444, 63, 110]
     }
    },
    "on": [0.0, 55.6],
    "parent": "foreR"
   },
   "head": {
    "look": "smile",
    "looks": {
     "angry": {
      "pivot": [177.0, 326.0],
      "rect": [8, 1085, 361, 351]
     },
     "cry": {
      "pivot": [177.0, 326.0],
      "rect": [377, 1085, 361, 351]
     },
     "glare": {
      "pivot": [177.0, 326.0],
      "rect": [377, 726, 361, 351]
     },
     "grin": {
      "pivot": [177.0, 326.0],
      "rect": [746, 8, 361, 351]
     },
     "happy": {
      "pivot": [177.0, 326.0],
      "rect": [377, 8, 361, 351]
     },
     "laugh": {
      "pivot": [177.0, 326.0],
      "rect": [746, 726, 361, 351]
     },
     "side-eye": {
      "pivot": [177.0, 326.0],
      "rect": [8, 726, 361, 351]
     },
     "smile": {
      "pivot": [177.0, 326.0],
      "rect": [8, 8, 361, 351]
     },
     "surprised": {
      "pivot": [177.0, 326.0],
      "rect": [377, 367, 361, 351]
     },
     "talk": {
      "pivot": [177.0, 326.0],
      "rect": [8, 367, 361, 351]
     },
     "unimpressed": {
      "pivot": [177.0, 326.0],
      "rect": [746, 1085, 361, 351]
     },
     "yell": {
      "pivot": [177.0, 326.0],
      "rect": [746, 367, 361, 351]
     }
    },
    "on": [0.0, -163.8],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [17.2, 81.7],
     "hipR": [153.8, 81.7],
     "tail": [85.8, 51.0],
     "waist": [85.8, 20.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [85.8, 20.3],
      "rect": [8, 1605, 171, 102]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [37.1, 113.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [37.1, 24.8],
      "rect": [359, 1444, 73, 133]
     }
    },
    "on": [-68.6, 61.4],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [35.1, 112.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [35.1, 25.4],
      "rect": [440, 1444, 74, 132]
     }
    },
    "on": [68.1, 61.4],
    "parent": "hips"
   },
   "mic": {
    "look": "",
    "looks": {
     "": {
      "pivot": [24.9, 25.8],
      "rect": [924, 1444, 49, 109]
     }
    },
    "on": [0.0, 55.6],
    "parent": "foreR"
   },
   "shinL": {
    "joints": {
     "ankle": [28.8, 129.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [28.8, 20.3],
      "rect": [231, 1444, 56, 147]
     }
    },
    "on": [0.0, 88.5],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [26.3, 128.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [26.2, 19.8],
      "rect": [295, 1444, 56, 146]
     }
    },
    "on": [-0.1, 87.3],
    "parent": "legR"
   },
   "tail": {
    "look": "",
    "looks": {
     "": {
      "pivot": [19.2, 34.9],
      "rect": [187, 1605, 145, 87]
     }
    },
    "on": [0.0, 30.7],
    "parent": "hips"
   },
   "torso": {
    "joints": {
     "neck": [84.7, 17.7],
     "shoulderL": [14.6, 60.3],
     "shoulderR": [154.4, 60.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [84.7, 181.5],
      "rect": [1115, 1085, 184, 195]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1307, 1715],
  "stand": 384.8,
  "tall": 200
 },
 "one-boot-greg": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 887.9,
  "image": "assets/booty/actors/one-boot-greg.webp",
  "middle": 0.45,
  "name": "ONE-BOOT GREG",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [37.7, 104.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [37.8, 19.5],
      "rect": [559, 1097, 67, 130]
     }
    },
    "on": [-74.1, -122.3],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [27.5, 111.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [27.4, 18.5],
      "rect": [493, 1097, 58, 131]
     }
    },
    "on": [74.1, -122.3],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [72.9, 42.5],
      "rect": [634, 1097, 139, 128]
     }
    },
    "on": [0.1, 118.7],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [39.0, 19.2],
      "rect": [1262, 1097, 100, 99]
     }
    },
    "on": [0.0, 125.3],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [38.2, 99.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [38.2, 18.5],
      "rect": [781, 1097, 56, 118]
     }
    },
    "on": [0.0, 84.8],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [17.7, 99.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [17.6, 18.2],
      "rect": [845, 1097, 57, 117]
     }
    },
    "on": [0.0, 93.1],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [29.8, 17.4],
      "rect": [8, 1302, 59, 80]
     },
     "open": {
      "pivot": [39.6, 16.0],
      "rect": [999, 1097, 82, 103]
     }
    },
    "on": [0.0, 81.2],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [29.0, 17.5],
      "rect": [75, 1302, 60, 79]
     },
     "open": {
      "pivot": [41.6, 16.4],
      "rect": [910, 1097, 81, 105]
     }
    },
    "on": [0.1, 81.4],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [151.0, 330.0],
      "rect": [668, 8, 322, 355]
     },
     "cry": {
      "pivot": [151.0, 330.0],
      "rect": [668, 734, 322, 355]
     },
     "dizzy": {
      "pivot": [151.0, 330.0],
      "rect": [668, 371, 322, 355]
     },
     "excited": {
      "pivot": [151.0, 330.0],
      "rect": [338, 8, 322, 355]
     },
     "furious": {
      "pivot": [151.0, 330.0],
      "rect": [338, 734, 322, 355]
     },
     "laugh": {
      "pivot": [151.0, 330.0],
      "rect": [8, 734, 322, 355]
     },
     "scream": {
      "pivot": [151.0, 330.0],
      "rect": [338, 371, 322, 355]
     },
     "sick": {
      "pivot": [151.0, 330.0],
      "rect": [998, 734, 322, 355]
     },
     "side-eye": {
      "pivot": [151.0, 330.0],
      "rect": [998, 8, 322, 355]
     },
     "smug": {
      "pivot": [151.0, 330.0],
      "rect": [8, 8, 322, 355]
     },
     "stunned": {
      "pivot": [151.0, 330.0],
      "rect": [998, 371, 322, 355]
     },
     "surprised": {
      "pivot": [151.0, 330.0],
      "rect": [8, 371, 322, 355]
     }
    },
    "on": [0.0, -167.7],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [13.2, 55.6],
     "hipR": [151.8, 55.6],
     "waist": [82.5, 11.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [82.5, 11.9],
      "rect": [1089, 1097, 165, 101]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [44.4, 163.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [44.4, 21.3],
      "rect": [188, 1097, 77, 184]
     }
    },
    "on": [-69.3, 43.6],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [32.5, 163.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.5, 22.1],
      "rect": [273, 1097, 74, 184]
     }
    },
    "on": [69.3, 43.6],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [29.4, 137.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [29.3, 19.1],
      "rect": [427, 1097, 58, 161]
     }
    },
    "on": [0.0, 142.0],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [30.5, 146.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [30.4, 21.0],
      "rect": [355, 1097, 64, 165]
     }
    },
    "on": [0.1, 141.5],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [86.0, 15.6],
     "shoulderL": [11.9, 60.9],
     "shoulderR": [160.1, 60.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [86.0, 183.3],
      "rect": [8, 1097, 172, 197]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1370, 1390],
  "stand": 390.2,
  "tall": 200
 },
 "scurvy-dave": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 827.0,
  "image": "assets/booty/actors/scurvy-dave.webp",
  "middle": 0.45,
  "name": "SCURVY DAVE",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "torso",
   "hips",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [71.5, 189.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [71.6, 48.3],
      "rect": [1124, 1052, 140, 237]
     }
    },
    "on": [-147.1, -141.6],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [68.6, 188.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [68.5, 48.2],
      "rect": [8, 1400, 140, 237]
     }
    },
    "on": [147.1, -141.6],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [92.7, 34.3],
      "rect": [160, 1645, 144, 120]
     }
    },
    "on": [0.0, 86.5],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [51.3, 34.3],
      "rect": [312, 1645, 144, 120]
     }
    },
    "on": [0.0, 85.9],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [54.9, 158.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [54.9, 40.6],
      "rect": [523, 1400, 106, 211]
     }
    },
    "on": [-0.1, 140.6],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [50.4, 158.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [50.5, 39.0],
      "rect": [637, 1400, 106, 211]
     }
    },
    "on": [0.1, 140.3],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [49.7, 33.0],
      "rect": [672, 1645, 103, 107]
     },
     "open": {
      "pivot": [72.1, 27.3],
      "rect": [8, 1645, 144, 139]
     }
    },
    "on": [0.0, 117.7],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [53.4, 32.9],
      "rect": [783, 1645, 103, 107]
     },
     "open": {
      "pivot": [72.9, 28.8],
      "rect": [1200, 1400, 144, 140]
     }
    },
    "on": [0.0, 119.8],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [206.0, 305.0],
      "rect": [752, 8, 364, 340]
     },
     "cry": {
      "pivot": [206.0, 305.0],
      "rect": [380, 1052, 364, 340]
     },
     "dizzy": {
      "pivot": [206.0, 305.0],
      "rect": [8, 704, 364, 340]
     },
     "excited": {
      "pivot": [206.0, 305.0],
      "rect": [380, 8, 364, 340]
     },
     "furious": {
      "pivot": [206.0, 305.0],
      "rect": [8, 1052, 364, 340]
     },
     "laugh": {
      "pivot": [206.0, 305.0],
      "rect": [752, 704, 364, 340]
     },
     "scream": {
      "pivot": [206.0, 305.0],
      "rect": [752, 356, 364, 340]
     },
     "sick": {
      "pivot": [206.0, 305.0],
      "rect": [752, 1052, 364, 340]
     },
     "side-eye": {
      "pivot": [206.0, 305.0],
      "rect": [8, 356, 364, 340]
     },
     "smug": {
      "pivot": [206.0, 305.0],
      "rect": [8, 8, 364, 340]
     },
     "stunned": {
      "pivot": [206.0, 305.0],
      "rect": [380, 704, 364, 340]
     },
     "surprised": {
      "pivot": [206.0, 305.0],
      "rect": [380, 356, 364, 340]
     }
    },
    "on": [0.0, -195.9],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [50.0, 66.2],
     "hipR": [150.0, 66.2],
     "waist": [100.0, 21.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [100.0, 21.9],
      "rect": [464, 1645, 200, 110]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [63.8, 151.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [63.9, 41.6],
      "rect": [751, 1400, 120, 184]
     }
    },
    "on": [-50.0, 44.4],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [54.8, 150.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [54.7, 41.4],
      "rect": [879, 1400, 119, 184]
     }
    },
    "on": [50.0, 44.4],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [45.6, 117.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [45.6, 31.1],
      "rect": [1006, 1400, 89, 144]
     }
    },
    "on": [-0.1, 109.6],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [42.5, 117.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [42.5, 31.6],
      "rect": [1103, 1400, 89, 144]
     }
    },
    "on": [0.1, 109.2],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [179.5, 16.5],
     "shoulderL": [32.4, 70.8],
     "shoulderR": [326.6, 70.8]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [179.5, 212.4],
      "rect": [156, 1400, 359, 236]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1352, 1792],
  "stand": 326.1,
  "tall": 200
 },
 "soggy-bill": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 789.9,
  "image": "assets/booty/actors/soggy-bill.webp",
  "middle": 0.45,
  "name": "SOGGY BILL",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [32.8, 103.1]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.7, 22.8],
      "rect": [938, 1324, 65, 125]
     }
    },
    "on": [-79.6, -115.9],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [32.6, 102.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [32.6, 22.7],
      "rect": [1011, 1324, 67, 124]
     }
    },
    "on": [79.0, -115.9],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [131.5, 30.7],
      "rect": [8, 1324, 183, 139]
     }
    },
    "on": [0.1, 83.7],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [60.4, 31.7],
      "rect": [199, 1324, 186, 139]
     }
    },
    "on": [0.0, 82.3],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [31.0, 111.9]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [31.0, 21.5],
      "rect": [574, 1324, 61, 131]
     }
    },
    "on": [0.0, 80.2],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [29.7, 112.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [29.7, 21.6],
      "rect": [643, 1324, 62, 131]
     }
    },
    "on": [0.0, 79.3],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [40.0, 22.1],
      "rect": [1219, 1324, 85, 115]
     },
     "open": {
      "pivot": [51.8, 22.4],
      "rect": [713, 1324, 104, 128]
     }
    },
    "on": [0.0, 90.4],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [43.2, 22.0],
      "rect": [8, 1471, 83, 115]
     },
     "open": {
      "pivot": [52.6, 21.6],
      "rect": [825, 1324, 105, 128]
     }
    },
    "on": [0.0, 90.9],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [178.0, 294.0],
      "rect": [790, 8, 383, 321]
     },
     "cry": {
      "pivot": [178.0, 294.0],
      "rect": [399, 995, 383, 321]
     },
     "dizzy": {
      "pivot": [178.0, 294.0],
      "rect": [8, 666, 383, 321]
     },
     "excited": {
      "pivot": [178.0, 294.0],
      "rect": [399, 8, 383, 321]
     },
     "furious": {
      "pivot": [178.0, 294.0],
      "rect": [8, 995, 383, 321]
     },
     "laugh": {
      "pivot": [178.0, 294.0],
      "rect": [790, 666, 383, 321]
     },
     "scream": {
      "pivot": [178.0, 294.0],
      "rect": [790, 337, 383, 321]
     },
     "sick": {
      "pivot": [178.0, 294.0],
      "rect": [790, 995, 383, 321]
     },
     "side-eye": {
      "pivot": [178.0, 294.0],
      "rect": [8, 337, 383, 321]
     },
     "smug": {
      "pivot": [178.0, 294.0],
      "rect": [8, 8, 383, 321]
     },
     "stunned": {
      "pivot": [178.0, 294.0],
      "rect": [399, 666, 383, 321]
     },
     "surprised": {
      "pivot": [178.0, 294.0],
      "rect": [399, 337, 383, 321]
     }
    },
    "on": [0.0, -153.0],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [31.2, 77.7],
     "hipR": [125.8, 77.7],
     "waist": [78.5, 14.5]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [78.5, 14.5],
      "rect": [99, 1471, 157, 97]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [41.1, 111.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [41.1, 24.0],
      "rect": [484, 1324, 82, 133]
     }
    },
    "on": [-47.3, 63.2],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [40.8, 114.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [40.9, 24.6],
      "rect": [393, 1324, 83, 136]
     }
    },
    "on": [47.3, 63.2],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [30.1, 103.7]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [30.0, 20.0],
      "rect": [1086, 1324, 58, 122]
     }
    },
    "on": [0.0, 87.7],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [27.4, 103.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [27.3, 21.0],
      "rect": [1152, 1324, 59, 121]
     }
    },
    "on": [-0.1, 90.0],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [96.8, 18.9],
     "shoulderL": [17.2, 56.0],
     "shoulderR": [175.8, 56.0]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [96.8, 171.9],
      "rect": [1181, 995, 193, 187]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1382, 1594],
  "stand": 342.9,
  "tall": 200
 },
 "tin-ear-tina": {
  "faces": [
   "smug",
   "excited",
   "angry",
   "side-eye",
   "surprised",
   "scream",
   "dizzy",
   "stunned",
   "laugh",
   "furious",
   "cry",
   "sick"
  ],
  "height": 773.4,
  "image": "assets/booty/actors/tin-ear-tina.webp",
  "middle": 0.45,
  "name": "TIN-EAR TINA",
  "order": [
   "legL",
   "legR",
   "shinL",
   "shinR",
   "bootL",
   "bootR",
   "hips",
   "torso",
   "head",
   "foreL",
   "foreR",
   "armL",
   "armR",
   "handL",
   "handR"
  ],
  "parts": {
   "armL": {
    "joints": {
     "elbow": [47.3, 89.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [47.3, 16.2],
      "rect": [561, 1436, 64, 105]
     }
    },
    "on": [-68.7, -104.8],
    "parent": "torso"
   },
   "armR": {
    "joints": {
     "elbow": [16.3, 86.6]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [16.3, 15.8],
      "rect": [793, 1436, 64, 103]
     }
    },
    "on": [68.7, -104.8],
    "parent": "torso"
   },
   "bootL": {
    "look": "",
    "looks": {
     "": {
      "pivot": [59.8, 14.0],
      "rect": [197, 1436, 98, 111]
     }
    },
    "on": [0.0, 79.9],
    "parent": "shinL"
   },
   "bootR": {
    "look": "",
    "looks": {
     "": {
      "pivot": [43.7, 14.5],
      "rect": [90, 1436, 99, 112]
     }
    },
    "on": [0.0, 79.7],
    "parent": "shinR"
   },
   "foreL": {
    "joints": {
     "wrist": [25.8, 93.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [25.8, 14.1],
      "rect": [439, 1436, 54, 108]
     }
    },
    "on": [0.0, 73.4],
    "parent": "armL"
   },
   "foreR": {
    "joints": {
     "wrist": [28.2, 93.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [28.2, 13.5],
      "rect": [501, 1436, 52, 108]
     }
    },
    "on": [0.0, 70.8],
    "parent": "armR"
   },
   "handL": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [32.0, 14.7],
      "rect": [1110, 1436, 60, 81]
     },
     "open": {
      "pivot": [41.7, 14.4],
      "rect": [954, 1436, 81, 101]
     }
    },
    "on": [0.0, 79.2],
    "parent": "foreL"
   },
   "handR": {
    "look": "fist",
    "looks": {
     "fist": {
      "pivot": [28.0, 13.2],
      "rect": [1043, 1436, 59, 84]
     },
     "open": {
      "pivot": [39.3, 14.9],
      "rect": [865, 1436, 81, 102]
     }
    },
    "on": [0.0, 79.9],
    "parent": "foreR"
   },
   "head": {
    "look": "smug",
    "looks": {
     "angry": {
      "pivot": [167.0, 289.0],
      "rect": [736, 8, 356, 349]
     },
     "cry": {
      "pivot": [167.0, 289.0],
      "rect": [372, 1079, 356, 349]
     },
     "dizzy": {
      "pivot": [167.0, 289.0],
      "rect": [8, 722, 356, 349]
     },
     "excited": {
      "pivot": [167.0, 289.0],
      "rect": [372, 8, 356, 349]
     },
     "furious": {
      "pivot": [167.0, 289.0],
      "rect": [8, 1079, 356, 349]
     },
     "laugh": {
      "pivot": [167.0, 289.0],
      "rect": [736, 722, 356, 349]
     },
     "scream": {
      "pivot": [167.0, 289.0],
      "rect": [736, 365, 356, 349]
     },
     "sick": {
      "pivot": [167.0, 289.0],
      "rect": [736, 1079, 356, 349]
     },
     "side-eye": {
      "pivot": [167.0, 289.0],
      "rect": [8, 365, 356, 349]
     },
     "smug": {
      "pivot": [167.0, 289.0],
      "rect": [8, 8, 356, 349]
     },
     "stunned": {
      "pivot": [167.0, 289.0],
      "rect": [372, 722, 356, 349]
     },
     "surprised": {
      "pivot": [167.0, 289.0],
      "rect": [372, 365, 356, 349]
     }
    },
    "on": [0.0, -160.0],
    "parent": "torso"
   },
   "hips": {
    "joints": {
     "hipL": [12.9, 79.3],
     "hipR": [139.1, 79.3],
     "waist": [76.0, 15.3]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [76.0, 15.3],
      "rect": [633, 1436, 152, 103]
     }
    },
    "on": [0.0, 0.0],
    "parent": null
   },
   "legL": {
    "joints": {
     "knee": [37.8, 99.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [37.7, 15.8],
      "rect": [1268, 1079, 73, 115]
     }
    },
    "on": [-63.1, 64.0],
    "parent": "hips"
   },
   "legR": {
    "joints": {
     "knee": [35.4, 98.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [35.4, 15.4],
      "rect": [8, 1436, 74, 114]
     }
    },
    "on": [63.1, 64.0],
    "parent": "hips"
   },
   "shinL": {
    "joints": {
     "ankle": [31.8, 94.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [31.8, 14.3],
      "rect": [303, 1436, 60, 109]
     }
    },
    "on": [0.0, 83.6],
    "parent": "legL"
   },
   "shinR": {
    "joints": {
     "ankle": [29.0, 94.2]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [29.0, 14.4],
      "rect": [371, 1436, 60, 109]
     }
    },
    "on": [0.0, 82.9],
    "parent": "legR"
   },
   "torso": {
    "joints": {
     "neck": [80.0, 11.2],
     "shoulderL": [11.3, 66.4],
     "shoulderR": [148.7, 66.4]
    },
    "look": "",
    "looks": {
     "": {
      "pivot": [80.0, 171.2],
      "rect": [1100, 1079, 160, 184]
     }
    },
    "on": [0.0, 0.0],
    "parent": "hips"
   }
  },
  "size": [1349, 1558],
  "stand": 324.4,
  "tall": 200
 }
};
})(typeof window !== 'undefined' ? window : globalThis);
