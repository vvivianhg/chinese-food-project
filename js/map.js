/* Interactive map.
   Data: SITE.points (one row per reviewed reference × geocoded place; mappable 'yes' or 'needs_verification'),
         SITE.overseas and SITE.unresolved (no coordinates; listed below the map, never plotted).
   Markers aggregate the filtered rows that share a coordinate. Nothing here changes the data. */
(function () {
  const P = SITE.points, DYN = SITE.dynasties, $ = id => document.getElementById(id);
  const RELS = ["Origin or production", "Regional culinary specialty", "Trade or distribution", "Consumption", "Narrative setting", "Uncertain"];
  // Food-category icon groups. Keys are SITE icon_group values (built from the reviewed food category; beverages split
  // into tea / wine / other drinks by the dictionary subcategory of the matched term). Edit glyphs, labels or colours here.
  const ICONS = {
    tea: ["茶", "Tea", "#3f7a66"], wine: ["酒", "Wine & liquor", "#8c2f39"], drink: ["飲", "Other & mixed drinks", "#b0665e"],
    grain: ["穀", "Grains & legumes", "#a8842f"], meat: ["肉", "Meat, poultry & eggs", "#7a3b2e"], seafood: ["魚", "Fish & seafood", "#46648c"],
    fruit: ["果", "Fruit & nuts", "#c07a2c"], vegetable: ["蔬", "Vegetables & fungi", "#5f8a3a"], dish: ["饌", "Prepared dishes", "#6d4c7d"],
    seasoning: ["味", "Seasonings & condiments", "#5e554c"], dairy: ["乳", "Dairy", "#9c8f6e"], medicinal: ["藥", "Medicinal & herbal", "#6f7f5c"],
    meal: ["食", "Meals (general)", "#7d7468"], establishment: ["肆", "Food establishments", "#8a6f55"], other: ["雜", "Other foods", "#8f8778"],
  };
  const HAN = /[㐀-鿿\u{20000}-\u{2ffff}]+/gu;
  const params = new URLSearchParams(location.search);
  const ALL_ROWS = [...P, ...SITE.overseas, ...SITE.unresolved];
  let style = "dynasty", weightMode = "distinct", selectedKey = null, groups = [], detailSort = "dynasty";
  let ANN = {};   // your annotations by reference ID (content/10-annotations/annotations.md); empty ones are never loaded
  const dynOn = new Set(DYN);

  // ---------------------------------------------------------------- controls
  const cnt = (rows, key) => rows.reduce((m, p) => (m[p[key]] = (m[p[key]] || 0) + 1, m), {});
  const iconN = cnt(ALL_ROWS, "icon_group");
  $("f-icons").innerHTML = Object.entries(ICONS).filter(([k]) => iconN[k]).map(([k, [g, l, c]]) =>
    `<label title="${l}: ${iconN[k]} reviewed references (on and off the map)"><input type="checkbox" name="icon" value="${k}" checked>
      <span class="glyph" style="background:${c}" lang="zh-Hant">${g}</span><span class="txt">${l}</span></label>`).join("");
  const relN = cnt(P.filter(p => p.mappable === "yes"), "relationship_type");
  const relAll = new Set(ALL_ROWS.map(p => p.relationship_type));
  $("f-rel").innerHTML = RELS.filter(r => relAll.has(r)).map(r => `<label class="check"><input type="checkbox" name="rel" value="${r}" checked> ${r} <small>(${relN[r] || 0})</small></label>`).join("");
  $("f-conf").innerHTML = ["high", "medium", "low"].map(c => `<label class="check"><input type="checkbox" name="conf" value="${c}" checked> <span class="badge ${c}">${c}</span></label>`).join("");
  const genres = [...new Set(ALL_ROWS.map(p => p.genre_group))].sort();
  $("f-genre").innerHTML = `<option value="">All genres</option>` + genres.map(g => `<option value="${g}">${U.genre(g)}</option>`).join("");
  const worksWith = SITE.works.filter(w => ALL_ROWS.some(p => p.work_id === w.id));
  function fillWorks() {   // option text follows the 中 / EN / 中+EN switch
    const v = $("f-work").value;
    $("f-work").innerHTML = `<option value="">All works</option>` + worksWith.map(w => `<option value="${w.id}" title="${U.esc(U.titleBoth(w))}">${U.esc(U.titleText(w))}</option>`).join("");
    $("f-work").value = v;
  }
  fillWorks();
  if (params.get("work")) $("f-work").value = params.get("work");
  if (params.get("dynasty") && DYN.includes(params.get("dynasty"))) { dynOn.clear(); dynOn.add(params.get("dynasty")); }

  // ---------------------------------------------------------------- timeline (dynasty selector)
  const SPAN = { Tang: [618, 907], Song: [960, 1279], Yuan: [1271, 1368], Ming: [1368, 1644], Qing: [1644, 1912] };
  const T0 = 590, T1 = 1930, x = y => (y - T0) / (T1 - T0) * 100;
  function drawTimeline(counts) {
    const on = dynOn.size;
    $("timeline").innerHTML = `<div class="tl-head"><strong>Dynasties</strong>
        <span>${on === DYN.length ? "all five shown" : on === 0 ? "none selected" : [...dynOn].join(", ") + " shown"} · select to show or hide</span>
        <button type="button" class="linkish" id="tl-all">show all</button></div>
      <div class="tl-track">${DYN.map(d => {
        // Yuan (1271–1368) overlaps the end of the Southern Song by eight years; its segment is drawn from 1279 so the buttons don't overlap.
        const a = d === "Yuan" ? 1279 : SPAN[d][0], b = SPAN[d][1];
        return `<button type="button" class="tl-seg" aria-pressed="${dynOn.has(d)}" data-d="${d}" style="left:${x(a)}%;width:calc(${x(b) - x(a)}% - 3px);--dc:${U.dynColor(d)}"
          title="${d} ${SPAN[d][0]}–${SPAN[d][1]}: ${counts[d] || 0} references with the other filters">
          <span class="zh" lang="zh-Hant">${U.DYN_ZH[d]}</span><span class="en">${d}</span><span class="ct">${counts[d] || 0} refs</span></button>`;
      }).join("")}
        <div class="tl-axis">${[600, 800, 1000, 1200, 1400, 1600, 1800].map(y => `<span style="left:${x(y)}%">${y}</span>`).join("")}</div></div>`;
    $("timeline").querySelectorAll(".tl-seg").forEach(b => b.onclick = () => {
      const d = b.dataset.d; dynOn.has(d) ? dynOn.delete(d) : dynOn.add(d); render();
    });
    $("tl-all").onclick = () => { DYN.forEach(d => dynOn.add(d)); render(); };
  }

  // ---------------------------------------------------------------- filtering
  function state() {
    const checked = n => new Set([...document.querySelectorAll(`input[name=${n}]:checked`)].map(x => x.value));
    return { icon: checked("icon"), rel: checked("rel"), conf: checked("conf"), food: $("f-food").value.trim().toLowerCase(),
      genre: $("f-genre").value, work: $("f-work").value, assoc: $("f-assoc").value, cited: $("f-cited").checked,
      approx: $("f-approx").checked, uncertain: $("f-uncertain").checked, annotated: $("f-annotated").checked };
  }
  function keepCommon(p, s, ignoreDyn) {   // filters that apply to every reviewed reference, on or off the map
    if (!ignoreDyn && !dynOn.has(p.dynasty)) return false;
    if (!s.icon.has(p.icon_group) || !s.rel.has(p.relationship_type) || !s.conf.has(p.confidence)) return false;
    if (s.genre && p.genre_group !== s.genre) return false;
    if (s.work && p.work_id !== s.work) return false;
    if (s.assoc !== "all" && p.association_explicit_or_inferred !== s.assoc) return false;
    if (s.cited && p.cites_earlier_source !== "no") return false;
    if (s.annotated && !ANN[p.candidate_id]) return false;
    if (s.food && !(p.food_name + " " + p.food_name_english).toLowerCase().includes(s.food)) return false;
    return true;
  }
  function keepMap(p, s, ignoreDyn) {
    if (!keepCommon(p, s, ignoreDyn)) return false;
    if (!s.approx && p.coordinates_approximate === "yes") return false;
    if (!s.uncertain && p.mappable !== "yes") return false;
    return true;
  }

  // ---------------------------------------------------------------- map and base layers
  const map = L.map("map", { minZoom: 3, maxZoom: 11, worldCopyJump: true }).setView([29.5, 112], 5);
  const canvas = L.canvas({ padding: 0.5 });
  const parchment = L.layerGroup([
    L.geoJSON(BASEMAP.land, { renderer: canvas, interactive: false, attribution: 'Base map: <a href="https://www.naturalearthdata.com/">Natural Earth</a>',
      style: { stroke: true, color: "#b9a77f", weight: 0.8, fillColor: "#f3ead6", fillOpacity: 1 } }),
    L.geoJSON(BASEMAP.lakes, { renderer: canvas, interactive: false, style: { stroke: true, color: "#9fb4b0", weight: 0.6, fillColor: "#d4ddd3", fillOpacity: 1 } }),
    L.geoJSON(BASEMAP.rivers, { renderer: canvas, interactive: false, style: { color: "#8fa9a4", weight: 1, opacity: 0.9 } }),
  ]).addTo(map);
  const borders = L.geoJSON(BASEMAP.borders, { renderer: canvas, interactive: false, style: { color: U.css("--ink-soft"), weight: 0.7, opacity: 0.45, dashArray: "3 3" } });
  const relief = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}", { maxZoom: 13, attribution: "Relief tiles &copy; Esri" });
  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
  L.control.layers({ "Parchment (no modern labels)": parchment, "Shaded relief (Esri)": relief, "Modern map (OpenStreetMap)": osm },
    { "Modern national borders": borders }, { position: "topright" }).addTo(map);
  L.control.scale({ imperial: false }).addTo(map);

  const legend = L.control({ position: "bottomright" });
  legend.onAdd = () => { const d = L.DomUtil.create("div", "legend-map"); d.id = "legend"; L.DomEvent.disableClickPropagation(d); L.DomEvent.disableScrollPropagation(d); return d; };
  legend.addTo(map);
  const offCtl = L.control({ position: "bottomleft" });
  offCtl.onAdd = () => { const d = L.DomUtil.create("div", "offmap-ctl"); d.id = "offmap-ctl"; L.DomEvent.disableClickPropagation(d); return d; };
  offCtl.addTo(map);
  let legendOpen = window.innerWidth > 700;

  function drawLegend() {
    const styleRows = style === "dynasty"
      ? DYN.map(d => `<div class="row"><span class="dot" style="background:${U.dynColor(d)}"></span>${d}</div>`).join("") + `<div class="row"><small data-text="map/legend-dynasty-note">Slices show the dynasty mix at a point.</small></div>`
      : `<div class="grid">${Object.entries(ICONS).filter(([k]) => iconN[k]).map(([k, [g, l, c]]) => `<div class="row"><span class="glyph" style="background:${c};width:1.2rem;height:1.2rem;font-size:.72rem" lang="zh-Hant">${g}</span>${l}</div>`).join("")}</div>
         <div class="row"><small data-text="map/legend-category-note">The icon is the most frequent category at the point; “+n” = further categories.</small></div>`;
    $("legend").innerHTML = `<details${legendOpen ? " open" : ""}><summary data-text="map/legend-title">Legend</summary>${styleRows}
      <div style="margin-top:.4rem;border-top:1px solid var(--rule);padding-top:.3rem">
      <div class="row"><span class="mk"></span><span data-text="map/legend-precise">precise point: seat of the named prefecture or county</span></div>
      <div class="row"><span class="mk approx"></span><span data-text="map/legend-approx">approximate: region, province, island or mountain (representative point)</span></div>
      <div class="row"><span class="mk mixed"></span><span data-text="map/legend-mixed">shared point with precise and approximate places</span></div>
      <div class="row"><span class="mk uncertain"></span><span data-text="map/legend-uncertain">needs verification (shown only if included)</span></div>
      <div class="row"><small>Size: ${weightMode === "distinct" ? "distinct work–food pairs" : "all references"} at the point.</small></div></div></details>`;
    $("legend").querySelector("details").addEventListener("toggle", e => legendOpen = e.target.open);
    Content.applyText($("legend"));
  }

  // ---------------------------------------------------------------- rendering
  const layer = L.layerGroup().addTo(map);
  function render() {
    const s = state();
    const rows = P.filter(p => keepMap(p, s));
    drawTimeline(cnt(P.filter(p => keepMap(p, s, true)), "dynasty"));
    const byLoc = new Map();
    for (const p of rows) {
      const k = p.lat.toFixed(4) + "," + p.lon.toFixed(4);
      if (!byLoc.has(k)) byLoc.set(k, { key: k, lat: p.lat, lon: p.lon, refs: [] });
      byLoc.get(k).refs.push(p);
    }
    groups = [...byLoc.values()];
    layer.clearLayers();
    for (const g of groups) addMarker(g);
    const combos = new Set(rows.map(r => r.dedupe_key)).size, recs = new Set(rows.map(r => r.location_key)).size;
    const recPer = new Set(rows.map(r => r.location_key + "|" + r.geo_period)).size;
    $("c-refs").textContent = rows.length; $("c-combos").textContent = combos; $("c-locs").textContent = recs;
    const offO = SITE.overseas.filter(p => keepCommon(p, s)), offU = SITE.unresolved.filter(p => keepCommon(p, s));
    // wording: content/00-page-text/map.md, entry "count-line"; the numbers go where {count-points} etc. stand
    const num = (id, v) => `<span id="${id}">${v}</span>`;
    $("count-line").innerHTML = `<span data-text="map/count-line">“References” are place-level rows. “Locations” are distinct historical location records (${num("count-records", recPer)} location–period records), drawn as <strong>${num("count-points", groups.length)}</strong> map points because some share coordinates. ` +
      `Not plotted: ${num("count-overseas", offO.length)} overseas and ${num("count-unresolved", offU.length)} unresolved references match the filters (<a href="#offmap">listed below the map</a>). ` +
      `All mapped data: ${num("total-rows", SITE.totals.map_rows)} rows, ${num("total-combos", SITE.totals.map_distinct_work_food_location)} work–food–place, ${num("total-locations", SITE.totals.map_location_records)} locations.</span>`;
    Content.applyText($("count-line"));
    $("offmap-ctl").innerHTML = `<a href="#offmap">Not on the map: ${offO.length} overseas · ${offU.length} unresolved ↓</a>`;
    drawLegend();
    renderBrowser(rows);
    renderOffmap(offO, offU);
    const g = selectedKey && groups.find(x => x.key === selectedKey);
    if (g) showDetail(g); else { selectedKey = null; showSummary(rows); }
  }

  function addMarker(g) {
    const dedupe = new Set(g.refs.map(r => r.dedupe_key));
    g.weight = weightMode === "distinct" ? dedupe.size : g.refs.length;
    const nApprox = g.refs.filter(r => r.coordinates_approximate === "yes").length;
    const nUnc = g.refs.filter(r => r.mappable !== "yes").length;
    const cls = ["mk", nApprox === g.refs.length ? "approx" : nApprox ? "mixed" : "", nUnc === g.refs.length ? "uncertain" : "", g.key === selectedKey ? "selected" : ""].join(" ");
    let size, bg, inner = "";
    if (style === "dynasty") {
      size = Math.min(50, 12 + 6.5 * Math.sqrt(g.weight));
      const dc = cnt(g.refs, "dynasty"); let acc = 0;
      bg = "conic-gradient(" + DYN.filter(d => dc[d]).map(d => { const a = acc / g.refs.length * 360; acc += dc[d]; return `${U.dynColor(d)} ${a}deg ${acc / g.refs.length * 360}deg`; }).join(",") + ")";
    } else {
      size = Math.min(54, 20 + 6 * Math.sqrt(g.weight));
      const ic = Object.entries(cnt(g.refs, "icon_group")).sort((a, b) => b[1] - a[1]);
      bg = ICONS[ic[0][0]][2];
      inner = `<span style="font-size:${Math.round(size * 0.5)}px" lang="zh-Hant">${ICONS[ic[0][0]][0]}</span>` + (ic.length > 1 ? `<span class="more">+${ic.length - 1}</span>` : "");
    }
    if (nUnc && nUnc < g.refs.length) inner += `<span class="flag" title="includes references that need verification"></span>`;
    const icon = L.divIcon({ className: "", iconSize: [size, size], html: `<div class="${cls}" style="width:${size}px;height:${size}px;background:${bg}">${inner}</div>` });
    const names = nameGroups(g.refs);
    const m = L.marker([g.lat, g.lon], { icon, keyboard: true, title: [...new Set(names.map(n => `${n.zh} ${n.en}`))].join("; "), riseOnHover: true, zIndexOffset: -Math.round(size) });
    m.bindTooltip(names.map(n => `<span lang="zh-Hant">${U.esc(n.zh)}</span> — ${U.esc(n.en)}${n.approx ? " <em>(approximate)</em>" : ""}${n.unc ? " <em>(needs verification)</em>" : ""}`).join("<br>") +
      `<br><small>${g.refs.length} reference${g.refs.length > 1 ? "s" : ""} · ${dedupe.size} work–food pair${dedupe.size > 1 ? "s" : ""}${names.length > 1 ? ` · ${names.length} historical names share this point` : ""}</small>`,
      { direction: "top", offset: [0, -size / 2] });
    m.on("click", () => select(g.key));
    m.addTo(layer);
  }
  function select(key, pan) {
    selectedKey = key; render();
    const g = groups.find(x => x.key === key);
    if (g && pan) map.setView([g.lat, g.lon], Math.max(map.getZoom(), 6));
    if (window.innerWidth <= 1100) $("detail").scrollIntoView({ behavior: "smooth" });
  }

  // distinct historical names at one point (a name = text form + identification + precision)
  function nameGroups(refs) {
    const m = new Map();
    for (const r of refs) {
      const k = r.place_in_text + "|" + r.historical_place_name_en + "|" + r.location_type;
      if (!m.has(k)) m.set(k, { key: k, zh: r.place_in_text, en: r.historical_place_name_en, type: r.location_type, approx: r.coordinates_approximate === "yes",
        notes: new Set(), periods: new Set(), src: r.geo_source, url: r.geo_source_url, refs: [], unc: 0 });
      const n = m.get(k); n.refs.push(r); n.periods.add(r.geo_period); if (r.geo_notes) n.notes.add(r.geo_notes); if (r.mappable !== "yes") n.unc++;
    }
    return [...m.values()].sort((a, b) => b.refs.length - a.refs.length);
  }

  // ---------------------------------------------------------------- reference card (shared by panel and off-map lists)
  function highlight(quote, terms) {
    let h = U.esc(quote);
    const parts = [...new Set(terms.flatMap(t => String(t).match(HAN) || []))].sort((a, b) => b.length - a.length);
    for (const t of parts) h = h.split(t).join(`\u0001${t}\u0002`);
    return h.replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
  }
  function refHTML(r, opts = {}) {
    const ic = ICONS[r.icon_group] || ICONS.other;
    const cite = r.cites_earlier_source !== "no"
      ? `<dt>Earlier source</dt><dd class="cite-yes">Cites an earlier source (${U.esc(r.cites_earlier_source)}): ${U.esc(r.quotes_earlier_source)}</dd>`
      : `<dt>Earlier source</dt><dd>None identified in review</dd>`;
    const evidence = r.association_explicit_or_inferred === "inferred"
      ? `<dt>Inferred</dt><dd>${U.esc(r.inferred_association || "—")}</dd>`
      : (r.explicit_textual_evidence ? `<dt>Evidence</dt><dd>${U.esc(r.explicit_textual_evidence)}</dd>` : "");
    const loc = opts.noLocation ? `<dt>Not mapped</dt><dd>${U.esc(r.note)}</dd>` :
      `<dt>Location</dt><dd>${U.esc(r.historical_place_name_en)} · ${U.esc(r.location_type)} · ${U.esc(r.geo_period)} · <a href="${r.geo_source_url}" target="_blank" rel="noopener">${U.esc(r.geo_source)} record</a>${r.geo_notes ? `<br><small>${U.esc(r.geo_notes)}</small>` : ""}</dd>`;
    const ann = ANN[r.candidate_id];
    return `<article class="ref" data-ref="${U.esc(r.candidate_id)}">
      <div class="meta"><span class="dot" style="background:${U.dynColor(r.dynasty)}"></span>
        <strong>${U.bi(U.esc(r.literary_work), U.enTitle(U.work(r.work_id)))}</strong><br>
        ${U.author(r)} · ${r.dynasty}${r.dynasty_uncertain === "yes" ? " (dynasty uncertain)" : ""} · <a href="methodology.html#${r.work_id}" title="composition date from the corpus metadata">${U.esc(r.composition_date)}</a></div>
      <p class="quote" lang="zh-Hant">${highlight(r.original_quotation, [r.food_name, r.place_in_text])}</p>
      <p class="tr">${U.esc(r.english_translation)}</p>
      ${ann ? `<div class="annotation"><p class="ann-label">Annotation</p>${Content.render(ann)}</div>` : ""}
      <div><span class="badge">${U.esc(r.relationship_type)}</span> <span class="badge ${r.confidence}">${r.confidence} confidence</span>
        <span class="badge">${r.association_explicit_or_inferred}</span>${r.mappable === "needs_verification" ? ' <span class="badge low">needs verification</span>' : ""}</div>
      <dl>
        <dt>Food</dt><dd><span class="glyph" style="background:${ic[2]}" lang="zh-Hant" title="${ic[1]}">${ic[0]}</span> ${U.bi(U.esc(r.food_name), `<span title="English name from the AI-assisted review">${U.esc(r.food_name_english)}</span>`)} <small>(${U.cat(r.food_category)})</small></dd>
        <dt>Place in text</dt><dd>${U.place(r.place_in_text, r.place_referent || r.historical_place_name_en)}</dd>
        ${r.secondary_relationship ? `<dt>Also</dt><dd>${U.esc(r.secondary_relationship)}</dd>` : ""}
        ${evidence}${cite}
        <dt>Review note</dt><dd>${U.esc(r.reasoning)}</dd>
        ${r.reviewer_flags ? `<dt>Flags</dt><dd>${U.esc(r.reviewer_flags)}</dd>` : ""}
        ${loc}
        <dt>Source text</dt><dd class="src-link"><a href="${r.text_url}" target="_blank" rel="noopener">Read in the original text ↗</a>
          <br><small>${U.esc(r.text_link_label)}; ${U.esc(r.section)}, line ${r.line_number} of the project file. ${r.text_url.includes("#:~:text=") ? "Supporting browsers highlight the passage." : ""}</small></dd>
      </dl><p class="ref-id">Ref. <a href="map.html?ref=${encodeURIComponent(r.candidate_id)}" title="Stable reference ID; links to this entry">${U.esc(r.candidate_id)}</a></p></article>`;
  }

  // ---------------------------------------------------------------- detail panel
  const SORTS = {
    dynasty: (a, b) => DYN.indexOf(a.dynasty) - DYN.indexOf(b.dynasty) || a.literary_work.localeCompare(b.literary_work) || a.line_number - b.line_number,
    work: (a, b) => a.literary_work.localeCompare(b.literary_work) || a.line_number - b.line_number,
    relationship: (a, b) => RELS.indexOf(a.relationship_type) - RELS.indexOf(b.relationship_type),
    confidence: (a, b) => ["high", "medium", "low"].indexOf(a.confidence) - ["high", "medium", "low"].indexOf(b.confidence),
  };
  function showDetail(g) {
    const names = nameGroups(g.refs);
    const dedupe = new Set(g.refs.map(r => r.dedupe_key)).size;
    $("detail").innerHTML = `<p class="kicker" data-text="map/selected-kicker">Selected location</p>
      <h2>${U.bi([...new Set(names.map(n => n.zh))].map(U.esc).join("、"), [...new Set(names.map(n => n.en))].map(U.esc).join("; "), "stack")}</h2>
      <p class="muted" style="margin:.2rem 0">${g.refs.length} reference${g.refs.length > 1 ? "s" : ""} · ${dedupe} distinct work–food pair${dedupe > 1 ? "s" : ""}${names.length > 1 ? ` · <strong>${names.length} historical names share this point</strong>` : ""}
        · <button type="button" class="linkish" id="clear-sel">close</button></p>
      ${names.length > 1 ? `<p class="note" style="font-size:.86rem" data-text="map/shared-point-note">These names are different identifications that happen to use the same coordinates (for example a region represented by the seat of its capital). Each keeps its own precision and notes below.</p>` : ""}
      <ul class="place-names">${names.map((n, i) => `<li><a href="#pg-${i}" class="nm">${U.place(n.zh, n.en)}</a>
        <div class="meta">${n.approx ? '<span class="badge medium">approximate</span>' : '<span class="badge high">precise</span>'} ${U.esc(n.type)} · ${[...n.periods].map(U.esc).join("; ")} ·
          <a href="${n.url}" target="_blank" rel="noopener">${U.esc(n.src)}</a> · ${n.refs.length} ref.${n.unc ? ` · <span class="cite-yes">${n.unc} need verification</span>` : ""}
          ${n.notes.size ? `<br>${[...n.notes].map(U.esc).join("<br>")}` : ""}</div></li>`).join("")}</ul>
      <div class="detail-tools"><div><label class="lab" for="d-sort" style="margin:0">Order references by</label>
        <select id="d-sort">${Object.keys(SORTS).map(k => `<option value="${k}"${k === detailSort ? " selected" : ""}>${k}</option>`).join("")}</select></div></div>
      ${names.map((n, i) => `<section class="place-group" id="pg-${i}"><h3>${U.bi(`<span class="zh">${U.esc(n.zh)}</span>`, `<small class="muted">${U.esc(n.en)}</small>`)}</h3>
        ${[...n.refs].sort(SORTS[detailSort]).map(r => refHTML(r)).join("")}</section>`).join("")}
      <p class="status-note" data-text="map/selected-note">Reviews are AI-assisted and not human-verified.</p>`;
    Content.applyText($("detail"));
    $("clear-sel").onclick = () => { selectedKey = null; render(); };
    $("d-sort").onchange = e => { detailSort = e.target.value; showDetail(g); };
  }
  // Overview panel text: your writing in content/02-map/map-overview.md and map-overview-note.md
  // (the texts below are used only if those files cannot be read; an empty file shows nothing)
  const overview = {
    "map-overview-text": `<p>Select a marker, or a row in the list below the map, to read every passage at that point: original Chinese, translation, work and date, relationship to the place, confidence, sources and a link to the original text.</p>`,
    "map-overview-note": `<p>Food–place associations were reviewed with AI assistance and have not been human-verified. The map shows a reviewed subset of the automatically found candidates, so the number of markers reflects that sample, not the historical importance of places.</p>`,
  };
  [["map-overview-text", "02-map/map-overview.md"], ["map-overview-note", "02-map/map-overview-note.md"]].forEach(([id, file]) =>
    Content.get(file).then(md => {
      if (md == null) return;
      overview[id] = /\S/.test(md.replace(/\r/g, "").replace(/<!--[\s\S]*?(-->|$)/g, "")) ? Content.render(md) : "";
      const el = document.getElementById(id);
      if (el) { el.innerHTML = overview[id]; el.hidden = !overview[id]; }
    }));
  function showSummary(rows) {
    const byRel = RELS.map(r => [r, rows.filter(x => x.relationship_type === r).length]).filter(x => x[1]);
    const byIcon = Object.entries(cnt(rows, "icon_group")).sort((a, b) => b[1] - a[1]);
    $("detail").innerHTML = `<p class="kicker" data-text="map/overview-kicker">Current selection</p><h2 data-text="map/overview-heading">Overview</h2>
      <div class="muted" id="map-overview-text">${overview["map-overview-text"]}</div>
      <h3 data-text="map/overview-by-dynasty">By dynasty</h3><table class="data"><tbody>${DYN.map(d => `<tr><td><span class="dot" style="background:${U.dynColor(d)}"></span> ${d}</td><td class="num">${rows.filter(r => r.dynasty === d).length}</td></tr>`).join("")}</tbody></table>
      <h3 data-text="map/overview-by-category">By food category</h3><table class="data"><tbody>${byIcon.map(([k, n]) => `<tr><td><span class="glyph" style="background:${ICONS[k][2]};width:1.2rem;height:1.2rem;font-size:.72rem" lang="zh-Hant">${ICONS[k][0]}</span> ${ICONS[k][1]}</td><td class="num">${n}</td></tr>`).join("")}</tbody></table>
      <h3 data-text="map/overview-by-relationship">By relationship</h3><table class="data"><tbody>${byRel.map(([r, n]) => `<tr><td>${r}</td><td class="num">${n}</td></tr>`).join("")}</tbody></table>
      <div class="status-note" id="map-overview-note" style="margin-top:1.2rem"${overview["map-overview-note"] ? "" : " hidden"}>${overview["map-overview-note"]}</div>`;
    Content.applyText($("detail"));
  }

  // ---------------------------------------------------------------- reference browser and off-map lists
  let browserSort = "dynasty";
  function renderBrowser(rows) {
    // in English-only display, place and food are sorted by their English names
    const en = U.lang === "en";
    const key = { dynasty: SORTS.dynasty,
      place: en ? (a, b) => a.historical_place_name_en.localeCompare(b.historical_place_name_en) : (a, b) => a.place_in_text.localeCompare(b.place_in_text, "zh"),
      food: en ? (a, b) => a.food_name_english.localeCompare(b.food_name_english) : (a, b) => a.food_name.localeCompare(b.food_name, "zh"), work: SORTS.work }[browserSort];
    const th = (k, l) => `<th>${k ? `<button data-k="${k}">${l}${browserSort === k ? " ▲" : ""}</button>` : l}</th>`;
    $("browser-table").innerHTML = `<thead><tr>${th("place", "Place")}${th("food", "Food")}${th("work", "Work")}${th("dynasty", "Dynasty")}${th(null, "Relationship")}${th(null, "Confidence")}${th(null, "")}</tr></thead><tbody>` +
      [...rows].sort(key).map(r => { const ic = ICONS[r.icon_group];
        return `<tr><td>${ANN[r.candidate_id] ? '<span title="has your annotation" aria-label="annotated">✎ </span>' : ""}${U.place(r.place_in_text, r.historical_place_name_en, "stack")}${r.coordinates_approximate === "yes" ? "<small> · approximate</small>" : ""}</td>
        <td><span class="glyph" style="background:${ic[2]};width:1.2rem;height:1.2rem;font-size:.72rem" lang="zh-Hant">${ic[0]}</span> ${U.bi(U.esc(r.food_name), U.esc(r.food_name_english), "stack")}</td>
        <td>${U.bi(U.esc(r.literary_work), U.enTitle(U.work(r.work_id)), "stack")}</td><td>${r.dynasty}</td>
        <td><small>${U.esc(r.relationship_type)} · ${r.association_explicit_or_inferred}</small></td><td><span class="badge ${r.confidence}">${r.confidence}</span></td>
        <td><button class="btn" style="padding:.1rem .55rem;font-size:.85rem" data-k="${r.lat.toFixed(4)},${r.lon.toFixed(4)}">Show</button></td></tr>`; }).join("") + "</tbody>";
    $("browser-table").querySelectorAll("th button").forEach(b => b.onclick = () => { browserSort = b.dataset.k; render(); });
    $("browser-table").querySelectorAll("td button").forEach(b => b.onclick = () => { select(b.dataset.k, true); $("map").scrollIntoView({ behavior: "smooth", block: "center" }); });
  }
  function renderOffmap(o, u) {
    for (const [id, rows, n] of [["l-overseas", o, "n-overseas"], ["l-unresolved", u, "n-unresolved"]]) {
      $(n).textContent = rows.length;
      const byPlace = new Map();
      [...rows].sort(SORTS.dynasty).forEach(r => { if (!byPlace.has(r.place_in_text)) byPlace.set(r.place_in_text, []); byPlace.get(r.place_in_text).push(r); });
      $(id).innerHTML = `<div class="card-list">${[...byPlace].map(([pl, rs]) => `<p class="place-head">${U.bi(U.esc(pl), `<small class="muted">${U.esc(rs[0].place_referent || rs[0].modern_geographic_equivalent || "")}</small>`)}</p>` +
        rs.map(r => refHTML(r, { noLocation: true })).join("")).join("") || '<p class="muted">None with the current filters.</p>'}</div>`;
    }
  }

  // ---------------------------------------------------------------- events
  document.querySelectorAll("#filters input, #filters select").forEach(el => el.addEventListener(el.type === "search" ? "input" : "change", render));
  const seg = (id, cb) => document.querySelectorAll(`#${id} button`).forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)); cb(b.dataset.v); render();
  }));
  seg("style-seg", v => style = v);
  seg("weight-seg", v => weightMode = v);
  $("icons-all").onclick = () => { document.querySelectorAll("input[name=icon]").forEach(x => x.checked = true); render(); };
  $("icons-none").onclick = () => { document.querySelectorAll("input[name=icon]").forEach(x => x.checked = false); render(); };
  $("reset").addEventListener("click", () => {
    document.querySelectorAll("#filters input[type=checkbox]").forEach(x => x.checked = !["f-cited", "f-uncertain", "f-annotated"].includes(x.id));
    ["f-food", "f-genre", "f-work"].forEach(id => $(id).value = "");
    $("f-assoc").value = "all"; DYN.forEach(d => dynOn.add(d)); selectedKey = null;
    history.replaceState(null, "", location.pathname);
    render();
  });
  render();
  document.addEventListener("langchange", () => { fillWorks(); render(); });
  if (params.get("style") === "category") document.querySelector('#style-seg button[data-v="category"]').click();
  // deep link: map.html?place=番禺 opens that place; ?work=<work_id>, ?dynasty=Tang and ?style=category also work
  if (params.get("place")) {
    const g = groups.find(x => x.refs.some(r => r.place_in_text === params.get("place")));
    if (g) select(g.key, true);
  }
  // ?ref=<reference ID> opens the entry (on the map, or in the overseas / unresolved lists) and highlights its card
  function openRef(id) {
    const flash = root => { const c = root && root.querySelector(`[data-ref="${CSS.escape(id)}"]`); if (c) { c.classList.add("flash"); c.scrollIntoView({ block: "start" }); } return c; };
    const p = P.find(r => r.candidate_id === id);
    if (p) {
      if (p.mappable !== "yes") $("f-uncertain").checked = true;
      if (p.coordinates_approximate === "yes") $("f-approx").checked = true;
      select(p.lat.toFixed(4) + "," + p.lon.toFixed(4), true);
      return flash($("detail"));
    }
    for (const id2 of ["d-overseas", "d-unresolved"]) $(id2).open = true;
    return flash($("offmap"));
  }
  // annotations load asynchronously; the map is redrawn once they arrive (nothing changes if there are none)
  Content.annotations().then(a => {
    ANN = a;
    const n = Object.keys(ANN).length;
    $("ann-filter").hidden = n === 0;
    $("ann-count").textContent = n;
    if (n) render();
    if (params.get("ref")) openRef(params.get("ref"));
  });
})();
