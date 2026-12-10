/* Visitor counting for every site of the archive (14.10.2026, the user's request: how many people open each page
   and what they click). Every page of kol-toda.co.il, the book sites and the folder pages of github_autosync.py loads
   this one file from https://www.kol-toda.co.il/a.js, so the two IDs below live in one place only.
   Google Analytics 4 counts page views, and by itself (enhanced measurement) file downloads and outbound clicks.
   On top of that this file sends every link/button click as "kt_click" and every search as "search", with the GA4
   parameter names link_text / link_url / search_term, so they show in the reports without custom dimensions.
   Microsoft Clarity draws the heatmaps (where on the page people click and how far they scroll). */
(function () {
  var GA = "G-BLKB4BGGGD";      // Google Analytics measurement ID, G-XXXXXXXXXX
  var CLARITY = "yxmxunxftc";   // Microsoft Clarity project ID
  if (window.__ktA) return;            // loaded twice on one page
  window.__ktA = 1;
  var h = location.hostname || "";
  if (!h || h === "localhost" || /^127\./.test(h)) return;   // a page opened from the disk or a local check

  if (GA) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", GA);
  }
  if (CLARITY) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY);
  }
  if (!GA) return;

  function ev(name, params) { try { gtag("event", name, params); } catch (e) {} }
  function txt(el) {
    var t = (el.getAttribute("aria-label") || el.innerText || el.title || el.getAttribute("alt") || "").replace(/\s+/g, " ").trim();
    if (!t) { var img = el.querySelector && el.querySelector("img[alt]"); if (img) t = img.getAttribute("alt"); }
    return t.slice(0, 100);
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("a[href],button,[role=button],summary");
    if (!el) return;
    var href = el.getAttribute("href") || "";
    if (href && href.charAt(0) !== "#" && !/^javascript:/i.test(href)) {
      try { href = new URL(href, location.href).href; } catch (x) {}
    }
    ev("kt_click", { link_text: txt(el), link_url: href.slice(0, 300), element: el.tagName.toLowerCase() });
  }, true);

  // searches: once the visitor stops typing for 1.5 s, or leaves the box
  var timer, last = "";
  function sendSearch(box) {
    var q = (box.value || "").trim();
    if (q.length < 2 || q === last) return;
    last = q;
    ev("search", { search_term: q.slice(0, 100) });
  }
  function isSearch(el) {
    return el && el.tagName === "INPUT" &&
      (el.type === "search" || /search|חיפוש|q$/i.test((el.id || "") + " " + (el.name || "") + " " + (el.placeholder || "")));
  }
  document.addEventListener("input", function (e) {
    if (!isSearch(e.target)) return;
    clearTimeout(timer);
    var box = e.target;
    timer = setTimeout(function () { sendSearch(box); }, 1500);
  }, true);
  document.addEventListener("change", function (e) { if (isSearch(e.target)) sendSearch(e.target); }, true);
})();

/* The file viewer (6.12.2026, the user's request: "every file opens through a viewer, with a nice full screen and a pen").
   A click on a PDF, Word or PowerPoint file, a Google Drive file or a Google Slides deck opens
   https://www.kol-toda.co.il/view/ instead of the browser's or Drive's own viewer (kol/site_root/view/index.html).
   Ctrl/Shift/middle click, links with "download" or data-noview, and the viewer's own page keep the plain link. */
(function () {
  if (window.__ktV) return;
  window.__ktV = 1;
  var VIEW = "https://www.kol-toda.co.il/view/";
  if (/^\/view\//.test(location.pathname) && /kol-toda\.co\.il$/.test(location.hostname)) return;
  function viewUrl(href, title) {
    var u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    var h = u.hostname, m, q;
    if (h === "drive.google.com") {
      m = u.pathname.match(/^\/file\/d\/([\w-]{10,})/) || ((u.pathname === "/open" || u.pathname === "/uc") && [0, u.searchParams.get("id")]);
      if (m && m[1]) q = "d=" + m[1];
    } else if (h === "docs.google.com") {
      m = u.pathname.match(/^\/presentation\/d\/(?!e\/)([\w-]{10,})/);
      if (m) q = "s=" + m[1];
    } else if (/\.(pdf|pptx?|ppsx?|docx?)$/i.test(u.pathname)) {
      u.hash = "";
      q = "u=" + encodeURIComponent(u.href);
    }
    if (!q) return null;
    title = (title || "").replace(/\s+/g, " ").trim().slice(0, 90);
    if (title && !/^(פתיחה|פתחו|הורדה|לצפייה|קובץ|pdf|📄|🖥️)/i.test(title)) q += "&t=" + encodeURIComponent(title);
    return VIEW + "?" + q;
  }
  window.ktViewUrl = viewUrl;
  function label(a) {
    var c = a.closest(".row,.card,.item,li,article,tr");   // .row = a material in the catalog engine (.name has the title)
    var t = c && c.querySelector(".name,h1,h2,h3,h4,.t,.title,b,strong");
    return (t && (t.getAttribute("title") || t.innerText)) || a.getAttribute("title") || a.innerText || "";
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a || a.hasAttribute("download") || a.hasAttribute("data-noview")) return;
    var v = viewUrl(a.href, label(a));
    if (!v) return;
    e.preventDefault();
    if (a.target && a.target !== "_self") window.open(v, "_blank");
    else location.href = v;
  });
  var wo = window.open;
  window.open = function (url, name, feat) {
    var v = typeof url === "string" && viewUrl(url);
    return wo.call(window, v || url, name, feat);
  };
})();

/* The top bar (10.12.2026, the user's request: "at the top of every page a button back to the site on the right, and
   on the left back to the category the visitor is in – wherever it does not hide anything").
   Right: 🏠 הקול החמישי (the home page). Left: the nearest folder above the page that has a page of its own, or – on
   a folder's own page – the topic page (t/<key>.html) whose card leads to it; /nav-map.json says which (kol/nav_map.py,
   written by every build). A button the page already shows near its top (the catalogs' "🏠 הקול החמישי – לדף הראשי")
   is not added again; nothing at all when both are there. Not on the home page, inside a frame, on the full screen
   tools (viewer, kiosk, screen, recorder), on a page that scrolls nothing itself (overflow hidden: an app filling the
   screen, where the bar would push its bottom away), or where something fixed covers the top (the bar would hide
   under it). The bar sits before <body> (not inside it), so a body laid out as flex/grid is not disturbed.
   A page opts out with <meta name="kt-nav" content="off">. Test away from the site: ?ktnav=1 */
(function () {
  if (window.__ktN) return;
  window.__ktN = 1;
  var h = location.hostname || "", test = /[?&]ktnav=1\b/.test(location.search);
  if (!test && !/^(www\.)?kol-toda\.co\.il$/.test(h)) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) {}
  if (/^\/(index\.html)?$/.test(path)) return;
  if (/^\/(view|class-kiosk|screen|record|mypc|z|og)\//.test(path)) return;
  var HOME = "https://www.kol-toda.co.il/", BASE = test ? "/" : HOME;

  function ready(f) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f);
    else f();
  }
  function getMap(cb) {
    if (window.__ktNavMap) return cb(window.__ktNavMap);   // a test page hands the map in
    var k = "ktNavMap1", s = null;
    try { s = sessionStorage.getItem(k); } catch (e) {}
    if (s) { try { cb(JSON.parse(s)); return; } catch (e) {} }
    if (!window.fetch) return cb(null);
    fetch(BASE + "nav-map.json").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
      var m = null;
      try { m = JSON.parse(t); sessionStorage.setItem(k, t); } catch (e) {}
      cb(m);
    }, function () { cb(null); });
  }
  function target(m) {
    if (!m || !m.d) return null;
    var p = path.replace(/^\/+/, ""), pre = "/";
    if (/^old\//.test(p)) { p = p.slice(4); pre = "/old/"; }   // the old site's Hebrew folders live under /old/ (404.js)
    var isIndex = /(^|\/)(index\.html?)?$/.test(p);
    var parts = p.split("/");
    parts.pop();                                  // the file name ("" for a folder address)
    var own = isIndex ? m.d[parts.join("/")] : null;
    if (isIndex) parts.pop();                     // a folder's own page goes one folder up
    for (; parts.length; parts.pop()) {
      var d = parts.join("/");
      if (m.d[d]) return { href: pre + d + "/", name: m.d[d][0] };
    }
    if (own && own[1] && m.t && m.t[own[1]]) return { href: "/t/" + own[1] + ".html", name: m.t[own[1]] };
    return null;
  }
  function norm(u) {
    try { u = new URL(u, location.href); } catch (e) { return ""; }
    if (u.hostname && !/kol-toda\.co\.il$/.test(u.hostname) && u.hostname !== location.hostname) return "";
    var p = u.pathname;
    try { p = decodeURIComponent(p); } catch (e) {}
    return p.replace(/index\.html?$/, "");
  }
  function shownAtTop(want) {                     // a visible link to this address in the top of the page
    var as = document.querySelectorAll("a[href]");
    for (var i = 0; i < as.length && i < 400; i++) {
      var a = as[i];
      if (a.closest("#kt-topnav")) continue;
      var r = a.getBoundingClientRect();
      if (!r.width || !r.height || r.top + window.pageYOffset > 260) continue;
      if (norm(a.getAttribute("href")) === want) return true;
    }
    return false;
  }
  function blocked() {
    var off = document.querySelector('meta[name="kt-nav"]');
    if (off && /off|no/i.test(off.content)) return true;
    var b = document.body, de = document.documentElement;
    if (!b) return true;
    var cb = getComputedStyle(b), ch = getComputedStyle(de);
    return /hidden|clip/.test(cb.overflowY + " " + ch.overflowY + " " + cb.overflow + " " + ch.overflow);
  }
  function css() {
    if (document.getElementById("kt-topnav-css")) return;
    var st = document.createElement("style");
    st.id = "kt-topnav-css";
    st.textContent =
      "#kt-topnav{all:initial;display:flex;justify-content:space-between;align-items:center;gap:8px;box-sizing:border-box;" +
      "width:100%;padding:5px 12px;background:#faf7f0;border-bottom:1px solid #e8dfca;direction:rtl;position:relative;" +
      "z-index:2147483000;font:600 14px/1.35 Heebo,Rubik,'Segoe UI',Arial,sans-serif}" +
      "#kt-topnav a{all:unset;box-sizing:border-box;cursor:pointer;display:inline-block;padding:4px 13px;border-radius:999px;" +
      "color:#5b3d10;background:#fff;border:1px solid #e2d3b0;font:inherit;white-space:nowrap;overflow:hidden;" +
      "text-overflow:ellipsis;max-width:48vw}" +
      "#kt-topnav a:hover{background:#f4ead3}#kt-topnav a:focus-visible{outline:2px solid #b8862b;outline-offset:1px}" +
      "#kt-topnav .kt-up{margin-right:auto}" +
      "@media print{#kt-topnav{display:none!important}}";
    (document.head || document.documentElement).appendChild(st);
  }
  function covered(bar) {          // something (a fixed header) drawn over one of the buttons: the bar would hide there
    if (!document.elementsFromPoint) return false;
    var bs = bar.querySelectorAll("a");
    for (var i = 0; i < bs.length; i++) {
      var r = bs[i].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (y < 0 || y > window.innerHeight) continue;
      var els = document.elementsFromPoint(x, y);
      for (var j = 0; j < els.length; j++) {
        var e = els[j];
        if (e === bar || bar.contains(e)) break;
        var q = e.getBoundingClientRect();   // empty wrappers come up too (a 0x0 div on the catalogs): not a cover
        if (q.width > 2 && q.height > 2 && q.left <= x && x <= q.right && q.top <= y && y <= q.bottom) return true;
      }
    }
    return false;
  }
  function link(href, text, cls, title) {
    var a = document.createElement("a");
    a.href = href; a.textContent = text; a.title = title || text;
    if (cls) a.className = cls;
    return a;
  }

  ready(function () {
    if (blocked()) return;
    getMap(function (m) {
      if (document.getElementById("kt-topnav") || !document.body) return;
      var up = target(m);
      var home = !shownAtTop("/");
      if (up && (norm(up.href) === norm(location.href) || shownAtTop(norm(up.href)))) up = null;
      if (!home && !up) return;
      css();
      var bar = document.createElement("nav");
      bar.id = "kt-topnav";
      bar.setAttribute("dir", "rtl");
      bar.setAttribute("aria-label", "ניווט באתר");
      if (home) bar.appendChild(link(HOME, "🏠 הקול החמישי", "kt-home", "לדף הראשי של אתר הקול החמישי"));
      if (up) bar.appendChild(link(up.href, "📂 חזרה ל" + up.name, "kt-up", "חזרה ל" + up.name));
      document.documentElement.insertBefore(bar, document.body);
      if (!bar.getBoundingClientRect().height || covered(bar)) bar.remove();
    });
  });
})();
