// ============================================================
//  MAJESTYPVP SPAWN page: sections and photos.
//  Each section has a title (shown in Minecraft Ten) and its photos.
//  "n" is the photo's file name (images/majestypvp/<n>.webp),
//  "caption" is shown under the photo ("" for none).
//  Reorder, rename or move photos between sections freely, then run
//  update-site.bat to refresh the links (woodiie.com/majestypvp/<section>/3).
//  "slug" (optional) is a shorter name for a section's links.
//  "hideInIndex": true leaves a section out of the links at the top.
//  Photos are counted automatically, here and on the main page's card.
// ============================================================

var TOURS = TOURS || {};

TOURS.majestypvp = {
  title: "MajestyPVP Spawn",
  description: "MajestyPVP Spawn: a chapter-by-chapter tour of a Minecraft server spawn by Woodiie.",
  unit: "chapters",          // word used in "51 photos · 9 chapters"
  glow: "237, 178, 200",     // border and glow of the big photo view
  accent: "237, 178, 200",   // highlight colour of the page itself
  hero: { image: "images/majestypvp/hero.webp" },
  preview: "images/majestypvp/002.webp",                        // picture shown when the page is shared
  sections: [
    {
      "title": "The Island",
      "images": [
        {
          "n": "001",
          "caption": ""
        },
        {
          "n": "002",
          "caption": ""
        },
        {
          "n": "003",
          "caption": "The castle, ringed by cherry groves and snowy peaks"
        },
        {
          "n": "004",
          "caption": "Stone pillars rising out of the cherry forest"
        },
        {
          "n": "005",
          "caption": ""
        },
        {
          "n": "006",
          "caption": "The castle from the front"
        },
        {
          "n": "007",
          "caption": ""
        },
        {
          "n": "008",
          "caption": "The castle gate"
        },
        {
          "n": "009",
          "caption": "The ocean cliff edge, with caves carved into the rock"
        }
      ]
    },
    {
      "title": "Castle Courtyard",
      "images": [
        {
          "n": "010",
          "caption": ""
        },
        {
          "n": "011",
          "caption": ""
        },
        {
          "n": "012",
          "caption": ""
        },
        {
          "n": "013",
          "caption": "A tree growing in the middle of the courtyard"
        }
      ]
    },
    {
      "title": "Spawn Hall",
      "images": [
        {
          "n": "014",
          "caption": "The welcome hall, with server info on both sides"
        },
        {
          "n": "015",
          "caption": "Hanging lanterns light up the lounge"
        }
      ]
    },
    {
      "title": "The Moonlit Meadery",
      "images": [
        {
          "n": "016",
          "caption": "Welcome to The Moonlit Meadery!"
        },
        {
          "n": "017",
          "caption": ""
        },
        {
          "n": "018",
          "caption": "Barkeep Penguini, ready behind the bar"
        },
        {
          "n": "019",
          "caption": ""
        },
        {
          "n": "020",
          "caption": ""
        },
        {
          "n": "021",
          "caption": "A dining table by the windows"
        },
        {
          "n": "022",
          "caption": "A cosy reading corner under the chandelier"
        },
        {
          "n": "023",
          "caption": ""
        },
        {
          "n": "024",
          "caption": "A small library"
        },
        {
          "n": "025",
          "caption": "Amethyst and curiosities on display"
        },
        {
          "n": "026",
          "caption": "A bed tucked away behind pink glass"
        }
      ]
    },
    {
      "title": "Moonshade Market",
      "images": [
        {
          "n": "027",
          "caption": "Welcome to Moonshade Market!"
        },
        {
          "n": "028",
          "caption": ""
        },
        {
          "n": "029",
          "caption": ""
        },
        {
          "n": "030",
          "caption": ""
        }
      ]
    },
    {
      "title": "Mountain Grove",
      "images": [
        {
          "n": "031",
          "caption": "A grove hidden between the mountains"
        },
        {
          "n": "032",
          "caption": ""
        },
        {
          "n": "033",
          "caption": "Lantern-lit trees in the grove"
        },
        {
          "n": "034",
          "caption": ""
        },
        {
          "n": "035",
          "caption": ""
        },
        {
          "n": "036",
          "caption": ""
        },
        {
          "n": "037",
          "caption": ""
        }
      ]
    },
    {
      "title": "Caves",
      "images": [
        {
          "n": "038",
          "caption": ""
        },
        {
          "n": "039",
          "caption": "A lava fall running through the caves"
        },
        {
          "n": "040",
          "caption": ""
        },
        {
          "n": "041",
          "caption": ""
        }
      ]
    },
    {
      "title": "By Night",
      "images": [
        {
          "n": "042",
          "caption": "The castle lit up at night"
        },
        {
          "n": "043",
          "caption": ""
        },
        {
          "n": "044",
          "caption": "The tower at night"
        },
        {
          "n": "045",
          "caption": ""
        },
        {
          "n": "046",
          "caption": ""
        },
        {
          "n": "047",
          "caption": "The whole spawn from above"
        }
      ]
    },
    {
      "title": "Nether & End Spawns",
      "images": [
        {
          "n": "048",
          "caption": "The Nether spawn, built around the portal"
        },
        {
          "n": "049",
          "caption": ""
        },
        {
          "n": "050",
          "caption": "The End spawn, with the dragon flying overhead!"
        },
        {
          "n": "051",
          "caption": ""
        }
      ]
    }
  ]
};
