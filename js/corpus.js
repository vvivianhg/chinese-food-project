/* Corpus page: composition chart and a sortable, filterable table of the works with expandable details. */
(function () {
  const $ = id => document.getElementById(id), DYN = SITE.dynasties, W = SITE.works;
  const genres = [...new Set(W.map(w => w.genre_group))];
  // composition chart: made in Python with Plotly (scripts/make_plotly_figures.py → data/figures.js)
  const drawComp = () => { if (window.FIGURES && window.Plotly) { const f = U.fig(FIGURES.composition); Plotly.react($("c-comp"), f.data, f.layout, FIGURES.config); } };
  drawComp();
  document.addEventListener("langchange", drawComp);

  $("fd").innerHTML = `<option value="">All</option>` + DYN.map(d => `<option>${d}</option>`).join("");
  $("fg").innerHTML = `<option value="">All</option>` + genres.map(g => `<option value="${g}">${U.genre(g)}</option>`).join("");
  const COLS = [
    ["title", "Work"], ["author", "Author"], ["dynasty", "Dynasty"], ["genre_group", "Genre"],
    ["han_chars", "Characters", true], ["per10k", "Food-item refs / 10k", true], ["distinct_items", "Distinct food-item terms", true],
  ];
  // how the English title was chosen (translations/english_titles.csv)
  function titleNote(w) {
    const pinyin = w.title_pinyin ? `<span class="l-zh">${U.esc(w.title_pinyin)}; </span>` : "";
    if (w.title_type === "descriptive") return `${pinyin}descriptive translation (AI-assisted), not a published title`;
    const kind = w.title_type === "published" ? "published translation" : "established English title";
    return `${pinyin}${kind}: <a href="${encodeURI(w.title_source_url)}" target="_blank" rel="noopener">${U.esc(w.title_source)}</a>`;
  }
  let sortKey = null, sortDir = 1, open = new Set(location.hash ? [location.hash.slice(1)] : []);
  function render() {
    const q = $("q").value.trim().toLowerCase(), d = $("fd").value, g = $("fg").value;
    let rows = W.filter(w => (!d || w.dynasty === d) && (!g || w.genre_group === g) &&
      (!q || [w.title, w.title_s, w.english, w.english_literal, w.title_pinyin, w.author, w.author_en, w.genre, U.genre(w.genre_group)].join(" ").toLowerCase().includes(q)));
    if (sortKey) rows.sort((a, b) => (a[sortKey] > b[sortKey] ? 1 : a[sortKey] < b[sortKey] ? -1 : 0) * sortDir);
    $("corpus-count").textContent = `${rows.length} of ${W.length} works · ${U.fmt(rows.reduce((a, w) => a + w.han_chars, 0))} characters`;
    $("works-table").innerHTML = `<thead><tr>${COLS.map(([k, l, n]) => `<th class="${n ? "num" : ""}" aria-sort="${sortKey === k ? (sortDir > 0 ? "ascending" : "descending") : "none"}"><button data-k="${k}">${l}${sortKey === k ? (sortDir > 0 ? " ▲" : " ▼") : ""}</button></th>`).join("")}</tr></thead><tbody>` +
      rows.map(w => `<tr id="${w.id}" style="cursor:pointer" tabindex="0" aria-expanded="${open.has(w.id)}">
        <td>${U.title(w, "stack work-title")}</td>
        <td>${U.author(w, "stack")}</td><td style="white-space:nowrap"><span class="dot" style="background:${U.dynColor(w.dynasty)}"></span> ${w.dynasty}</td>
        <td>${U.genre(w.genre_group)}</td><td class="num">${U.fmt(w.han_chars)}</td><td class="num">${w.per10k.toFixed(1)}</td><td class="num">${w.distinct_items}</td></tr>` +
        (open.has(w.id) ? `<tr class="detail-row"><td colspan="7" style="background:var(--paper-light)"><dl class="work-dl" style="display:grid;grid-template-columns:minmax(9rem,auto) 1fr;gap:.3rem 1rem;margin:.3rem 0;font-size:.92rem">
          <dt>English title</dt><dd>${U.enTitle(w)} <small>(${titleNote(w)})</small></dd>
          <dt>Genre</dt><dd>${U.esc(w.genre)}</dd>
          <dt>Author dates</dt><dd>${U.esc(w.author_dates)}</dd>
          <dt>Composition</dt><dd>${U.esc(w.composition_date)}</dd>
          <dt>Period depicted</dt><dd>${U.esc(w.period_depicted)}</dd>
          ${w.dynasty_uncertain ? `<dt>Dynasty note</dt><dd>${U.esc(w.dynasty_note)}</dd>` : ""}
          <dt>Geographic focus</dt><dd>${U.esc(w.geographic_focus)}</dd>
          <dt>Edition</dt><dd>${U.esc(w.edition)}</dd>
          <dt>Source</dt><dd><a href="${encodeURI(w.source_url)}" target="_blank" rel="noopener">${U.esc(w.source_url)}</a> (accessed ${U.esc(w.access_date)})</dd>
          <dt>Text status</dt><dd>${U.esc(w.proofread)}; ${U.esc(w.completeness)}</dd>
          <dt>Provenance</dt><dd>${U.esc(w.provenance)}</dd>
          <dt>Licence</dt><dd>${U.esc(w.licence)}</dd>
          <dt>Food references</dt><dd>${U.fmt(w.food_items)} (standard), ${U.fmt(w.food_items_cons)} (conservative) · <a href="map.html?work=${w.id}">see this work on the map</a></dd>
        </dl></td></tr>` : "")).join("") + "</tbody>";
    $("works-table").querySelectorAll("th button").forEach(b => b.onclick = () => {
      sortDir = sortKey === b.dataset.k ? -sortDir : 1; sortKey = b.dataset.k; render();
    });
    $("works-table").querySelectorAll("tbody tr[id]").forEach(tr => {
      const toggle = () => { open.has(tr.id) ? open.delete(tr.id) : open.add(tr.id); render(); };
      tr.onclick = e => { if (!e.target.closest("a")) toggle(); };
      tr.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
    });
  }
  ["q", "fd", "fg"].forEach(id => $(id).addEventListener(id === "q" ? "input" : "change", render));
  render();
  document.addEventListener("langchange", render);
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ block: "center" }); }
})();
