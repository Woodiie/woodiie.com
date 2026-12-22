"""
Keeps woodiie.com up to date. Double-click update-site.bat to run it.

1. New screenshots in new-screenshots/ become cards (or pages): compressed to WebP,
   with small copies, a suggested glow colour and an entry in builds.js.
2. The shared footer and hidden message (tools/parts/) are put on every page.
3. Every photo gets its own small page, so woodiie.com/riftwood/grand-hall/3 works and
   shows that photo as the preview when the link is shared (e.g. on Discord).
4. Pictures that nothing uses anymore can be removed (it asks first).

It never changes your text, colours or card order in builds.js, only adds to it.
"""
import colorsys, hashlib, html, re, shutil, subprocess, sys, unicodedata
from datetime import datetime
from pathlib import Path

SITE = "https://woodiie.com/"
HOME_TITLE = "Woodiie · A Minecraft Builder"
FULL_WIDTH = 2560         # big photos are at most this wide
QUALITY = 92              # quality of the big photos (0-100)
QUALITY_LOW_RES = 95      # ...for screenshots that are only 1920 wide or less
CARD_THUMB, PAGE_THUMB, THUMB_QUALITY = 960, 640, 86

ROOT = Path(__file__).resolve().parent.parent
PARTS = ROOT / "tools" / "parts"
INBOX = ROOT / "new-screenshots"
MARK = "<!-- made by tools/update_site.py: changes here are overwritten -->"
PICTURES = {".png", ".jpg", ".jpeg", ".webp"}
RESERVED = {"builds", "images", "fonts", "videos", "tools", "new-screenshots"}
RETIRED = ["riftwood.js", "riftwood.html"]   # old files the site no longer uses

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8", errors="replace")

try:
    from PIL import Image, ImageOps
except ImportError:
    print("First run: installing Pillow, which reads and compresses the pictures…")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "--quiet", "Pillow"])
    from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None


class Problem(Exception):
    """Something the user can fix; shown without technical details."""


# ---------------------------------------------------------------- small helpers

def read(path):
    return path.read_text(encoding="utf-8").replace("\r\n", "\n")

def write(path, text):
    """Writes only when something changed, so GitHub Desktop shows real changes only."""
    if path.exists() and read(path) == text:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(text.encode("utf-8"))
    return True

def slugify(text):
    """'Mansion Lord's Study' -> 'mansion-lords-study' (shared.js does exactly the same)"""
    text = unicodedata.normalize("NFKD", text)
    text = re.sub("[\u0300-\u036f'’]", "", text).lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")

def natural(path):
    """Sorts 2 before 10, and a file called 'cover…' before everything."""
    name = path.name.lower()
    return (not name.startswith("cover"), [int(p) if p.isdigit() else p for p in re.split(r"(\d+)", name)])

def quoted(text):
    return '"' + text.replace("\\", "\\\\").replace('"', '\\"') + '"'

def pictures_in(folder):
    return sorted((f for f in folder.iterdir() if f.is_file() and f.suffix.lower() in PICTURES), key=natural)


# ---------------------------------------------------------------- reading builds.js and the data files

class Node:
    """A value in a .js data file, remembering where it is so things can be added to it."""
    def __init__(self, value, start, end, items=None):
        self.value, self.start, self.end, self.items = value, start, end, items

class Reader:
    TOKEN = re.compile(r'''\s+|//[^\n]*|/\*.*?\*/''', re.S)

    def __init__(self, text, name):
        self.t, self.i, self.name = text, 0, name

    def fail(self, what):
        line = self.t.count("\n", 0, self.i) + 1
        raise Problem(f"{self.name}, line {line}: {what}. Check for a missing comma, quote or bracket just above.")

    def skip(self):
        while m := self.TOKEN.match(self.t, self.i):
            self.i = m.end()

    def value(self):
        self.skip()
        start, c = self.i, self.t[self.i:self.i + 1]
        if c in "{[" and c:
            close, items = {"{": "}", "[": "]"}[c], {} if c == "{" else []
            self.i += 1
            while True:
                self.skip()
                if self.t[self.i:self.i + 1] == close:
                    self.i += 1
                    break
                if c == "{":
                    m = re.compile(r'"([^"]*)"|([A-Za-z_$][\w$]*)').match(self.t, self.i)
                    if not m:
                        self.fail("expected a name such as title")
                    self.i = m.end()
                    self.skip()
                    if self.t[self.i:self.i + 1] != ":":
                        self.fail(f"expected : after {m[1] or m[2]}")
                    self.i += 1
                    items[m[1] or m[2]] = self.value()
                else:
                    items.append(self.value())
                self.skip()
                if self.t[self.i:self.i + 1] == ",":
                    self.i += 1
                elif self.t[self.i:self.i + 1] != close:
                    self.fail(f"expected , or {close}")
            plain = {k: v.value for k, v in items.items()} if c == "{" else [v.value for v in items]
            return Node(plain, start, self.i, items)
        if c in "\"'`" and c:
            m = re.compile(c + r"((?:\\.|[^\\" + c + r"])*)" + c, re.S).match(self.t, self.i)
            if not m or (c != "`" and "\n" in m[1]):
                self.fail("a text is missing its closing quote")
            self.i = m.end()
            text = re.sub(r"\\(u([0-9a-fA-F]{4})|.)", lambda e: chr(int(e[2], 16)) if e[2] else {"n": "\n"}.get(e[1], e[1]), m[1])
            return Node(text, start, self.i)
        m = re.compile(r"true|false|null|-?\d+(?:\.\d+)?").match(self.t, self.i)
        if not m:
            self.fail("could not read this value")
        self.i = m.end()
        word = m[0]
        words = {"true": True, "false": False, "null": None}
        return Node(words[m[0]] if m[0] in words else float(m[0]) if "." in m[0] else int(m[0]), start, self.i)

class DataFile:
    def __init__(self, path, start):
        self.path, self.start = path, start
        self.text = read(path)
        self.parse()

    def parse(self):
        m = re.search(self.start, self.text)
        if not m:
            raise Problem(f"{self.path.name}: could not find its list")
        reader = Reader(self.text, self.path.name)
        reader.i = m.end()
        self.node = reader.value()

    def insert(self, position, text):
        self.text = self.text[:position] + text + self.text[position:]
        self.parse()
        write(self.path, self.text)

    def append_to(self, node, text, indent):
        """Adds text as the last item of a [list]."""
        if node.items:
            self.insert(node.items[-1].end, f",\n{indent}{text}")
        else:
            self.insert(node.start + 1, f"\n{indent}{text}\n{indent[2:]}")

def load():
    builds = DataFile(ROOT / "builds.js", r"const BUILDS = ")
    tours = {}
    for path in sorted(ROOT.glob("*-data.js")):
        key = path.name[:-len("-data.js")]
        tours[key] = DataFile(path, r"TOURS(?:\." + re.escape(key) + r"|\[" + re.escape(quoted(key)) + r"\]) = ")
    return builds, tours


# ---------------------------------------------------------------- pictures

def open_picture(path):
    im = ImageOps.exif_transpose(Image.open(path))
    return im.convert("RGB")

def shrink(im, width):
    return im if im.width <= width else im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)

def save_webp(im, path, quality):
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        im.save(path, "WEBP", quality=quality, method=6, use_sharp_yuv=True)
    except TypeError:
        im.save(path, "WEBP", quality=quality, method=6)

def add_picture(source, target, thumb_width):
    im = open_picture(source)
    save_webp(shrink(im, FULL_WIDTH), target, QUALITY if im.width > 1920 else QUALITY_LOW_RES)
    save_webp(shrink(im, thumb_width), thumb_of(target), THUMB_QUALITY)
    print(f"    {source.name} -> {target.relative_to(ROOT).as_posix()}")
    return im

def thumb_of(path):
    return path.with_name(path.stem + "-thumb.webp")

def suggest_glows(im):
    """The most vivid colours of the build itself, best first: the middle of the picture counts most, and
    blue sky and green grass count little, because they are in nearly every screenshot."""
    w, h = 64, 36
    small = im.resize((w, h), Image.BOX)
    pixels = small.load()
    buckets = {}
    for y in range(h):
        for x in range(w):
            r, g, b = (v / 255 for v in pixels[x, y])
            hue, sat, val = colorsys.rgb_to_hsv(r, g, b)
            if sat < 0.15 or val < 0.2:
                continue
            dx, dy = (x / w - 0.5) / 0.3, (y / h - 0.5) / 0.32
            weight = sat * sat * val * (0.15 + 0.85 * 2.718 ** -(dx * dx + dy * dy))
            degrees = hue * 360
            if 185 <= degrees <= 235 and sat < 0.65:
                weight *= 0.12 if y < h * 0.6 else 0.4      # sky, water
            elif 65 <= degrees <= 140:
                weight *= 0.3                               # grass, leaves
            for shift, share in ((0, 1), (-1, 0.5), (1, 0.5)):
                k = buckets.setdefault((int(degrees // 15) + shift) % 24, [0, 0, 0, 0])
                k[0] += weight * share
                for n, v in enumerate((r, g, b)):
                    k[n + 1] += v * weight * share
    if not buckets:
        return ["255, 200, 140"]
    glows, hues = [], []
    for total, *rgb in sorted(buckets.values(), key=lambda k: -k[0]):
        hue, sat, _ = colorsys.rgb_to_hsv(*(v / total for v in rgb))
        if len(glows) == 3 or any(min(abs(hue - h), 1 - abs(hue - h)) < 0.11 for h in hues):
            continue        # too much like one we already have
        hues.append(hue)
        glows.append(", ".join(str(round(v * 255)) for v in colorsys.hsv_to_rgb(hue, min(0.6, max(0.25, sat)), 0.93)))   # bright and soft, like light
    return glows

def suggest_glow(im):
    return suggest_glows(im)[0]


# ---------------------------------------------------------------- 1. new screenshots

def split_name(name):
    """'Airship Port (2022)' -> ('Airship Port', '2022')"""
    m = re.match(r"^(.*?)\s*\((\d{4})\)$", name.strip())
    return (m[1], m[2]) if m else (name.strip(), "")

def year_of(files):
    years = [m[1] for f in files if (m := re.search(r"(20\d\d)-\d\d-\d\d", f.name))]
    return max(years, default="")

def caption_of(path):
    """A file named by hand gives a caption; '2022-11-30_23.57.40' or 'IMG_123' does not."""
    name = re.sub(r"^\d+\s*[-.–_ ]\s*(?=\D)", "", path.stem).strip()
    if re.fullmatch(r"(huge_)?\d{4}-\d\d-\d\d.*|cover|untitled|[\W\d_]*|(img|image|screenshot)?[\W\d_]*", name, re.I) or " " not in name:
        return ""
    return name

def chapter_title(folder):
    return re.sub(r"^\d+\s*[-.–_ ]\s*", "", folder.name).strip()

def card_slug(build):
    return build.get("slug") or slugify(build["title"])

def next_numbers(folder, prefix, count):
    used = [int(m[1]) for f in folder.glob(f"{prefix}*.webp") if (m := re.fullmatch(re.escape(prefix) + r"(\d+)", f.stem))]
    first = max(used, default=0) + 1
    return range(first, first + count)

def add_card(builds, title, year, images, glows, page=None, others=()):
    taken = {card_slug(b) for b in builds.node.value}
    name = slugify(title)
    if name in taken:
        name = f"{name}-{year}" if year and f"{name}-{year}" not in taken else name
        n = 2
        while name in taken:
            name, n = f"{slugify(title)}-{n}", n + 1
    lines = [f"title: {quoted(title)},"]
    if name != slugify(title):
        lines.append(f"slug: {quoted(name)},")
    lines += [f"date: {quoted(year)},", 'note: "",', "tags: [],",
              f"glow: {quoted(glows[0])},   // suggested by the script" + (", other options: " + " or ".join(quoted(o) for o in others) if others else ""),
              'link: "",', "bubble: false,"]
    if page:
        lines += ["// wide card across the whole row, with three photos; opens its own page", "wide: true,", f"page: {quoted(page)},"]
    lines.append("images: [\n" + ",\n".join(f"      {quoted(i)}" for i in images) + "\n    ]" + ("," if page else ""))
    if page:
        lines.append("glows: [" + ", ".join(quoted(g) for g in glows) + "]")
    block = "  {\n    " + "\n    ".join(lines) + "\n  }"
    # newest first: goes above the first card that is the same age or older
    for item in builds.node.items:
        date = item.value.get("date", "")
        if year and date.isdigit() and int(date) <= int(year):
            line = builds.text.rindex("\n", 0, item.start) + 1
            builds.insert(line, block + ",\n")
            return name
    if builds.node.items:
        builds.insert(builds.node.items[-1].end, ",\n" + block)
    else:
        builds.insert(builds.node.start + 1, "\n" + block + "\n")
    return name

def new_card(folder, builds):
    title, year = split_name(folder.name)
    files = pictures_in(folder)
    matches = [i for i in builds.node.items if not i.value.get("page") and (
        card_slug(i.value) == slugify(folder.name) or (i.value["title"].lower() == title.lower() and (not year or i.value.get("date") == year)))]
    if len(matches) > 1:
        names = ", ".join(card_slug(i.value) for i in matches)
        raise Problem(f'More than one card is called "{title}". Name the folder after one of these instead: {names}')
    images = ROOT / "images" / "builds"
    if matches:
        card = matches[0]
        print(f'  Adding {len(files)} photo(s) to the card "{title}":')
        position = builds.node.items.index(card)
        prefix = card_slug(card.value) + "-"
        for source, n in zip(files, next_numbers(images, prefix, len(files))):
            add_picture(source, images / f"{prefix}{n}.webp", CARD_THUMB)
            builds.append_to(builds.node.items[position].items["images"], quoted(f"images/builds/{prefix}{n}.webp"), "      ")
        return
    year = year or year_of(files)
    print(f'  New card "{title}"{f" ({year})" if year else ""}:')
    base = slugify(title)
    if any(card_slug(b) == base for b in builds.node.value) and year:
        base += f"-{year}"
    prefix, paths, cover = base + "-", [], None
    for source, n in zip(files, next_numbers(images, prefix, len(files))):
        im = add_picture(source, images / f"{prefix}{n}.webp", CARD_THUMB)
        cover = cover or suggest_glows(im)
        paths.append(f"images/builds/{prefix}{n}.webp")
    add_card(builds, title, year, paths, cover[:1], others=cover[1:])
    print(f"    suggested glow colour: {cover[0]}")

def photo_text(n, caption, pad):
    return f'{{\n{pad}  "n": {quoted(n)},\n{pad}  "caption": {quoted(caption)}\n{pad}}}'

def section_text(title, photos):
    listed = ",\n        ".join(photo_text(n, c, "        ") for n, c in photos)
    return f'{{\n      "title": {quoted(title)},\n      "images": [\n        {listed}\n      ]\n    }}'

def new_page(folder, builds, tours):
    title, year = split_name(folder.name)
    chapters = sorted((d for d in folder.iterdir() if d.is_dir() and pictures_in(d)), key=natural)
    loose = pictures_in(folder)
    key = next((k for k, t in tours.items() if k == slugify(title) or t.node.value["title"].lower() == title.lower()), None)
    images = ROOT / "images" / (key or slugify(title))

    def convert(files):
        done = []
        for source, n in zip(files, next_numbers(images, "", len(files))):
            im = add_picture(source, images / f"{n:03d}.webp", PAGE_THUMB)
            done.append((f"{n:03d}", caption_of(source), im))
        return done

    if key:
        tour = tours[key]
        if loose:
            raise Problem(f'Put the new photos for "{title}" in a subfolder named after the section they belong to.')
        for chapter in chapters:
            name = chapter_title(chapter)
            print(f'  Adding to "{title}", section "{name}":')
            photos = convert(pictures_in(chapter))
            sections = tour.node.items["sections"]
            found = next((i for i, s in enumerate(sections.value) if slugify(s["title"]) == slugify(name) or s.get("slug") == slugify(name)), None)
            if found is None:
                tour.append_to(sections, section_text(name, [p[:2] for p in photos]), "    ")
            else:
                for n, caption, _ in photos:
                    tour.append_to(tour.node.items["sections"].items[found].items["images"], photo_text(n, caption, "        "), "        ")
        return

    key = slugify(title)
    if key in RESERVED or not key or not re.match(r"[a-z]", key):
        raise Problem(f'A page can\'t be called "{title}". Rename the folder.')
    print(f'  New page "{title}" with {len(chapters)} section(s):')
    year = year or year_of([f for c in chapters for f in pictures_in(c)] + loose)
    sections, first = [], []
    if loose:
        photos = convert(loose)
        sections.append(section_text("Overview", [p[:2] for p in photos]))
        first += [(n, suggest_glow(im)) for n, _, im in photos[:3]]
    for chapter in chapters:
        photos = convert(pictures_in(chapter))
        sections.append(section_text(chapter_title(chapter), [p[:2] for p in photos]))
        first += [(n, suggest_glow(im)) for n, _, im in photos[:3 if not first else 1]]
    first = first[:3]
    glow = first[0][1]
    listed = ",\n    ".join(sections)
    ref = f".{key}" if re.fullmatch(r"[a-z_]\w*", key) else f"[{quoted(key)}]"
    write(ROOT / f"{key}-data.js", f"""// ============================================================
//  {title.upper()} page: sections and photos.
//  Works just like riftwood-data.js: edit titles, captions and order freely,
//  then run update-site.bat.
// ============================================================

var TOURS = TOURS || {{}};

TOURS{ref} = {{
  title: {quoted(title)},
  description: {quoted(f"{title}: a tour of a Minecraft build by Woodiie.")},
  unit: "chapters",
  glow: {quoted(glow)},     // border and glow of the big photo view
  accent: {quoted(glow)},   // highlight colour of the page itself
  hero: {{ image: "images/{key}/{first[0][0]}.webp" }},
  preview: "images/{key}/{first[0][0]}.webp",
  sections: [
    {listed}
  ]
}};
""")
    add_card(builds, title, year, [f"images/{key}/{n}.webp" for n, _ in first], [g for _, g in first], page=key)
    print(f"    suggested glow colour: {glow}")

def take_in_new_screenshots(builds, tours):
    if not INBOX.exists():
        return
    folders = sorted((d for d in INBOX.iterdir() if d.is_dir() and d.name != "done"), key=natural)
    loose = pictures_in(INBOX)
    if loose:
        print(f"  Skipped {len(loose)} picture(s) lying directly in new-screenshots/: put them in a folder named after the build.")
    for folder in folders:
        has_chapters = any(d.is_dir() and pictures_in(d) for d in folder.iterdir())
        if not has_chapters and not pictures_in(folder):
            print(f'  "{folder.name}" has no pictures in it, skipped.')
            continue
        (new_page(folder, builds, tours) if has_chapters else new_card(folder, builds))
        done = INBOX / "done"
        done.mkdir(exist_ok=True)
        target, n = done / folder.name, 2
        while target.exists():
            target, n = done / f"{folder.name} ({n})", n + 1
        shutil.move(str(folder), str(target))


# ---------------------------------------------------------------- 2 and 3. the pages

def size_of(path, seen={}):
    if path not in seen:
        with Image.open(ROOT / path) as im:
            seen[path] = im.size
    return seen[path]

def preview_tags(title, description, image, address, home=None):
    """What Discord and others show when the link is shared."""
    e = lambda s: html.escape(s, quote=True)
    if image.startswith("http"):
        picture = [f'<meta property="og:image" content="{e(image)}">']
    else:
        w, h = size_of(image)
        picture = [f'<meta property="og:image" content="{SITE}{e(image)}">',
                   f'<meta property="og:image:width" content="{w}">', f'<meta property="og:image:height" content="{h}">']
    lines = ['<meta property="og:site_name" content="woodiie.com">', '<meta property="og:type" content="website">',
             f'<meta property="og:title" content="{e(title)}">', f'<meta property="og:description" content="{e(description)}">',
             f'<meta property="og:url" content="{SITE}{address}">', *picture,
             '<meta name="twitter:card" content="summary_large_image">']
    if home is not None:
        lines.append(f'<link rel="canonical" href="{SITE}{home}">')
    return "<!-- preview -->\n  " + "\n  ".join(lines) + "\n  <!-- /preview -->"

def between(text, name, new):
    pattern = re.compile(rf"<!-- {name}\b.*?-->.*?<!-- /{name} -->", re.S)
    if not pattern.search(text):
        raise Problem(f"index.html: the <!-- {name} --> … <!-- /{name} --> lines are missing")
    return pattern.sub(lambda _: new, text, count=1)

def stamp_versions(text):
    """style.css -> style.css?v=1a2b3c4d, so visitors never get an old copy after a change."""
    def stamp(m):
        file = ROOT / m[2]
        if not file.exists():
            raise Problem(f"{m[2]} is missing")
        return f'{m[1]}="{m[2]}?v={hashlib.md5(read(file).encode()).hexdigest()[:8]}"'
    return re.sub(r'(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"', stamp, text)

def deeper(text, levels):
    """Same page, but for an address some folders down: images/x -> ../../images/x"""
    up = "../" * levels
    return re.sub(r'\b(src|href|poster)="(?![a-z]+:|#|/)(?:\./)?([^"]*)"', lambda m: f'{m[1]}="{up}{m[2] or ("./" if not up else "")}"', text)

def variant(page, title, description, image, address, home):
    text = re.sub(r"<title>.*?</title>", lambda _: f"<title>{html.escape(title)}</title>", page, count=1)
    text = re.sub(r'(<meta name="description" content=").*?(">)', lambda m: m[1] + html.escape(description, quote=True) + m[2], text, count=1)
    text = between(text, "preview", preview_tags(title, description, image, address, home))
    text = text.replace("</head>", f"  {MARK}\n</head>", 1)
    return deeper(text, address.count("/") + 1)

def build_pages(builds, tours):
    footer, message = read(PARTS / "footer.html"), read(PARTS / "hidden-message.html")
    icon, template = read(PARTS / "youtube-icon.html").strip(), read(PARTS / "tour-page.html")
    made = {}

    # main page: index.html is yours to edit, only the shared bits are refreshed
    home = read(ROOT / "index.html")
    home = re.sub(r"(<!DOCTYPE html>\n)(?:<!--.*?-->\n)?", lambda m: m[1] + message, home, count=1, flags=re.S)
    home = between(home, "footer", f"<!-- footer: shared by all pages, edit tools/parts/footer.html -->\n{footer}    <!-- /footer -->")
    home = between(home, "tours", "<!-- tours: the pages' photo lists, for counting -->\n"
                   + "".join(f'  <script src="{k}-data.js"></script>\n' for k in tours) + "  <!-- /tours -->")
    description = re.search(r'<meta name="description" content="(.*?)"', home)[1]
    home = between(home, "preview", preview_tags(HOME_TITLE, html.unescape(description), "images/preview.jpg", ""))
    home = stamp_versions(home)
    write(ROOT / "index.html", home)

    # one page per photo on the cards: /builds/towny-spawn/3
    for b in builds.node.value:
        if b.get("page"):
            continue
        name, total = card_slug(b), len(b["images"])
        about = b.get("note", "").replace("{count}", str(total)) or f'{b["title"]}{", " + b["date"] if b.get("date") else ""}: a Minecraft build by Woodiie.'
        for n, image in enumerate(b["images"], 1):
            title = f'{b["title"]}{f" {n}/{total}" if total > 1 else ""} · Woodiie'
            made[f"builds/{name}/{n}"] = variant(home, title, about, image, f"builds/{name}/{n}", "")
        made[f"builds/{name}"] = variant(home, f'{b["title"]} · Woodiie', about, b["images"][0], f"builds/{name}", "")

    # the tour pages, their sections and their photos: /riftwood, /riftwood/grand-hall, /riftwood/grand-hall/3
    for key, tour in tours.items():
        t = tour.node.value
        e = lambda s: html.escape(s, quote=True)
        hero = t.get("hero") or {}
        media = (f'<video src="{e(hero["video"])}" poster="{e(hero.get("poster", ""))}" autoplay muted loop playsinline disablepictureinpicture></video>'
                 if hero.get("video") else f'<img src="{e(hero.get("image", t["preview"]))}" alt="">')
        walk = (f'      <a class="rw-video" href="{e(t["walkthrough"])}" target="_blank" rel="noopener">\n        {icon}\n'
                "        <span>Full Walkthrough Video</span>\n      </a>\n") if t.get("walkthrough") else ""
        fill = {"hidden-message": message, "title": html.escape(t["title"], quote=False), "description": e(t["description"]), "key": key,
                "accent": f' style="--glow: {e(t["accent"])}"' if t.get("accent") else "", "hero": media, "youtube-icon": icon,
                "unit": e(t["unit"]), "walkthrough": walk, "footer": footer}
        page = re.sub(r"\{\{([\w-]+)\}\}", lambda m: fill[m[1]], template)
        page = stamp_versions(page)
        made[key] = variant(page, f'{t["title"]} · Woodiie', t["description"], t["preview"], key, None)
        ids = set()
        for s in t["sections"]:
            sid, total = s.get("slug") or slugify(s["title"]), len(s["images"])
            if sid in ids:
                raise Problem(f'{key}-data.js: two sections are both called "{sid}" in links. Give one of them a "slug".')
            ids.add(sid)
            about = f'{s["title"]} in {t["title"]}, a Minecraft build by Woodiie.'
            for n, p in enumerate(s["images"], 1):
                made[f"{key}/{sid}/{n}"] = variant(page, f'{s["title"]} {n}/{total} · {t["title"]} · Woodiie', p["caption"] or about,
                                                   f'images/{key}/{p["n"]}.webp', f"{key}/{sid}/{n}", key)
            made[f"{key}/{sid}"] = variant(page, f'{s["title"]} · {t["title"]} · Woodiie', about,
                                           f'images/{key}/{s["images"][0]["n"]}.webp', f"{key}/{sid}", key)

    changed = sum(write(ROOT / address / "index.html", text) for address, text in made.items())
    # pages of photos that were removed or renamed
    gone = 0
    for top in ["builds", *tours]:
        for old in list((ROOT / top).rglob("index.html")) if (ROOT / top).exists() else []:
            if old.parent.relative_to(ROOT).as_posix() not in made and MARK in read(old):
                old.unlink()
                gone += 1
                for folder in [old.parent, *old.parent.parents]:
                    if folder == ROOT or any(folder.iterdir()):
                        break
                    folder.rmdir()
    print(f"  {len(made)} addresses: {changed} new or changed, {gone} removed.")


# ---------------------------------------------------------------- checks and clean-up

def used_pictures(builds, tours):
    used = [i for b in builds.node.value for i in b["images"]]
    for key, t in tours.items():
        used += [f'images/{key}/{p["n"]}.webp' for s in t.node.value["sections"] for p in s["images"]]
    return [u for u in used if not u.startswith("http")]

def check(builds, tours):
    names = {}
    for b in builds.node.value:
        if not b.get("images"):
            raise Problem(f'builds.js: "{b["title"]}" has no images')
        if b.get("page") and b["page"] not in tours:
            raise Problem(f'builds.js: "{b["title"]}" opens the page "{b["page"]}", but {b["page"]}-data.js doesn\'t exist')
        name = card_slug(b)
        if name in names and not b.get("page"):
            raise Problem(f'builds.js: two cards would both get the link builds/{name}. Give one of them its own  slug: "…",')
        names[name] = b
    for path in dict.fromkeys(used_pictures(builds, tours)):
        file = ROOT / path
        if not file.exists():
            raise Problem(f"The picture {path} is listed but the file is missing")
        if file.suffix != ".webp":
            raise Problem(f"{path}: use the .webp version (put the original in new-screenshots/ and let the script make it)")
        if not thumb_of(file).exists():
            save_webp(shrink(open_picture(file), CARD_THUMB if path.startswith("images/builds/") else PAGE_THUMB), thumb_of(file), THUMB_QUALITY)
            print(f"  Made the missing small copy of {path}")

def clean_up(builds, tours):
    keep = set()
    for path in used_pictures(builds, tours):
        keep |= {path, thumb_of(Path(path)).as_posix()}
    everything = "\n".join(read(f) for f in [*ROOT.glob("*.js"), *ROOT.glob("*.css"), ROOT / "index.html", *(ROOT / k / "index.html" for k in tours)])
    unused = [f for folder in ["builds", *tours] for f in sorted((ROOT / "images" / folder).glob("*"))
              if f.is_file() and f.suffix.lower() in PICTURES
              and f.relative_to(ROOT).as_posix() not in keep and f.relative_to(ROOT).as_posix() not in everything]
    unused += [ROOT / f for f in RETIRED if (ROOT / f).exists()]
    if not unused:
        return
    size = sum(f.stat().st_size for f in unused) / 1024 / 1024
    print(f"\n{len(unused)} file(s) aren't used by the site anymore ({size:.0f} MB), for example:")
    for f in unused[:6]:
        print(f"    {f.relative_to(ROOT).as_posix()}")
    if not sys.stdin or not sys.stdin.isatty():
        return
    if input("Delete them? GitHub keeps earlier versions of anything you've committed. Type y and press Enter: ").strip().lower() in ("y", "yes"):
        for f in unused:
            f.unlink()
        print(f"  Deleted {len(unused)} file(s).")
    else:
        print("  Kept them.")


def main():
    builds, tours = load()
    print("New screenshots…")
    take_in_new_screenshots(builds, tours)
    builds, tours = load()
    print("Checking the pictures…")
    check(builds, tours)
    print("Updating the pages…")
    build_pages(builds, tours)
    clean_up(builds, tours)
    print("\nAll done! Commit and push in GitHub Desktop to put it online.")

if __name__ == "__main__":
    try:
        main()
    except Problem as p:
        print(f"\nSTOPPED: {p}")
        sys.exit(1)
