// ============================================================
//  YOUR BUILDS: edit this list to add, remove or reorder builds.
//
//  Easiest way to add one: put the screenshots in new-screenshots/ and
//  double-click update-site.bat (see new-screenshots/README.txt).
//  After editing this file by hand, run update-site.bat too: it refreshes
//  the links and Discord previews of every photo.
//
//  title   – name of the build
//  slug    – optional: the name used in its links, woodiie.com/builds/<slug>/1.
//            Made from the title if left out; needed when two cards share a title.
//  date    – optional, e.g. "2024" ("" for none). Cards are shown in this file's order.
//  note    – small text on the card: server address, who it was for,
//            a short description… ("" for none). {count} becomes the number of photos.
//  tags    – small labels on the card, e.g. ["Spawn", "Interior"]
//  glow    – colour of the card's glow as "red, green, blue" (0–255).
//            The script suggests one; change it to whatever suits the build.
//  link    – optional link shown on the card ("" for none)
//  video   – optional video file, e.g. "videos/my-video.mp4". The card then
//            plays it when opened; the first image is used as its cover.
//  wide    – true = card spans the whole row and shows its first 3 images
//  glows   – wide cards: one glow colour for each of those 3 images
//  page    – optional page to open instead of the big image view, e.g. "riftwood"
//            (its photos are listed in riftwood-data.js and counted from there)
//  images  – one or more image addresses. The FIRST one is the cover.
//            Files in images/builds/ need a small "-thumb.webp" copy next to them
//            (the script makes it), or use Imgur links.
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
      "images/builds/new-mansion-2026-1.webp",
      "images/builds/new-mansion-2026-2.webp"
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
      "images/builds/glowing-tree-2025-1.webp",
      "images/builds/glowing-tree-2025-3.webp"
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
      "images/builds/greenhouse-2025-1.webp",
      "images/builds/glowing-tree-2025-2.webp"
    ]
  },
  {
    title: "Random Building",
    slug: "random-building-red-roof",
    date: "2025",
    note: "",
    tags: [],
    glow: "237, 105, 95",
    link: "",
    bubble: false,
    images: [
      "images/builds/random-building-2025-1.webp"
    ]
  },
  {
    title: "Random Building",
    slug: "random-building-orange-roof",
    date: "2025",
    note: "",
    tags: [],
    glow: "237, 150, 70",
    link: "",
    bubble: false,
    images: [
      "images/builds/random-building-2025-2.webp"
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
    page: "majestypvp",
    images: [
      "images/majestypvp/001.webp",
      "images/majestypvp/002.webp",
      "images/majestypvp/016.webp"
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
      "images/builds/jade-cliffs-1.webp",
      "images/builds/jade-cliffs-2.webp",
      "images/builds/jade-cliffs-3.webp",
      "images/builds/jade-cliffs-4.webp"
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
      "images/builds/hand-of-truth-1.webp"
    ]
  },
  {
    title: "Riftwood Mansion",
    date: "",
    note: "{count} photos, room by room. Look out for the hidden gnomes telling a story around the mansion!",
    tags: ["Mansion", "Interiors", "Fantasy"],
    glow: "237, 131, 97",
    link: "",
    bubble: false,
    // wide card across the whole row, with three photos; opens its own page
    wide: true,
    page: "riftwood",
    images: [
      "images/riftwood/000a.webp",
      "images/riftwood/017.webp",
      "images/riftwood/093.webp"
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
      "images/builds/airship-port-1.webp",
      "images/builds/airship-port-2.webp",
      "images/builds/airship-port-3.webp",
      "images/builds/airship-port-4.webp"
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
      "images/builds/calcite-castle-1.webp",
      "images/builds/calcite-castle-2.webp",
      "images/builds/calcite-castle-3.webp",
      "images/builds/calcite-castle-4.webp",
      "images/builds/calcite-castle-5.webp",
      "images/builds/calcite-castle-6.webp"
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
      "images/builds/blockshop-1.webp",
      "images/builds/blockshop-2.webp",
      "images/builds/blockshop-3.webp",
      "images/builds/blockshop-4.webp",
      "images/builds/blockshop-5.webp",
      "images/builds/blockshop-6.webp",
      "images/builds/blockshop-7.webp",
      "images/builds/blockshop-8.webp",
      "images/builds/blockshop-9.webp",
      "images/builds/blockshop-10.webp"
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
      "images/builds/cherry-crates-1.webp"
    ]
  },
  {
    title: "Towny Server Spawn",
    slug: "towny-server-spawn-2021",
    date: "2021",
    note: "",
    tags: ["Spawn"],
    glow: "160, 230, 120",
    link: "",
    bubble: false,
    images: [
      "images/builds/towny-server-spawn-2021-1.webp",
      "images/builds/towny-server-spawn-2021-2.webp"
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
      "images/builds/small-faction-spawn-1.webp",
      "images/builds/small-faction-spawn-2.webp",
      "images/builds/small-faction-spawn-3.webp",
      "images/builds/small-faction-spawn-4.webp",
      "images/builds/small-faction-spawn-5.webp",
      "images/builds/small-faction-spawn-6.webp",
      "images/builds/small-faction-spawn-7.webp"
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
      "images/builds/berk-spawn-1.webp",
      "images/builds/berk-spawn-2.webp",
      "images/builds/berk-spawn-3.webp",
      "images/builds/berk-spawn-4.webp",
      "images/builds/berk-spawn-5.webp",
      "images/builds/berk-spawn-6.webp",
      "images/builds/berk-spawn-7.webp"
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
      "images/builds/towny-spawn-2.webp",
      "images/builds/towny-spawn-1.webp",
      "images/builds/towny-spawn-3.webp",
      "images/builds/towny-spawn-4.webp",
      "images/builds/towny-spawn-5.webp",
      "images/builds/towny-spawn-6.webp",
      "images/builds/towny-spawn-7.webp",
      "images/builds/towny-spawn-8.webp",
      "images/builds/towny-spawn-9.webp",
      "images/builds/towny-spawn-10.webp",
      "images/builds/towny-spawn-11.webp",
      "images/builds/towny-spawn-12.webp",
      "images/builds/towny-spawn-13.webp",
      "images/builds/towny-spawn-14.webp"
    ]
  },
  {
    title: "Towny Server Spawn",
    slug: "towny-server-spawn-2018",
    date: "2018",
    note: "",
    tags: ["Spawn"],
    glow: "131, 197, 237",
    link: "",
    bubble: false,
    // wide card across the whole row, showing its first 3 photos
    wide: true,
    images: [
      "images/builds/server-spawn-1.webp",
      "images/builds/server-spawn-2.webp",
      "images/builds/server-spawn-3.webp",
      "images/builds/server-spawn-4.webp",
      "images/builds/server-spawn-5.webp",
      "images/builds/server-spawn-6.webp",
      "images/builds/server-spawn-7.webp",
      "images/builds/server-spawn-8.webp",
      "images/builds/server-spawn-9.webp"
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
      "images/builds/skyblock-spawn-1.webp",
      "images/builds/skyblock-spawn-2.webp",
      "images/builds/skyblock-spawn-3.webp"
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
      "images/builds/first-palace-1.webp"
    ]
  },
  {
    title: "Random Building",
    slug: "random-building-longhouse",
    date: "",
    note: "",
    tags: [],
    glow: "200, 110, 95",
    link: "",
    bubble: false,
    images: [
      "images/builds/random-building-3.webp"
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
      "images/builds/duels-1.webp"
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
      "images/builds/hall-of-fame-1.webp"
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
      "images/builds/oriental-ish-1.webp",
      "images/builds/oriental-ish-2.webp",
      "images/builds/oriental-ish-3.webp",
      "images/builds/oriental-ish-4.webp",
      "images/builds/oriental-ish-5.webp",
      "images/builds/oriental-ish-6.webp"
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
