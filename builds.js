// ============================================================
//  YOUR BUILDS: edit this list to add, remove or reorder builds.
//
//  title   – name of the build
//  date    – optional, e.g. "2024" ("" for none). Cards are listed newest first.
//  note    – small text on the card: server address, who it was for,
//            a short description… ("" for none)
//  tags    – small labels on the card, e.g. ["Spawn", "Interior"]
//  glow    – colour of the card's glow as "red, green, blue" (0–255),
//            picked from the screenshot. Leave "" to pick it automatically.
//  link    – optional link shown on the card ("" for none)
//  video   – optional video file, e.g. "videos/my-video.mp4". The card then
//            plays it when opened; the first image is used as its cover.
//  wide    – true = card spans the whole row and shows its first 3 images
//  page    – optional page to open instead of the big image view
//  images  – one or more image addresses. The FIRST one is the cover.
//            Use files in images/builds/ (each needs a small "-thumb.jpg" copy
//            next to it, e.g. my-build-1.jpg + my-build-1-thumb.jpg), or Imgur links.
//  bubble  – show this build as a floating bubble on the start page:
//            "left-top", "left-middle", "left-bottom",
//            "right-top", "right-middle" or "right-bottom" pins it to a spot
//            (the middle ones are bigger); true fills any spot left free;
//            false = no bubble. There are 6 spots.
// ============================================================

const BUILDS = [
  {
    title: "The Casino",
    date: "2026",
    note: "Made on The Yard's Minecraft fan-server!",
    tags: [],
    glow: "237, 203, 183",
    link: "",
    bubble: true,
    images: [
      "images/builds/new-mansion-2026-1.jpg",
      "images/builds/new-mansion-2026-2.jpg"
    ]
  },
  {
    title: "Amethyst Tree",
    date: "2025",
    note: "",
    tags: ["Organics"],
    glow: "214, 160, 237",
    link: "",
    bubble: "left-middle",
    images: [
      "images/builds/glowing-tree-2025-1.jpg",
      "images/builds/glowing-tree-2025-3.jpg"
    ]
  },
  {
    title: "Amethyst Tree Spawn",
    date: "2025",
    note: "",
    tags: [],
    glow: "174, 194, 237",
    link: "",
    bubble: "left-bottom",
    images: [
      "images/builds/greenhouse-2025-1.jpg",
      "images/builds/glowing-tree-2025-2.jpg"
    ]
  },
  {
    title: "Random Building",
    date: "2025",
    note: "",
    tags: [],
    glow: "237, 105, 95",
    link: "",
    bubble: false,
    images: [
      "images/builds/random-building-2025-1.jpg"
    ]
  },
  {
    title: "Random Building",
    date: "2025",
    note: "",
    tags: [],
    glow: "237, 150, 70",
    link: "",
    bubble: false,
    images: [
      "images/builds/random-building-2025-2.jpg"
    ]
  },
  {
    title: "MajestyPVP Spawn",
    date: "2024",
    note: "A whole spawn island: the castle, a tavern, a shop, hidden caves and the Nether and End spawns!",
    tags: ["Spawn", "Terraforming"],
    glow: "237, 193, 172",
    link: "",
    bubble: true,
    // wide card across the whole row, with three photos; opens its own page
    wide: true,
    page: "majestypvp/",
    count: 51,
    images: [
      "images/majestypvp/001.jpg",
      "images/majestypvp/002.jpg",
      "images/majestypvp/016.jpg"
    ],
    glows: ["237, 196, 179", "237, 198, 185", "237, 138, 77"]
  },
  {
    title: "Jade Cliffs Spawn",
    date: "2024",
    note: "",
    tags: ["Spawn", "Terraforming"],
    glow: "237, 171, 130",
    link: "",
    bubble: "right-middle",
    images: [
      "images/builds/jade-cliffs-1.jpg",
      "images/builds/jade-cliffs-2.jpg",
      "images/builds/jade-cliffs-3.jpg",
      "images/builds/jade-cliffs-4.jpg"
    ]
  },
  {
    title: "The Hand of Truth",
    date: "2023",
    note: "A fan video I made for Hat Films, animated with the Create Mod!",
    tags: ["Video"],
    glow: "240, 220, 110",
    link: "",
    bubble: false,
    video: "videos/The Hand of Truth.mp4",
    images: [
      "images/builds/hand-of-truth-1.jpg"
    ]
  },
  {
    title: "Riftwood Mansion",
    date: "",
    note: "145 photos, room by room. Look out for the hidden gnomes telling a story around the mansion!",
    tags: ["Mansion", "Interiors", "Fantasy"],
    glow: "237, 131, 97",
    link: "",
    bubble: false,
    // wide card across the whole row, with three photos; opens its own page
    wide: true,
    page: "riftwood/",
    count: 145,
    images: [
      "images/riftwood/000a.jpg",
      "images/riftwood/017.jpg",
      "images/riftwood/093.jpg"
    ],
    glows: ["237, 131, 97", "237, 190, 130", "237, 142, 93"]
  },
  {
    title: "Airship Port",
    date: "2022",
    note: "",
    tags: [],
    glow: "237, 160, 100",
    link: "",
    bubble: false,
    images: [
      "images/builds/airship-port-1.jpg",
      "images/builds/airship-port-2.jpg",
      "images/builds/airship-port-3.jpg",
      "images/builds/airship-port-4.jpg"
    ]
  },
  {
    title: "Calcite Castle",
    date: "2022",
    note: "",
    tags: ["Castle", "Terraforming"],
    glow: "183, 218, 237",
    link: "",
    bubble: "right-bottom",
    images: [
      "images/builds/calcite-castle-1.jpg",
      "images/builds/calcite-castle-2.jpg",
      "images/builds/calcite-castle-3.jpg",
      "images/builds/calcite-castle-4.jpg",
      "images/builds/calcite-castle-5.jpg",
      "images/builds/calcite-castle-6.jpg"
    ]
  },
  {
    title: "Blockshop",
    date: "2022",
    note: "",
    tags: ["Shop"],
    glow: "201, 237, 114",
    link: "",
    bubble: false,
    images: [
      "images/builds/blockshop-1.jpg",
      "images/builds/blockshop-2.jpg",
      "images/builds/blockshop-3.jpg",
      "images/builds/blockshop-4.jpg",
      "images/builds/blockshop-5.jpg",
      "images/builds/blockshop-6.jpg",
      "images/builds/blockshop-7.jpg",
      "images/builds/blockshop-8.jpg",
      "images/builds/blockshop-9.jpg",
      "images/builds/blockshop-10.jpg"
    ]
  },
  {
    title: "Cherry Grove Crates Area",
    date: "2021",
    note: "",
    tags: ["Crates"],
    glow: "237, 152, 126",
    link: "",
    bubble: false,
    images: [
      "images/builds/cherry-crates-1.jpg"
    ]
  },
  {
    title: "Towny Server Spawn",
    date: "2021",
    note: "",
    tags: ["Spawn"],
    glow: "160, 230, 120",
    link: "",
    bubble: false,
    images: [
      "images/builds/towny-server-spawn-2021-1.jpg",
      "images/builds/towny-server-spawn-2021-2.jpg"
    ]
  },
  {
    title: "Small Faction Spawn",
    date: "2021",
    note: "",
    tags: ["Spawn"],
    glow: "161, 210, 237",
    link: "",
    bubble: false,
    images: [
      "images/builds/small-faction-spawn-1.jpg",
      "images/builds/small-faction-spawn-2.jpg",
      "images/builds/small-faction-spawn-3.jpg",
      "images/builds/small-faction-spawn-4.jpg",
      "images/builds/small-faction-spawn-5.jpg",
      "images/builds/small-faction-spawn-6.jpg",
      "images/builds/small-faction-spawn-7.jpg"
    ]
  },
  {
    title: "How to Train Your Dragon Inspired Spawn",
    date: "2020",
    note: "",
    tags: ["Spawn"],
    glow: "237, 206, 128",
    link: "",
    bubble: false,
    images: [
      "images/builds/berk-spawn-1.jpg",
      "images/builds/berk-spawn-2.jpg",
      "images/builds/berk-spawn-3.jpg",
      "images/builds/berk-spawn-4.jpg",
      "images/builds/berk-spawn-5.jpg",
      "images/builds/berk-spawn-6.jpg",
      "images/builds/berk-spawn-7.jpg"
    ]
  },
  {
    title: "Towny Spawn",
    date: "2020",
    note: "",
    tags: ["Spawn", "Town"],
    glow: "149, 189, 237",
    link: "",
    bubble: false,
    images: [
      "images/builds/towny-spawn-2.jpg",
      "images/builds/towny-spawn-1.jpg",
      "images/builds/towny-spawn-3.jpg",
      "images/builds/towny-spawn-4.jpg",
      "images/builds/towny-spawn-5.jpg",
      "images/builds/towny-spawn-6.jpg",
      "images/builds/towny-spawn-7.jpg",
      "images/builds/towny-spawn-8.jpg",
      "images/builds/towny-spawn-9.jpg",
      "images/builds/towny-spawn-10.jpg",
      "images/builds/towny-spawn-11.jpg",
      "images/builds/towny-spawn-12.jpg",
      "images/builds/towny-spawn-13.jpg",
      "images/builds/towny-spawn-14.jpg"
    ]
  },
  {
    title: "Towny Server Spawn",
    date: "2018",
    note: "",
    tags: ["Spawn"],
    glow: "131, 197, 237",
    link: "",
    bubble: false,
    // wide card across the whole row, showing its first 3 photos
    wide: true,
    images: [
      "images/builds/server-spawn-1.jpg",
      "images/builds/server-spawn-2.jpg",
      "images/builds/server-spawn-3.jpg",
      "images/builds/server-spawn-4.jpg",
      "images/builds/server-spawn-5.jpg",
      "images/builds/server-spawn-6.jpg",
      "images/builds/server-spawn-7.jpg",
      "images/builds/server-spawn-8.jpg",
      "images/builds/server-spawn-9.jpg"
    ],
    glows: ["127, 197, 237", "195, 237, 130", "183, 237, 94"]
  },
  {
    title: "Skyblock Spawn",
    date: "2018",
    note: "",
    tags: ["Spawn"],
    glow: "176, 211, 237",
    link: "",
    bubble: false,
    images: [
      "images/builds/skyblock-spawn-1.jpg",
      "images/builds/skyblock-spawn-2.jpg",
      "images/builds/skyblock-spawn-3.jpg"
    ]
  },
  {
    title: "First Palace",
    date: "2018",
    note: "",
    tags: ["Palace"],
    glow: "189, 209, 237",
    link: "",
    bubble: false,
    images: [
      "images/builds/first-palace-1.jpg"
    ]
  },
  {
    title: "Random Building",
    date: "",
    note: "",
    tags: [],
    glow: "200, 110, 95",
    link: "",
    bubble: false,
    images: [
      "images/builds/random-building-3.jpg"
    ]
  },
  {
    title: "Duels Entrance",
    date: "",
    note: "",
    tags: ["Duels"],
    glow: "180, 205, 237",
    link: "",
    bubble: false,
    images: [
      "images/builds/duels-1.jpg"
    ]
  },
  {
    title: "Hall of Fame",
    date: "",
    note: "",
    tags: ["Terraforming"],
    glow: "237, 197, 139",
    link: "",
    bubble: false,
    images: [
      "images/builds/hall-of-fame-1.jpg"
    ]
  },
  {
    title: "Oriental-Fantasy-ish",
    date: "",
    note: "",
    tags: ["Fantasy"],
    glow: "110, 215, 175",
    link: "",
    bubble: false,
    // wide card across the whole row, showing its first 3 photos
    wide: true,
    images: [
      "images/builds/oriental-ish-1.jpg",
      "images/builds/oriental-ish-2.jpg",
      "images/builds/oriental-ish-3.jpg",
      "images/builds/oriental-ish-4.jpg",
      "images/builds/oriental-ish-5.jpg",
      "images/builds/oriental-ish-6.jpg"
    ],
    glows: ["110, 215, 175", "120, 220, 180", "110, 205, 170"]
  }
];

// ============================================================
//  BACKGROUND VIDEO behind the Builds section.
//  youtube – the video id (the part after watch?v= in the link)
//  start   – second to start from (the video loops from here)
//  file    – OR a video file in the repo, e.g. "video/riftwood.mp4".
//            If a file is set, it is used instead of YouTube.
// ============================================================
const BACKGROUND_VIDEO = {
  youtube: "c_rUnjPkbFg",
  start: 0,
  file: "videos/riftwood-bg.mp4",
  poster: "images/riftwood-bg-poster.jpg"
};
