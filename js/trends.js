/* Food trends page. The figures are made in Python with Plotly (scripts/make_plotly_figures.py → data/figures.js);
   this script only shows the variant that matches the page controls, using the bundled plotly.js.
   The table of most frequent terms is built here from data/site-data.js. */
(function () {
  const F = window.FIGURES, DYN = SITE.dynasties, $ = id => document.getElementById(id);
  if (!F || !window.Plotly) {
    document.querySelectorAll(".plot").forEach(el => el.innerHTML = '<p class="muted" style="padding:1rem">The figures could not be loaded (data/figures.js or vendor/plotly is missing).</p>');
    return;
  }
  const clone = o => JSON.parse(JSON.stringify(o));
  // tick labels follow the 中 / EN / 中+EN switch (U.fig); hover tooltips always show Chinese and English
  const draw = (id, fig) => { const f = U.fig(fig); Plotly.react($(id), f.data, f.layout, F.config); };
  let spec = "std";
  function seg(id, cb) {
    document.querySelectorAll(`#${id} button`).forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b));
      cb(b.dataset.v);
    }));
  }

  // ---------- 2. works (specification × order)
  let workOrder = "chron";
  const worksChart = () => draw("c-works", F.works[spec][workOrder]);
  seg("work-order", v => { workOrder = v; worksChart(); });

  // ---------- 3. genre × dynasty (specification)
  const genreChart = () => draw("c-genre", F.genre[spec]);

  // ---------- 4. categories (measure)
  let catMode = "share";
  const catChart = () => draw("c-cat", F.categories[catMode]);
  seg("cat-mode", v => { catMode = v; catChart(); });

  // ---------- 4b. relationship to place: reviewed food–place passages (one per passage) by relationship type,
  // from data/site-data.js (map points, overseas and unresolved places); styled like the Python-made figures
  const RELS = ["Origin or production", "Regional culinary specialty", "Trade or distribution", "Consumption", "Narrative setting", "Uncertain"];
  const passages = new Map();
  [...SITE.points, ...SITE.overseas, ...SITE.unresolved].forEach(r => { if (!passages.has(r.candidate_id)) passages.set(r.candidate_id, r); });
  const relRows = [...passages.values()];
  const relTypes = RELS.filter(t => relRows.some(r => r.relationship_type === t))
    .concat([...new Set(relRows.map(r => r.relationship_type))].filter(t => !RELS.includes(t)));
  const relN = (t, d) => relRows.filter(r => r.relationship_type === t && (!d || r.dynasty === d)).length;
  let relMode = "total";
  function relChart() {
    const base = F.categories.share.layout, paper = base.paper_bgcolor;
    const dynName = d => U.lang === "zh" ? U.DYN_ZH[d] : U.lang === "en" ? d : `${d} ${U.DYN_ZH[d]}`;
    const totals = relTypes.map(t => relN(t));
    const data = relMode === "total"
      ? [{ type: "bar", orientation: "h", y: relTypes, x: totals, marker: { color: U.css("--jade") || "#3f7a66", line: { width: 0 } },
          text: totals.map(n => U.fmt(n)), textposition: "outside", cliponaxis: false, textfont: { color: base.font.color, size: 12 },
          hovertemplate: "<b>%{y}</b><br>%{x:,} passages (%{customdata:.1f}% of all)<extra></extra>",
          customdata: totals.map(n => 100 * n / relRows.length), showlegend: false }]
      : DYN.map(d => ({ type: "bar", orientation: "h", name: dynName(d), y: relTypes, x: relTypes.map(t => relN(t, d)),
          marker: { color: U.dynColor(d), line: { color: paper, width: 2 } },
          customdata: relTypes.map(t => [relN(t), U.DYN_ZH[d], d]),
          hovertemplate: "<b>%{y}</b> · %{customdata[2]} %{customdata[1]}<br>%{x:,} of %{customdata[0]:,} passages<extra></extra>" }));
    const layout = clone(base);
    delete layout.annotations;
    layout.barmode = "stack";
    layout.showlegend = relMode !== "total";
    layout.legend = Object.assign({}, layout.legend, { orientation: "h", x: 0, xanchor: "left", y: 1.02, yanchor: "bottom" });   // above the bars, clear of the axis title
    layout.xaxis = Object.assign(layout.xaxis, { title: { text: "reviewed food–place passages", font: { size: 13 } }, range: [0, Math.max(...totals) * 1.12], autorange: false });
    layout.yaxis = Object.assign(layout.yaxis, { autorange: "reversed", title: {} });
    layout.margin = Object.assign({}, layout.margin, { r: 30 });
    Plotly.react($("c-rel"), data, layout, F.config);
  }
  seg("rel-mode", v => { relMode = v; relChart(); });

  // ---------- 5. individual foods: the reader picks up to F.items.max terms
  const I = F.items, colours = I.layout.rate.colorway;
  $("n-items").textContent = I.terms.length;   // food-item terms only (eating words and medicinal terms are not offered)
  // the list offers the English gloss too, so a reader can type "tea" or "lychee" (resolveTerm below)
  $("item-list").innerHTML = I.terms.map(t => `<option value="${t}" label="${U.esc(I.values[t].gloss)} · ${U.cat(I.values[t].category)} · ${I.values[t].total}"></option>`).join("");
  function resolveTerm(q) {
    if (I.values[q]) return q;
    const l = q.toLowerCase().replace(/^(the|a|an) /, "");
    const exact = I.terms.find(t => I.values[t].gloss.toLowerCase() === l);   // terms are ordered by frequency
    if (exact) return exact;
    const word = new RegExp(`(^|[^a-z])${l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`);
    return I.terms.find(t => word.test(I.values[t].gloss.toLowerCase())) || I.terms.find(t => word.test(I.values[t].gloss_full.toLowerCase())) || null;
  }
  let selected = [...I.default], itemMode = "rate";
  function chips() {
    $("item-chips").innerHTML = selected.map((t, i) => `<span class="chip"><span class="dot" style="background:${colours[i % colours.length]}"></span>${U.food(t)}
      <button type="button" aria-label="Remove ${t} (${U.esc(I.values[t].gloss)})" data-t="${t}">×</button></span>`).join("");
    $("item-chips").querySelectorAll("button").forEach(b => b.onclick = () => { selected = selected.filter(x => x !== b.dataset.t); itemsChart(); });
  }
  function itemsChart() {
    chips();
    const data = selected.map(t => ({ ...clone(I.trace_style[itemMode]), name: U.foodText(t), meta: [t, I.values[t].gloss], x: I.x, y: I.values[t][itemMode] }));
    const f = U.fig({ data: [], layout: I.layout[itemMode], labels: I.labels });
    f.layout.legend = Object.assign(f.layout.legend || {}, { x: 0, xanchor: "left", y: -0.12, yanchor: "top", entrywidthmode: "pixels", entrywidth: U.lang === "zh" ? 70 : 170 });   // below the plot, where long English names wrap
    Plotly.react($("c-items"), data, f.layout, F.config);
  }
  function addTerm(t) {
    if (!I.values[t] || selected.includes(t)) return false;
    selected.push(t); if (selected.length > I.max) selected.shift(); itemsChart(); return true;
  }
  $("item-search").addEventListener("change", e => {
    const q = e.target.value.trim();
    if (!q) return;
    const t = resolveTerm(q);
    if (!t) alert(`"${q}" is not a counted food term in the dictionary, and no English meaning of a counted term matches it.`);
    else addTerm(t);
    e.target.value = "";
  });
  seg("item-mode", v => { itemMode = v; itemsChart(); });

  // most frequent terms (table)
  const food = SITE.foodItems.filter(i => i.type === "food_item" && i.total > 0).sort((a, b) => b.total - a.total);
  $("top-dyn").innerHTML = `<option value="">All dynasties</option>` + DYN.map(d => `<option>${d}</option>`).join("");
  const cats = [...new Set(food.map(i => i.category))].sort((a, b) => U.cat(a).localeCompare(U.cat(b)));
  $("top-cat").innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option value="${c}">${U.cat(c)}</option>`).join("");
  function topTable() {
    const d = $("top-dyn").value, c = $("top-cat").value;
    const n = i => d ? i.dyn[d] : i.total, r = i => d ? i.dyn10k[d] : i.per10k;
    const rows = food.filter(i => !c || i.category === c).filter(i => n(i) > 0).sort((a, b) => n(b) - n(a)).slice(0, 25);
    $("top-table").innerHTML = `<thead><tr><th>#</th><th>Term</th><th>Category</th><th class="num">References</th><th class="num">per 10k</th><th class="num">Works</th><th></th></tr></thead><tbody>` +
      rows.map((i, k) => `<tr><td>${k + 1}</td><td>${U.food(i.term, "stack term")}</td><td>${U.cat(i.category)}</td><td class="num">${U.fmt(n(i))}</td><td class="num">${r(i).toFixed(2)}</td><td class="num">${i.n_works}</td>
        <td><button class="btn" style="padding:.1rem .5rem;font-size:.85rem" data-t="${i.term}">Compare</button></td></tr>`).join("") + "</tbody>";
    $("top-table").querySelectorAll("button").forEach(b => b.onclick = () => { addTerm(b.dataset.t); $("items").scrollIntoView(); });
  }
  $("top-dyn").addEventListener("change", topTable);
  $("top-cat").addEventListener("change", topTable);

  seg("spec", v => { spec = v; worksChart(); genreChart(); });
  worksChart(); genreChart(); catChart(); relChart(); itemsChart(); topTable();
  document.addEventListener("langchange", () => { worksChart(); genreChart(); catChart(); relChart(); itemsChart(); topTable(); });
})();
