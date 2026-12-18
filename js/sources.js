/* Sources page: primary-text table and download list from the data. */
(function () {
  const $ = id => document.getElementById(id);
  $("primary-table").innerHTML = `<thead><tr><th>Work</th><th>Author</th><th>Dynasty</th><th>Edition / base text</th><th>Source</th><th>Licence</th></tr></thead><tbody>` +
    SITE.works.map(w => `<tr><td>${U.title(w, "stack")}</td><td>${U.author(w, "stack")}</td><td>${w.dynasty}</td>
      <td><small>${U.esc(w.edition)}</small></td><td><a href="${encodeURI(w.source_url)}" target="_blank" rel="noopener">${U.esc(decodeURI(w.source_url).replace(/^https:\/\//, "").slice(0, 60))}</a><br><small>accessed ${U.esc(w.access_date)}</small></td>
      <td><small>${U.esc(w.licence)}</small></td></tr>`).join("") + "</tbody>";
  // English titles: type and source of each (translations/english_titles.csv)
  const TYPE = { published: "Published translation", established: "Established English title", descriptive: "Descriptive (AI-assisted)" };
  const order = ["published", "established", "descriptive"];
  $("titles-table").innerHTML = `<thead><tr><th>Chinese title</th><th>Pinyin</th><th>English title shown</th><th>Type</th><th>Source</th></tr></thead><tbody>` +
    [...SITE.works].sort((a, b) => order.indexOf(a.title_type) - order.indexOf(b.title_type)).map(w => `<tr><td lang="zh-Hant">${w.title}</td><td><small>${U.esc(w.title_pinyin)}</small></td>
      <td>${U.enTitle(w)}${w.english_literal && w.english_literal !== w.english ? `<br><small>literal: ${U.esc(w.english_literal)}</small>` : ""}</td><td><small>${TYPE[w.title_type]}</small></td>
      <td><small>${w.title_source_url ? `<a href="${encodeURI(w.title_source_url)}" target="_blank" rel="noopener">${U.esc(w.title_source)}</a>` : "—"}${w.title_note ? `<br>${U.esc(w.title_note)}` : ""}</small></td></tr>`).join("") + "</tbody>";
  const gl = Object.values(SITE.glosses), nCed = gl.filter(g => g[2] === "CC-CEDICT").length;
  const D = SITE.totals.distinct_terms_std_by_type;
  $("gloss-count").textContent = `${gl.length} counted terms (${D.food_item} food items, ${D.eating_word} eating words, ${D.medicinal} medicinal terms): ${nCed} glosses from CC-CEDICT, ${gl.length - nCed} AI-assisted`;
  const nt = t => SITE.works.filter(w => w.title_type === t).length;
  $("title-count").textContent = `${nt("published")} published translations, ${nt("established")} established English titles, ${nt("descriptive")} descriptive translations`;
  const wd = new Map();
  SITE.points.filter(p => p.geo_source === "Wikidata").forEach(p => wd.set(p.geo_source_url, p.historical_place_name_en));
  $("wd-items").innerHTML = [...wd].map(([u, n]) => `<a href="${u}">${u.split("/").pop()}</a> (${U.esc(n)})`).join(", ");
  const DL = [
    ["map_data_v3.csv", "Map-ready food–place references with coordinates"],
    ["map_data_v3.geojson", "The same, as GeoJSON points"],
    ["map_data_uncertain_v3.csv", "Geocoded references that need verification"],
    ["map_data_overseas_v3.csv", "Overseas places (no coordinates)"],
    ["map_data_unresolved_v3.csv", "Unresolved places (no coordinates)"],
    ["geocoded_locations_v3.csv", "One row per location, with repetition-aware counts"],
    ["map_candidates_reviewed_v3.csv", "All reviewed food–place references"],
    ["stats_by_work_v3.csv", "Food reference statistics by work"],
    ["stats_by_dynasty_v3.csv", "By dynasty (pooled and equal-work)"],
    ["sensitivity_dynasty_v3.csv", "Dynasty rates under alternative selections of works"],
    ["stats_by_genre_and_dynasty_v3.csv", "By genre and dynasty"],
    ["stats_by_category_and_dynasty_v3.csv", "By food category and dynasty"],
    ["stats_by_food_item_v3.csv", "Each food term by dynasty and work"],
    ["metadata.csv", "Corpus metadata"],
  ];
  // descriptions: content/00-page-text/sources.md, one "## dl-<file name>" entry per file
  const dlKey = f => "dl-" + f.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  $("dl-table").innerHTML = "<tbody>" + DL.map(([f, d]) => `<tr><td><a href="data/downloads/${f}" download>${f}</a></td><td><span data-text="sources/${dlKey(f)}">${d}</span></td></tr>`).join("") + "</tbody>";
})();
