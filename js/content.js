/* Your writing: loads the Markdown files in content/ into the page sections marked data-content="<file path>".

   How it finds the text
   - Served over http(s) (local preview server, GitHub Pages): reads content/<path>.md directly, so a saved edit
     shows on the next page reload.
   - Opened by double-clicking (file://): browsers block reading files that way, so it uses data/content.js,
     a bundle of the same files made by scripts/build_content.py.

   Empty files
   - A file that is empty, or holds only <!-- comments -->, counts as empty.
   - Empty writing sections show a "Your text" placeholder only in a local preview (file://, localhost,
     127.0.0.1, or any address with ?drafts). On the published site they are hidden, and so is a whole section
     marked data-hide-if-empty when all its writing spaces are empty.
   - Empty annotations are never shown.

   The Markdown supported is deliberately small: headings, paragraphs, **bold**, *italic*, `code`, [links](url),
   bare https:// links, bulleted and numbered lists, > quotations and --- rules. Raw HTML is shown as text.

   Equations (LaTeX): $$ … $$ or \[ … \] on their own lines for a displayed equation, $ … $ or \( … \) inside a
   sentence. The LaTeX is passed through untouched and drawn by KaTeX (vendor/katex), loaded only on pages that
   have an equation. */
const Content = (function () {
  const cache = {};
  const usingBundle = new Set();
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stripComments = md => String(md).replace(/\r/g, "").replace(/<!--[\s\S]*?(-->|$)/g, "");
  const isPreview = () => location.protocol === "file:" || ["localhost", "127.0.0.1", ""].includes(location.hostname) ||
    new URLSearchParams(location.search).has("drafts");

  async function get(path) {
    if (path in cache) return cache[path];
    let text = null;
    if (location.protocol !== "file:") {
      try {
        const r = await fetch("content/" + path.split("/").map(encodeURIComponent).join("/"), { cache: "no-cache" });
        if (r.ok) text = await r.text();
      } catch (e) { /* fall back to the bundle */ }
    }
    if (text === null && window.CONTENT_BUNDLE && path in CONTENT_BUNDLE.files) {
      text = CONTENT_BUNDLE.files[path];
      usingBundle.add(path);
    }
    return (cache[path] = text);
  }

  // ---------------------------------------------------------------- Markdown
  const CJK = /[⺀-鿿＀-￯　-〿]/;
  function safeUrl(u) {
    const raw = u.replace(/&amp;/g, "&");
    return !/^\s*(javascript|data|vbscript):/i.test(raw);
  }
  // **bold** and *italic* inside link text, e.g. [*Methodology*](methodology.html)
  const linkText = t => t.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+?)\*/g, "<em>$1</em>");
  function inline(text) {
    const keep = [];
    const hold = html => "\u0000" + (keep.push(html) - 1) + "\u0000";
    // inline LaTeX first, so no Markdown rule touches it: \( … \) or $ … $ (not "$5 and $6": the closing $ may not
    // be followed by a digit, and neither $ may sit against a space on the inside)
    const math = [];
    const holdMath = tex => "\u0001" + (math.push(tex) - 1) + "\u0001";
    text = String(text).replace(/\\\((.+?)\\\)/g, (m, tex) => holdMath(tex))
      .replace(/(^|[^\\$])\$(?=\S)([^$]*?\S)\$(?![\d$])/g, (m, pre, tex) => pre + holdMath(tex));
    let s = esc(text);
    s = s.replace(/`([^`]+)`/g, (m, c) => hold(`<code>${c}</code>`));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => safeUrl(u)
      ? hold(`<a href="${u}"${/^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : ""}>${linkText(t)}</a>`) : m);
    s = s.replace(/https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]/g, u => hold(`<a href="${u}" target="_blank" rel="noopener">${u}</a>`));
    s = s.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+?)__/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*\w])\*(?!\s)([^*]+?)\*(?!\w)/g, "$1<em>$2</em>").replace(/(^|[^_\w])_(?!\s)([^_]+?)_(?![\w])/g, "$1<em>$2</em>");
    s = s.replace(/ {2,}\n|\\\n/g, "<br>").replace(/\n/g, " ");
    s = s.replace(/\u0001(\d+)\u0001/g, (m, i) => `<span class="math-inline">${esc(math[+i])}</span>`);
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i]);
  }
  function joinLines(lines) {   // no space between lines that break inside Chinese text
    return lines.reduce((acc, l) => {
      if (!acc) return l;
      if (/ {2,}$|\\$/.test(acc)) return acc + "\n" + l;
      return CJK.test(acc.slice(-1)) && CJK.test(l[0] || "") ? acc + l : acc + " " + l;
    }, "");
  }
  const MATH_OPEN = /^\s*(\$\$|\\\[)/;
  function render(md) {
    const lines = stripComments(md).split("\n");
    const out = [];
    let i = 0;
    const blank = l => !l.trim();
    const listRe = /^\s*([-*+]|\d+[.)])\s+/;
    while (i < lines.length) {
      const l = lines[i];
      if (blank(l)) { i++; continue; }
      let m;
      if (MATH_OPEN.test(l)) {   // displayed equation: $$ … $$ or \[ … \], kept exactly as written
        const open = l.trim().slice(0, 2), close = open === "$$" ? "$$" : "\\]";
        let body = l.trim().slice(2), done = false, j = i + 1;
        if (body.trim().length >= 2 && body.trimEnd().endsWith(close)) { body = body.trimEnd().slice(0, -2); done = true; }
        while (!done && j < lines.length) {
          const cur = lines[j++];
          if (cur.trimEnd().endsWith(close)) { body += "\n" + cur.trimEnd().slice(0, -2); done = true; }
          else body += "\n" + cur;
        }
        if (done) { out.push(`<div class="math-display">${esc(body.trim())}</div>`); i = j; continue; }
      }
      if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) {
        const lvl = Math.min(6, Math.max(3, m[1].length + 1));   // # and ## → h3, ### → h4 (the page already has h1/h2)
        out.push(`<h${lvl}>${inline(m[2])}</h${lvl}>`); i++; continue;
      }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
      if (/^\s*>/.test(l)) {
        const q = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ""));
        out.push(`<blockquote>${render(q.join("\n"))}</blockquote>`); continue;
      }
      if (listRe.test(l)) {
        const ordered = /^\s*\d/.test(l), items = [];
        while (i < lines.length && !blank(lines[i]) || (i + 1 < lines.length && blank(lines[i]) && listRe.test(lines[i + 1]) && /^\s*\d/.test(lines[i + 1]) === ordered)) {
          const cur = lines[i];
          if (blank(cur)) { i++; continue; }
          if (listRe.test(cur)) items.push([cur.replace(listRe, "")]);
          else if (items.length) items[items.length - 1].push(cur.trim());
          i++;
        }
        const tag = ordered ? "ol" : "ul";
        out.push(`<${tag}>${items.map(it => `<li>${inline(joinLines(it))}</li>`).join("")}</${tag}>`); continue;
      }
      const p = [];
      while (i < lines.length && !blank(lines[i]) && !/^(#{1,6})\s|^\s*>|^\s*(-{3,}|\*{3,})\s*$/.test(lines[i]) && !listRe.test(lines[i]) && !(p.length && MATH_OPEN.test(lines[i]))) p.push(lines[i++].trim());
      out.push(`<p>${inline(joinLines(p))}</p>`);
    }
    return out.join("\n");
  }
  const isEmpty = md => md == null || !stripComments(md).trim();

  // ---------------------------------------------------------------- equations (KaTeX)
  const BASE = ((document.currentScript && document.currentScript.getAttribute("src")) || "js/content.js").replace(/js\/content\.js.*$/, "");
  let katexLoading = null;
  function loadKatex() {
    if (window.katex) return Promise.resolve();
    if (!katexLoading) katexLoading = new Promise((ok, fail) => {
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = BASE + "vendor/katex/katex.min.css";
      document.head.appendChild(css);
      const s = document.createElement("script");
      s.src = BASE + "vendor/katex/katex.min.js"; s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
    return katexLoading;
  }
  // draws every equation inside root; if KaTeX cannot load, the LaTeX stays visible as text
  function typeset(root = document) {
    const els = [...root.querySelectorAll(".math-display, .math-inline")].filter(e => !e.dataset.typeset);
    if (!els.length) return Promise.resolve();
    return loadKatex().then(() => els.forEach(e => {
      katex.render(e.textContent, e, { displayMode: e.classList.contains("math-display"), throwOnError: false });
      e.dataset.typeset = "yes";
    })).catch(() => console.warn("KaTeX could not be loaded (vendor/katex); equations are shown as LaTeX."));
  }

  // ---------------------------------------------------------------- page sections
  async function fill() {
    const slots = [...document.querySelectorAll("[data-content]")];
    const preview = isPreview();
    await Promise.all(slots.map(async el => {
      const path = el.dataset.content + ".md";
      const md = await get(path);
      el.classList.add("author-text");
      if (!isEmpty(md)) { el.innerHTML = render(md); el.hidden = false; el.dataset.filled = "yes"; typeset(el); return; }
      el.dataset.filled = "no";
      if (preview) {
        el.innerHTML = `<p class="placeholder">${md == null
          ? `Could not read <code>content/${esc(path)}</code>. Preview with the local server (see README), or run <code>scripts/build_content.py</code>.`
          : esc(el.dataset.placeholder || "")}<span class="ph-file">Edit: <code>website/content/${esc(path)}</code></span></p>`;
        el.hidden = false;
      } else { el.innerHTML = ""; el.hidden = true; }
    }));
    if (!preview) document.querySelectorAll("[data-hide-if-empty]").forEach(sec => {
      const s = [...sec.querySelectorAll("[data-content]")];
      sec.hidden = s.length > 0 && s.every(x => x.dataset.filled === "no");
    });
    if (location.protocol === "file:" && usingBundle.size && window.CONTENT_BUNDLE) notice();
  }
  function notice() {
    if (document.getElementById("bundle-note")) return;
    const d = document.createElement("div");
    d.id = "bundle-note"; d.className = "bundle-note";
    d.innerHTML = `Local file preview: your writing is shown as bundled on ${esc(CONTENT_BUNDLE.generated)}. After editing, run
      <code>python3 website/scripts/build_content.py</code> and reload, or use the preview server (README). <button type="button" aria-label="Close">×</button>`;
    d.querySelector("button").onclick = () => d.remove();
    document.body.appendChild(d);
  }

  // ---------------------------------------------------------------- annotations
  // content/10-annotations/annotations.md: one "## <reference ID>" heading per entry, your text underneath.
  async function annotations() {
    const md = await get("10-annotations/annotations.md");
    const out = {};
    if (md == null) return out;
    let id = null, buf = [];
    const flush = () => {
      if (id && buf.join("\n").trim()) {
        if (out[id]) console.warn(`Annotation ${id} appears more than once; the texts are joined.`);
        out[id] = (out[id] ? out[id] + "\n\n" : "") + buf.join("\n").trim();
      }
    };
    for (const line of stripComments(md).split("\n")) {
      const m = line.match(/^##\s+(\S+)\s*$/);
      if (m) { flush(); id = m[1]; buf = []; } else if (id) buf.push(line);
    }
    flush();
    return out;
  }

  // ---------------------------------------------------------------- page text (titles, headings, captions, descriptions)
  // Elements marked data-text="<file>/<name>" take their text from content/00-page-text/<file>.md, entry "## <name>".
  // If the file or the entry is missing, the wording already in the page stays. An entry left empty hides the element.
  // {id} in an entry stands for a number or list the site fills in itself (the element with that id is kept).
  const TEXT_DIR = "00-page-text/";
  const textFiles = {};
  function parseEntries(md) {
    const out = {};
    let key = null, buf = [];
    const flush = () => { if (key) out[key] = buf.join("\n").trim(); };
    for (const line of stripComments(md).split("\n")) {
      const m = line.match(/^##\s+(\S+)\s*$/);
      if (m) { flush(); key = m[1]; buf = []; } else if (key) buf.push(line);
    }
    flush();
    return out;
  }
  function textFile(name) {
    if (!(name in textFiles)) textFiles[name] = get(TEXT_DIR + name + ".md").then(md => md == null ? null : parseEntries(md));
    return textFiles[name];
  }
  const INLINE_ONLY = /^(H[1-6]|SPAN|A|SUMMARY|LEGEND|BUTTON|STRONG|EM|CITE|SMALL|LABEL|TITLE)$/;
  function setText(el, text) {
    if (el.tagName === "TITLE") { document.title = text.replace(/[*_`]/g, ""); return; }
    // keep the elements the site fills in (numbers, lists) so they can be put back where {id} stands
    const keep = {};
    el.querySelectorAll("[id]").forEach(k => { keep[k.id] = k; });
    const targets = {};
    el.querySelectorAll("a[href]").forEach(a => { targets[a.getAttribute("href")] = a.getAttribute("target"); });
    let html;
    if (el.tagName === "DIV") html = render(text);
    else if (el.tagName === "UL" || el.tagName === "OL") {   // the list itself is already on the page: use only its items
      const tmp = document.createElement("div");
      tmp.innerHTML = render(text);
      html = [...tmp.querySelectorAll("li")].map(li => li.outerHTML).join("");
    } else {
      const paras = text.split(/\n\s*\n/).map(p => p.split("\n").map(l => l.trim()).filter(Boolean)).filter(p => p.length);
      html = paras.map(p => inline(joinLines(p))).join(INLINE_ONLY.test(el.tagName) ? " " : "<br><br>");
    }
    el.innerHTML = html.replace(/\{([\w-]+)\}/g, (m, id) => keep[id] ? `<span data-keep="${id}"></span>` : m);
    el.querySelectorAll("[data-keep]").forEach(s => { s.replaceWith(keep[s.dataset.keep]); delete keep[s.dataset.keep]; });
    // anything whose {id} was removed from the text is kept out of sight, so the page scripts still find it
    const left = Object.values(keep).filter(k => !el.contains(k) && !document.getElementById(k.id));
    if (left.length) { const h = document.createElement("span"); h.hidden = true; left.forEach(k => h.appendChild(k)); el.appendChild(h); }
    typeset(el);
    // links open where they did before (same tab or new tab)
    el.querySelectorAll("a[href]").forEach(a => {
      const h = a.getAttribute("href");
      if (h in targets) { if (targets[h]) a.setAttribute("target", targets[h]); else { a.removeAttribute("target"); a.removeAttribute("rel"); } }
    });
  }
  async function applyText(root = document) {
    const els = [...root.querySelectorAll("[data-text]")];
    if (root !== document && root.matches && root.matches("[data-text]")) els.unshift(root);
    await Promise.all(els.map(async el => {
      const [file, name] = el.dataset.text.split("/");
      const entries = await textFile(file);
      if (!entries || !(name in entries)) return;
      if (!entries[name]) { el.hidden = true; return; }
      if (el.dataset.textDone === entries[name]) return;
      setText(el, entries[name]);
      el.dataset.textDone = entries[name];
    }));
  }

  // Pages start with class "text-pending", which hides the original HTML wording until your
  // page-text files have loaded, so the old wording does not flash. Shown anyway after 2 seconds.
  const reveal = () => document.documentElement.classList.remove("text-pending");
  setTimeout(reveal, 2000);
  const start = () => { fill(); applyText().then(reveal, reveal); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  return { get, render, annotations, isPreview, esc, applyText, typeset };
})();
