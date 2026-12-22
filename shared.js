// Small helpers used by every page. Loaded before the other scripts.
// You shouldn't need to edit this file.

// Address of the site's top folder. All pictures and links are built from it, so
// they keep working while the address bar shows e.g. /riftwood/grand-hall/3
const ROOT = new URL(".", document.currentScript.src).href;
const at = path => new URL(path, ROOT).href;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// "Mansion Lord's Study" -> "mansion-lords-study" (update_site.py does exactly the same)
const slug = s => s.normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Address of a page, e.g. pageLink("riftwood")
const pageLink = name => ROOT + name + (location.protocol === "file:" ? "/index.html" : "");

// The part of the address after the site's name, e.g. "riftwood/grand-hall/3"
const addressPath = () => decodeURI(location.href.split(/[?#]/)[0]).slice(decodeURI(ROOT).length).replace(/\/?(index\.html)?$/, "");

// Links (and the tab icon) written in the page itself: fix them to the full address straight away
document.querySelectorAll("a[href], link[href]").forEach(a => {
  if (a.rel === "stylesheet" || a.rel === "preload" || a.getAttribute("href").startsWith("#")) return;
  a.href = a.href;
});

document.getElementById("year").textContent = new Date().getFullYear();
