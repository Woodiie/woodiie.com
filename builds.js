// ============================================================
//  YOUR BUILDS: edit this list to add, remove or reorder builds.
//
//  title   – name of the build
//  date    – optional, e.g. "August 2024" ("" for none)
//  note    – small text on the card: server address, who it was for,
//            a short description… ("" for none)
//  tags    – small labels on the card, e.g. ["Spawn", "Interior"]
//  link    – optional link shown on the card ("" for none)
//  images  – one or more image addresses. The FIRST one is the cover.
//            Imgur links work, or use your own files like "images/my-build.jpg".
//  bubble  – true = show this build as a floating bubble on the start page
//            (the first 6 with bubble: true are used, 3 on each side)
// ============================================================

const BUILDS = [
  {
    title: "Jade Cliffs Spawn",
    date: "",
    note: "",
    tags: ["Spawn"],
    link: "",
    bubble: true,
    images: [
      "https://i.imgur.com/xeqTzBZ.jpeg",
      "https://i.imgur.com/ZC9mzdH.jpeg"
    ]
  },
  {
    title: "MajestyPVP Spawn",
    date: "",
    note: "",
    tags: ["Spawn", "Exterior"],
    link: "",
    bubble: true,
    images: [
      "https://i.imgur.com/rZxfXDJ.jpeg",
      "https://i.imgur.com/KAAbuSO.jpeg",
      "https://i.imgur.com/Sc9d9V3.jpeg"
    ]
  },
  {
    title: "MajestyPVP Spawn",
    date: "",
    note: "",
    tags: ["Spawn", "Interior"],
    link: "",
    bubble: false,
    images: [
      "https://i.imgur.com/njUPBag.jpeg",
      "https://i.imgur.com/NQUQSLX.jpeg",
      "https://i.imgur.com/LMYjGIk.jpeg",
      "https://i.imgur.com/6zUlF58.jpeg",
      "https://i.imgur.com/PjsNbtx.jpeg"
    ]
  },
  {
    title: "Calcite Castle",
    date: "",
    note: "",
    tags: ["Castle"],
    link: "",
    bubble: true,
    images: ["https://i.imgur.com/7WHu3Vq.jpeg"]
  },
  {
    title: "Rift Mansion",
    date: "",
    note: "",
    tags: ["Mansion", "Exterior"],
    link: "https://imgur.com/gallery/riftmansion-minecraft-build-showcase-JJGQ8tw",
    bubble: true,
    images: ["https://i.imgur.com/JbMEvUo.jpeg"]
  },
  {
    title: "Rift Mansion",
    date: "",
    note: "",
    tags: ["Mansion", "Interior"],
    link: "https://imgur.com/gallery/riftmansion-minecraft-build-showcase-JJGQ8tw",
    bubble: false,
    images: [
      "https://i.imgur.com/hltsri1.png",
      "https://i.imgur.com/yGSyTG1.jpeg",
      "https://i.imgur.com/FfaonoM.png",
      "https://i.imgur.com/aIgXHPL.jpeg",
      "https://i.imgur.com/WFOSUsf.png",
      "https://i.imgur.com/JX351CO.jpeg"
    ]
  },
  {
    title: "Oriental Fantasy",
    date: "",
    note: "",
    tags: ["Fantasy"],
    link: "",
    bubble: true,
    images: [
      "https://i.imgur.com/McWmlC4.jpeg",
      "https://i.imgur.com/5KKJiuD.jpeg"
    ]
  },
  {
    title: "Cherry Grove Crates Area",
    date: "",
    note: "",
    tags: ["Crates"],
    link: "",
    bubble: true,
    images: ["https://i.imgur.com/ovFsx5e.jpeg"]
  },
  {
    title: "Town Spawn",
    date: "",
    note: "",
    tags: ["Spawn", "Town"],
    link: "",
    bubble: false,
    images: ["https://i.imgur.com/jnAfp1r.jpeg"]
  },
  {
    title: "Duels Entrance",
    date: "",
    note: "",
    tags: ["Duels"],
    link: "",
    bubble: false,
    images: ["https://i.imgur.com/A3QwfIv.jpeg"]
  },
  {
    title: "Hall of Fame",
    date: "",
    note: "",
    tags: [],
    link: "",
    bubble: false,
    images: ["https://i.imgur.com/evwVAuX.jpeg"]
  },
  {
    title: "Generic Spawn",
    date: "",
    note: "",
    tags: ["Spawn"],
    link: "",
    bubble: false,
    images: ["https://i.imgur.com/Rb25F7Q.png"]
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
  file: ""
};
