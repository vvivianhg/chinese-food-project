/* Home page: the dynasty timeline, computed from data/site-data.js.
   (The statistics grid that used to be here was removed; the numbers remain in the data and the downloads.) */
(function () {
  const T = SITE.totals;
  document.getElementById("n-works").textContent = T.works;
  document.getElementById("timeline").innerHTML = SITE.dynasties.map(d => {
    const ws = SITE.works.filter(w => w.dynasty === d);
    return `<div class="era">
      <div class="bar" style="background:${U.dynColor(d)}"></div>
      <h3>${d} <span class="zh" lang="zh-Hant">${U.DYN_ZH[d]}</span></h3>
      <div class="dates">${U.DYN_DATES[d]} · ${ws.length} works</div>
      <ul>${ws.map(w => `<li><a href="methodology.html#${w.id}">${U.title(w, "stack")}</a></li>`).join("")}</ul></div>`;
  }).join("");
})();
