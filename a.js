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
