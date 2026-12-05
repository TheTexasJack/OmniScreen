/* BOOTY OR BUST! cutout puppets: where each actor's parts sit in its packed image, and where they hinge.
   Made by tools/slice-actors.py from tools/actors/<actor>.json.  Change the actor file and run the tool again:
   edits made here are lost.  Distances are px in the packed image.  y points down. */
(function (root) {
  'use strict';
  var OMS = root.OMS = root.OMS || {};
  OMS.BOOTY_ACTORS = {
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
 }
};
})(typeof window !== 'undefined' ? window : globalThis);
