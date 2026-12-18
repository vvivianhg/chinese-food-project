/* Shared header, footer and helpers. The visible wording of the header and footer is edited in
   content/00-page-text/all-pages.md (the text here is used only if that file cannot be read). */
(function () {
  const SITE_TITLE = "Tasting Through Literary China";
  const NAV = [
    ["index.html", "Home", "nav-home"],
    ["methodology.html", "Methodology", "nav-methodology"],
    ["map.html", "Map", "nav-map"],
    ["trends.html", "Food Trends", "nav-trends"],
    ["limitations.html", "Limitations & Conclusion", "nav-limitations"],
    ["sources.html", "Sources", "nav-sources"],
  ];

  const here = location.pathname.split("/").pop() || "index.html";

  // display language for Chinese titles, food terms and place names: "zh" | "en" | "bi" (both; default).
  // Stored in the browser (localStorage) so it carries across pages. Hover tooltips always show both languages.
  let lang = "bi";
  try { lang = localStorage.getItem("lang") || "bi"; } catch (e) { /* storage blocked: keep the default */ }
  const qLang = new URLSearchParams(location.search).get("lang");   // ?lang=en|zh|bi in a link sets the display
  if (["zh", "en", "bi"].includes(qLang)) { lang = qLang; try { localStorage.setItem("lang", lang); } catch (e) { /* not stored */ } }
  if (!["zh", "en", "bi"].includes(lang)) lang = "bi";
  document.documentElement.dataset.lang = lang;
  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="inner">
        <a class="brand" href="index.html" aria-label="${SITE_TITLE} — home">
          <span class="seal" aria-hidden="true">食</span>
          <span class="brand-text" data-text="all-pages/site-title">${SITE_TITLE}</span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>
        <nav class="site-nav" id="site-nav" aria-label="Main">
          <ul>${NAV.map(([h, l, k]) => `<li><a href="${h}"${h === here ? ' aria-current="page"' : ""} data-text="all-pages/${k}">${l}</a></li>`).join("")}</ul>
        </nav>
        <div class="lang-switch" role="group" aria-label="Display language for titles, foods and places">
          <button type="button" data-l="zh" lang="zh-Hant" title="Chinese only">中</button><button type="button" data-l="en" title="English only">EN</button><button type="button" data-l="bi" title="Chinese and English"><span lang="zh-Hant">中</span>+EN</button>
        </div>
      </div>`;
    const langBtns = header.querySelectorAll(".lang-switch button");
    const markLang = () => langBtns.forEach(b => b.setAttribute("aria-pressed", b.dataset.l === document.documentElement.dataset.lang));
    markLang();
    langBtns.forEach(b => b.addEventListener("click", () => { U.setLang(b.dataset.l); markLang(); }));
    const btn = header.querySelector(".nav-toggle"), nav = header.querySelector(".site-nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    const gen = window.SITE ? window.SITE.generated : "";
    footer.innerHTML = `
      <div class="inner">
        <div>
          <p data-text="all-pages/footer-title"><strong>${SITE_TITLE}: Mapping Food Across Five Dynasties</strong> · EAS407 Final Project</p>
          <p data-text="all-pages/footer-credits">Food–place associations were reviewed with AI assistance and have not been human-verified.
             Historical coordinates: CHGIS Temporal Gazetteer (CC BY-NC 4.0) and Wikidata (CC0).
             Base map: Natural Earth (public domain). Built with Leaflet; charts made with Plotly (Python).</p>
        </div>
        <div>
          <p data-text="all-pages/footer-data">Data generated <span id="data-generated">${gen}</span>. <a href="sources.html#data">Download the data</a>.</p>
          <p data-text="all-pages/footer-sources"><a href="sources.html">Sources &amp; credits</a></p>
        </div>
      </div>`;
  }
})();

/* ---------- helpers used by the page scripts */
const U = {
  css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); },
  dynColor(d) { return U.css("--" + String(d).toLowerCase()) || "#777"; },
  DYN_ZH: { Tang: "唐", Song: "宋", Yuan: "元", Ming: "明", Qing: "清" },
  DYN_DATES: { Tang: "618–907", Song: "960–1279", Yuan: "1271–1368", Ming: "1368–1644", Qing: "1644–1912" },
  fmt(n, d = 0) { return Number(n).toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d }); },
  esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  genre(g) { return (window.SITE && SITE.genreLabels[g]) || g; },
  cat(c) { return (window.SITE && SITE.categoryLabels[c]) || c; },
  work(id) { return SITE.works.find(w => w.id === id); },

  // ---------- bilingual display (see "English titles and food glosses" on the Sources page)
  get lang() { return document.documentElement.dataset.lang || "bi"; },
  setLang(l) {
    document.documentElement.dataset.lang = l;
    try { localStorage.setItem("lang", l); } catch (e) { /* not stored */ }
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));   // pages redraw charts and option lists
  },
  TITLE_TYPE: {
    published: "Title of a published English translation",
    established: "Established English title",
    descriptive: "Descriptive translation (AI-assisted); not a published English title",
  },
  // English title as HTML: published / established titles in italics, descriptive translations in [square brackets]
  enTitle(w) {
    if (!w) return "";
    const s = U.esc(w.english), t = w.title_type;
    return t === "descriptive" ? `<span class="t-desc" title="${U.TITLE_TYPE.descriptive}">[${s}]</span>`
      : `<cite class="t-pub" title="${U.TITLE_TYPE[t] || ""}">${s}</cite>`;
  },
  enTitleText(w) { return w.title_type === "descriptive" ? `[${w.english}]` : w.english; },
  // zh and en parts; CSS shows one or both according to the switch. cls "stack" puts English on its own line.
  bi(zhHTML, enHTML, cls = "") {
    if (!enHTML) return `<span lang="zh-Hant">${zhHTML}</span>`;
    return `<span class="bi ${cls}"><span class="l-zh" lang="zh-Hant">${zhHTML}</span><span class="l-en">${enHTML}</span></span>`;
  },
  title(w, cls = "") { return U.bi(U.esc(w.title), U.enTitle(w), cls) + (w.dynasty_uncertain ? ' <span title="dynasty uncertain">†</span>' : ""); },
  titleText(w) { return U.lang === "zh" ? w.title : U.lang === "en" ? U.enTitleText(w) : `${w.title} · ${U.enTitleText(w)}`; },
  titleBoth(w) { return `${w.title} · ${U.enTitleText(w)}`; },   // tooltips: always both
  author(w, cls = "") { return U.bi(U.esc(w.author), U.esc(w.author_en), cls); },   // w: a work, or a map row
  gloss(term) { const g = window.SITE && SITE.glosses[term]; return g ? { short: g[0], full: g[1], src: g[2] } : null; },
  glossHTML(term) {
    const g = U.gloss(term);
    return g ? `<span class="gloss" title="${U.esc(g.full)} — gloss: ${g.src}">${U.esc(g.short)}</span>` : "";
  },
  food(term, cls = "") { return U.bi(U.esc(term), U.glossHTML(term), cls); },
  foodText(term) {
    const g = U.gloss(term), en = g ? g.short : "";
    return U.lang === "zh" || !en ? term : U.lang === "en" ? en : `${term} ${en}`;
  },
  place(zh, en, cls = "") { return U.bi(U.esc(zh), en ? U.esc(en) : "", cls); },
  // Plotly figure exported by make_plotly_figures.py, with the tick labels of the current display language
  fig(f) {
    const data = JSON.parse(JSON.stringify(f.data)), layout = JSON.parse(JSON.stringify(f.layout)), L = f.labels;
    if (L) {
      const key = window.innerWidth < 600 && L[U.lang + "_n"] ? U.lang + "_n" : U.lang;   // narrow screens: shorter lines
      layout[L.axis] = Object.assign(layout[L.axis] || {}, { tickmode: "array", tickvals: L.vals, ticktext: L[key] || L.bi });
      if (L.margin && L.margin[key]) layout.margin = Object.assign(layout.margin || {}, { l: L.margin[key] });
      if (key.endsWith("_n") && L.angle_n !== undefined) layout[L.axis].tickangle = L.angle_n;
      if (key.endsWith("_n") && L.title_n) layout.xaxis.title = Object.assign(layout.xaxis.title || {}, { text: L.title_n });
    }
    return { data, layout };
  },
  alpha(hex, a) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map(x => x + x).join("") : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  },
};
