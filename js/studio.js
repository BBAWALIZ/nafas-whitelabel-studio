// ============================================================
//  Studio controller — ties the mock backend, the editor and
//  the before/after preview together.
// ============================================================

import { api } from "./api.js";
import { renderPhone } from "./phone.js";
import { visibleScreens, SCREENS } from "./screens.js";
import { FILTER_CATALOG, TOKEN_FIELDS, LOGOS, renderLogo, PIF_PRESET,
         CONTENT_CATALOG, DEFAULT_CONTENT, ASSET_CATALOG, ASSET_BY_KEY,
         deriveQuickTheme, isLightTheme } from "./seed.js";

const $ = (s, r = document) => r.querySelector(s);

const state = {
  companies: [],
  baseline: null,
  selectedCode: null,
  screenId: "home",
  onbSlide: 1, // which onboarding slide the preview shows
  lang: "en",
  mode: "split", // split | single
};

const selected = () => state.companies.find(c => c.code === state.selectedCode);

// ---------------------------------------------------------------
//  Boot
// ---------------------------------------------------------------
async function init() {
  state.baseline = await api.getBaseline();
  state.companies = await api.listCompanies();
  // default to the first non-baseline company (the PIF example)
  const firstClone = state.companies.find(c => !c.locked);
  state.selectedCode = (firstClone || state.companies[0]).code;

  wireChrome();
  renderRail();
  renderEditor();
  renderStage();
}

function wireChrome() {
  $("#newCompanyBtn").addEventListener("click", openNewCompanyModal);

  $("#langSeg").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    state.lang = b.dataset.lang;
    [...e.currentTarget.children].forEach(c => c.classList.toggle("active", c === b));
    renderStage();
  });
  $("#compareSeg").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    state.mode = b.dataset.mode;
    [...e.currentTarget.children].forEach(c => c.classList.toggle("active", c === b));
    renderStage();
  });
}

// ---------------------------------------------------------------
//  Left rail — company registry
// ---------------------------------------------------------------
function renderRail() {
  const list = $("#companyList");
  list.innerHTML = state.companies.map(c => {
    const sw = c.tokens.splashBg;
    const fg = c.tokens.splashFg;
    return `<button class="company-chip ${c.code === state.selectedCode ? "active" : ""}" data-code="${c.code}">
      <span class="company-swatch" style="background:${sw}">${renderLogo(c, { color: fg, size: 16 })}</span>
      <span class="company-chip-main">
        <span class="company-chip-name">${c.appName.en}</span>
        <span class="company-chip-code">${c.code}</span>
      </span>
      ${c.locked ? '<span class="lock">baseline</span>' : ""}
    </button>`;
  }).join("");
  list.querySelectorAll(".company-chip").forEach(el =>
    el.addEventListener("click", () => selectCompany(el.dataset.code)));
}

function selectCompany(code) {
  state.selectedCode = code;
  // keep current screen valid for this company's filters
  const vis = visibleScreens(selected().filters).map(s => s.id);
  if (!vis.includes(state.screenId)) state.screenId = "home";
  renderRail();
  renderEditor();
  renderStage();
}

// ---------------------------------------------------------------
//  Editor — live theme + content-filter controls
// ---------------------------------------------------------------
function renderEditor() {
  const c = selected();
  const ed = $("#editor");
  if (!c) { ed.innerHTML = `<div class="editor-empty">Select a company.</div>`; return; }

  if (c.locked) {
    ed.innerHTML = `
      <div class="ed-head"><div class="ed-title">${c.appName.en}</div></div>
      <div class="ed-code">${c.code}</div>
      <div class="ed-locked-note">This is the <b>baseline Nafas</b> build — the "before" reference every
        whitelabel is compared against. Define a new company to start theming.</div>
      ${tokenSummary(c)}`;
    return;
  }

  ed.innerHTML = `
    <div class="ed-head"><div class="ed-title">Editing clone</div>
      <button class="btn btn-sm btn-danger" id="deleteBtn">Delete</button></div>
    <div class="ed-code">app booted → api.getTheme('${c.code}')</div>

    ${renderVersions(c)}

    <div class="section-title">Identity</div>
    <div class="field-row">
      <div class="field"><label class="field-label">App name (EN)</label>
        <input class="input" data-name="en" value="${esc(c.appName.en)}"></div>
      <div class="field"><label class="field-label">App name (AR)</label>
        <input class="input" dir="rtl" data-name="ar" value="${esc(c.appName.ar)}"></div>
    </div>

    <div class="field"><label class="field-label">Logo</label>
      <div class="logo-controls">
        <div class="logo-preview" style="background:${c.tokens.splashBg}" id="logoPreview">
          ${renderLogo(c, { color: c.tokens.splashFg, size: 30 })}</div>
        <div style="flex:1">
          <select class="select" id="logoKind" style="margin-bottom:8px">
            <option value="builtin" ${c.logo.kind === "builtin" ? "selected" : ""}>Built-in mark</option>
            <option value="mono" ${c.logo.kind === "mono" ? "selected" : ""}>Monogram</option>
            <option value="img" ${c.logo.kind === "img" ? "selected" : ""}>Upload image</option>
          </select>
          <div id="logoDetail">${logoDetail(c)}</div>
        </div>
      </div>
    </div>

    <div class="section-title">Theme tokens</div>

    <div class="quick-theme">
      <div class="qt-title">⚡ Quick theme <span class="st-note">— set everything from one colour</span></div>
      <div class="qt-grid">
        <div class="seg qt-mode">
          <button data-qtmode="dark" class="${isLightTheme(c.tokens) ? "" : "active"}">Dark</button>
          <button data-qtmode="light" class="${isLightTheme(c.tokens) ? "active" : ""}">Light</button>
        </div>
        <div class="color-field">
          <input type="color" id="qtBrand" value="${c.tokens.accent}">
          <input class="input" id="qtBrandHex" value="${(c.tokens.accent || "").toUpperCase()}">
        </div>
      </div>
      <button class="btn btn-primary btn-sm btn-block" id="qtApply">Generate theme from brand colour</button>
      <div class="qt-hint">Regenerates every token below. You can still fine-tune any of them individually.</div>
    </div>

    <div class="cg-sub">All tokens <span class="st-note">full control</span></div>
    <div class="color-grid">
      ${TOKEN_FIELDS.map(f => colorField(f.key, f.label, c.tokens[f.key], state.baseline.tokens[f.key])).join("")}
    </div>

    <div class="section-title">Splash</div>
    <div class="color-grid">
      ${colorField("splashBg", "Splash bg", c.tokens.splashBg, state.baseline.tokens.splashBg)}
      ${colorField("splashFg", "Splash logo", c.tokens.splashFg, state.baseline.tokens.splashFg)}
    </div>
    <div class="field" style="margin-top:12px"><label class="field-label">Splash pattern</label>
      <select class="select" data-pattern>
        <option value="none" ${c.tokens.splashPattern === "none" ? "selected" : ""}>Plain</option>
        <option value="rings" ${c.tokens.splashPattern === "rings" ? "selected" : ""}>Concentric rings</option>
        <option value="custom" ${c.tokens.splashPattern === "custom" ? "selected" : ""}>Custom SVG</option>
      </select></div>
    ${splashSvgUploader(c)}
    <div class="field"><label class="field-label">Corner radius — ${c.tokens.radius}px</label>
      <input type="range" min="6" max="28" value="${c.tokens.radius}" data-radius style="width:100%"></div>

    <div class="section-title">Content filters</div>
    <div>${FILTER_CATALOG.map(f => filterRow(f, c.filters[f.key])).join("")}</div>

    ${screenScopedSection(c)}`;

  wireEditor();
}

function relTime(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

function renderVersions(c) {
  const list = c.versions || [];
  return `<div class="section-title">Versions <span class="st-note">· save &amp; revert</span></div>
    <button class="btn btn-sm btn-block" id="saveVersionBtn">＋ Save current as version</button>
    <div class="ver-list">
      ${list.map((v, i) => `<div class="ver-row">
        <div class="ver-main"><div class="ver-label">${esc(v.label)}${i === 0 ? ' <span class="ver-latest">latest</span>' : ""}</div>
          <div class="ver-time">${relTime(v.ts)}</div></div>
        <button class="btn btn-sm" data-revert="${v.id}">Revert</button>
      </div>`).join("")}
    </div>`;
}

function splashSvgUploader(c) {
  if (c.tokens.splashPattern !== "custom") return "";
  const src = c.tokens.splashPatternSrc;
  const preview = src
    ? `<img src="${src}" alt="" style="max-width:100%;max-height:100%;object-fit:contain">`
    : `<span class="muted" style="font-size:11px">no SVG</span>`;
  const head = src
    ? `<div class="aslot-mode">Custom SVG <button class="creset" id="splashSvgRemove">↺ remove</button></div>`
    : `<div class="aslot-mode">Vector splash background</div>`;
  const msg = src
    ? `<div class="aslot-msg ok" id="splashSvgMsg">✓ Applied — covers the splash behind the logo.</div>`
    : `<div class="aslot-msg" id="splashSvgMsg">SVG only · ≤200 KB · covers the splash behind the logo.</div>`;
  return `<div class="aslot" id="splashSvgSlot" style="margin-top:10px">
    <div class="aslot-body">
      <div class="aslot-preview" style="background:${c.tokens.splashBg}">${preview}</div>
      <div class="aslot-controls">
        ${head}
        <input type="file" class="aslot-file input" id="splashSvgFile" accept="image/svg+xml">
        ${msg}
      </div>
    </div>
  </div>`;
}

function colorField(key, label, val, baseVal) {
  const changed = baseVal != null && (val || "").toLowerCase() !== (baseVal || "").toLowerCase();
  return `<div class="field">
    <div class="cfield-head"><label class="field-label" style="margin:0">${label}</label>
      <button class="creset" data-treset="${key}" ${changed ? "" : "hidden"}>↺ reset</button></div>
    <div class="color-field">
      <input type="color" value="${val}" data-color="${key}">
      <input class="input" value="${(val || "").toUpperCase()}" data-hex="${key}">
    </div></div>`;
}

function contentField(c, k) {
  const ov = c.content && c.content[k.key];
  const d = DEFAULT_CONTENT[k.key] || { en: "", ar: "" };
  const en = ov ? ov.en : d.en;
  const ar = ov ? ov.ar : d.ar;
  const enCtl = k.multiline
    ? `<textarea class="input cf-en" rows="2">${escText(en)}</textarea>`
    : `<input class="input cf-en" value="${esc(en)}">`;
  const arCtl = k.multiline
    ? `<textarea class="input cf-ar" dir="rtl" rows="2">${escText(ar)}</textarea>`
    : `<input class="input cf-ar" dir="rtl" value="${esc(ar)}">`;
  return `<div class="cfield" data-cfield="${k.key}">
    <div class="cfield-head"><span class="cfield-label">${k.label}</span>
      <button class="creset" data-creset ${ov ? "" : "hidden"}>↺ reset</button></div>
    ${enCtl}${arCtl}
  </div>`;
}

function assetPreview(c, slot) {
  const a = c.assets && c.assets[slot.key];
  if (a && a.mode === "custom" && a.src) {
    return `<img src="${a.src}" alt="" style="max-width:100%;max-height:100%;object-fit:contain">`;
  }
  return `<span style="font-size:30px">${slot.baselineEmoji}</span>`;
}

function assetSlot(c, slot) {
  const a = (c.assets && c.assets[slot.key]) || { mode: "baseline" };
  const isCustom = a.mode === "custom";
  return `<div class="aslot" data-aslot="${slot.key}">
    <div class="aslot-head">
      <div><div class="aslot-name">${slot.label}</div>
        <div class="aslot-hint">${slot.hint}</div></div>
      <label class="switch"><input type="checkbox" class="aslot-toggle" ${isCustom ? "checked" : ""}>
        <span class="track"></span></label>
    </div>
    <div class="aslot-body ${isCustom ? "" : "is-baseline"}">
      <div class="aslot-preview">${assetPreview(c, slot)}</div>
      <div class="aslot-controls">
        <div class="aslot-mode">${isCustom ? "Custom image" : "Baseline (default)"}</div>
        <input type="file" class="aslot-file input" accept="${slot.types.join(",")}" ${isCustom ? "" : "disabled"}>
        <div class="aslot-msg"></div>
      </div>
    </div>
  </div>`;
}

// Validate an uploaded illustration against its slot spec, so it fits perfectly.
function validateImage(file, slot) {
  return new Promise(resolve => {
    if (!slot.types.includes(file.type))
      return resolve({ ok: false, error: `Unsupported type. Use ${slot.types.map(t => t.split("/")[1]).join(", ")}.` });
    if (file.size > slot.maxKB * 1024)
      return resolve({ ok: false, error: `Too large (${Math.round(file.size / 1024)} KB). Max ${slot.maxKB} KB.` });
    const reader = new FileReader();
    reader.onerror = () => resolve({ ok: false, error: "Could not read file." });
    reader.onload = () => {
      const src = reader.result;
      if (file.type === "image/svg+xml")
        return resolve({ ok: true, src, w: null, h: null, note: "SVG (scalable) — accepted." });
      const img = new Image();
      img.onerror = () => resolve({ ok: false, error: "Could not decode image." });
      img.onload = () => {
        const w = img.naturalWidth, h = img.naturalHeight;
        if (w < slot.minW || h < slot.minH)
          return resolve({ ok: false, error: `Too small (${w}×${h}). Min ${slot.minW}×${slot.minH}.` });
        const ar = w / h, tol = 0.04 * slot.aspect;
        if (Math.abs(ar - slot.aspect) > tol)
          return resolve({ ok: false, error: `Wrong aspect — got ${w}×${h} (${ar.toFixed(2)}:1), need ${slot.aspect}:1.` });
        resolve({ ok: true, src, w, h, note: `${w}×${h} ✓ fits perfectly.` });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

// Content + Illustrations scoped to the screen currently shown in the preview.
function screenScopedSection(c) {
  const sid = state.screenId;
  const screenLabel = (SCREENS.find(s => s.id === sid)?.label?.en) || sid;
  const groups = CONTENT_CATALOG.filter(g => g.screen === sid);
  const slots = ASSET_CATALOG.flatMap(g => g.slots).filter(s => s.screen === sid);

  let html = `<div class="section-title">${screenLabel} screen
    <span class="st-note">· copy &amp; images for the active tab</span></div>`;

  if (!groups.length && !slots.length) {
    return html + `<div class="scoped-empty">No screen-specific copy or illustrations for
      <b>${screenLabel}</b> yet. Switch the preview tab to edit another screen — identity,
      theme and filters above apply app-wide.</div>`;
  }
  if (groups.length) {
    html += `<div class="cg-sub">Content <span class="st-note">EN / AR</span></div>`;
    html += groups.map(g => `<div class="content-group">
      ${groups.length > 1 ? `<div class="cg-title">${g.group}</div>` : ""}
      ${g.keys.map(k => contentField(c, k)).join("")}
    </div>`).join("");
  }
  if (slots.length) {
    html += `<div class="cg-sub">Icons &amp; illustrations <span class="st-note">baseline or custom</span></div>`;
    html += slots.map(s => assetSlot(c, s)).join("");
  }
  return html;
}

function filterRow(f, on) {
  return `<label class="filter-row">
    <span><span class="filter-name">${f.name}</span><span class="filter-desc">${f.desc}</span></span>
    <span class="switch"><input type="checkbox" data-filter="${f.key}" ${on ? "checked" : ""}>
      <span class="track"></span></span>
  </label>`;
}

function logoDetail(c) {
  if (c.logo.kind === "builtin") {
    return `<div class="row" style="gap:8px">${Object.keys(LOGOS).map(id => `
      <button class="btn btn-sm" data-logo-id="${id}" style="${c.logo.id === id ? "border-color:var(--s-accent)" : ""};width:44px;height:40px;display:grid;place-items:center">
        ${LOGOS[id](c.tokens.text)}</button>`).join("")}</div>`;
  }
  if (c.logo.kind === "mono") {
    return `<input class="input" id="monoText" maxlength="4" placeholder="PIF" value="${esc(c.logo.text || "")}">`;
  }
  return `<input type="file" accept="image/*" id="logoFile" class="input" style="padding:7px">`;
}

function tokenSummary(c) {
  return `<div class="section-title">Theme tokens</div>
    <div class="color-grid">${TOKEN_FIELDS.slice(0, 6).map(f =>
      `<div class="field"><label class="field-label">${f.label}</label>
        <div class="color-field"><span style="width:34px;height:34px;border-radius:8px;border:1px solid var(--s-line);background:${c.tokens[f.key]}"></span>
        <code>${(c.tokens[f.key] || "").toUpperCase()}</code></div></div>`).join("")}</div>`;
}

// debounced persistence
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const c = selected(); if (!c || c.locked) return;
    await api.updateCompany(c.code, { appName: c.appName, logo: c.logo, tokens: c.tokens, filters: c.filters, content: c.content || {}, assets: c.assets || {} });
  }, 250);
}

function wireEditor() {
  const ed = $("#editor");
  const c = selected();

  $("#deleteBtn")?.addEventListener("click", async () => {
    if (!confirm(`Delete ${c.appName.en} (${c.code})?`)) return;
    await api.deleteCompany(c.code);
    state.companies = await api.listCompanies();
    state.selectedCode = state.companies[0].code;
    renderRail(); renderEditor(); renderStage();
    toast(`Deleted ${c.code}`);
  });

  // app name
  ed.querySelectorAll("[data-name]").forEach(inp =>
    inp.addEventListener("input", () => { c.appName[inp.dataset.name] = inp.value; persist(); renderStage(); refreshLogoPreview(); }));

  // show/hide a token's reset button based on whether it differs from baseline
  const syncTokenReset = (k) => {
    const btn = ed.querySelector(`[data-treset="${k}"]`); if (!btn) return;
    const base = state.baseline.tokens[k];
    btn.hidden = base == null || (c.tokens[k] || "").toLowerCase() === (base || "").toLowerCase();
  };

  // color pickers <-> hex text (kept in sync)
  ed.querySelectorAll("[data-color]").forEach(inp =>
    inp.addEventListener("input", () => {
      const k = inp.dataset.color; c.tokens[k] = inp.value;
      const hex = ed.querySelector(`[data-hex="${k}"]`); if (hex) hex.value = inp.value.toUpperCase();
      syncTokenReset(k); persist(); renderStage(); refreshLogoPreview();
    }));
  ed.querySelectorAll("[data-hex]").forEach(inp =>
    inp.addEventListener("input", () => {
      const k = inp.dataset.hex; const v = inp.value.trim();
      if (!/^#[0-9a-fA-F]{6}$/.test(v)) return;
      c.tokens[k] = v;
      const col = ed.querySelector(`[data-color="${k}"]`); if (col) col.value = v;
      syncTokenReset(k); persist(); renderStage(); refreshLogoPreview();
    }));

  // per-token "reset to baseline"
  ed.querySelectorAll("[data-treset]").forEach(b =>
    b.addEventListener("click", () => {
      const k = b.dataset.treset; const base = state.baseline.tokens[k];
      if (base == null) return;
      c.tokens[k] = base;
      const col = ed.querySelector(`[data-color="${k}"]`); if (col) col.value = base;
      const hex = ed.querySelector(`[data-hex="${k}"]`); if (hex) hex.value = (base || "").toUpperCase();
      b.hidden = true;
      persist(); renderStage(); refreshLogoPreview();
    }));

  // quick theme: derive all tokens from mode + brand colour
  let qtMode = isLightTheme(c.tokens) ? "light" : "dark";
  ed.querySelectorAll(".qt-mode button").forEach(b =>
    b.addEventListener("click", () => {
      qtMode = b.dataset.qtmode;
      ed.querySelectorAll(".qt-mode button").forEach(x => x.classList.toggle("active", x === b));
    }));
  const qtColor = ed.querySelector("#qtBrand");
  const qtHex = ed.querySelector("#qtBrandHex");
  qtColor?.addEventListener("input", () => { qtHex.value = qtColor.value.toUpperCase(); });
  qtHex?.addEventListener("input", () => { if (/^#[0-9a-fA-F]{6}$/.test(qtHex.value.trim())) qtColor.value = qtHex.value.trim(); });
  ed.querySelector("#qtApply")?.addEventListener("click", () => {
    const brand = (qtHex.value.trim().match(/^#[0-9a-fA-F]{6}$/) ? qtHex.value.trim() : qtColor.value);
    Object.assign(c.tokens, deriveQuickTheme(qtMode, brand));
    persist(); renderStage(); renderEditor(); refreshLogoPreview();
    toast(`Theme generated · ${qtMode} · ${brand.toUpperCase()}`);
  });

  // versions: save current / revert to a snapshot
  $("#saveVersionBtn")?.addEventListener("click", async () => {
    const label = (prompt("Name this version:", "") || "").trim();
    await api.saveVersion(c.code, label || undefined);
    c.versions = (await api.getTheme(c.code)).versions;
    renderEditor();
    toast("Version saved");
  });
  ed.querySelectorAll("[data-revert]").forEach(b =>
    b.addEventListener("click", async () => {
      const v = (c.versions || []).find(x => x.id === b.dataset.revert);
      if (!v || !confirm(`Revert to “${v.label}”? Current unsaved changes will be replaced.`)) return;
      const restored = await api.revertVersion(c.code, b.dataset.revert);
      Object.assign(c, restored);
      renderRail(); renderEditor(); renderStage(); refreshLogoPreview();
      toast(`Reverted to “${v.label}”`);
    }));

  // splash pattern + radius
  ed.querySelector("[data-pattern]")?.addEventListener("change", e => {
    c.tokens.splashPattern = e.target.value;
    persist(); renderStage(); renderEditor(); // re-render to show/hide the SVG uploader
  });

  // custom splash SVG upload
  $("#splashSvgFile")?.addEventListener("change", () => {
    const f = $("#splashSvgFile").files[0]; if (!f) return;
    const msg = $("#splashSvgMsg");
    if (f.type !== "image/svg+xml") { msg.className = "aslot-msg err"; msg.textContent = "SVG files only."; $("#splashSvgFile").value = ""; return; }
    if (f.size > 200 * 1024) { msg.className = "aslot-msg err"; msg.textContent = `Too large (${Math.round(f.size / 1024)} KB). Max 200 KB.`; $("#splashSvgFile").value = ""; return; }
    const reader = new FileReader();
    reader.onerror = () => { msg.className = "aslot-msg err"; msg.textContent = "Could not read file."; };
    reader.onload = () => {
      c.tokens.splashPatternSrc = reader.result;
      persist(); renderStage(); renderEditor(); // uploader re-renders into its "applied" state
      toast("Splash SVG updated");
    };
    reader.readAsDataURL(f);
  });

  // remove the custom splash SVG
  $("#splashSvgRemove")?.addEventListener("click", () => {
    delete c.tokens.splashPatternSrc;
    persist(); renderStage(); renderEditor();
  });
  ed.querySelector("[data-radius]")?.addEventListener("input", e => {
    c.tokens.radius = +e.target.value;
    e.target.previousElementSibling.textContent = `Corner radius — ${c.tokens.radius}px`;
    persist(); renderStage();
  });

  // filters
  ed.querySelectorAll("[data-filter]").forEach(inp =>
    inp.addEventListener("change", () => {
      c.filters[inp.dataset.filter] = inp.checked;
      persist();
      // a gated screen may have just appeared/disappeared
      const prev = state.screenId;
      const vis = visibleScreens(c.filters).map(s => s.id);
      if (!vis.includes(state.screenId)) state.screenId = "home";
      renderStage();
      if (state.screenId !== prev) renderEditor();
    }));

  // logo kind
  $("#logoKind")?.addEventListener("change", e => {
    const kind = e.target.value;
    if (kind === "builtin") c.logo = { kind, id: "bloom" };
    else if (kind === "mono") c.logo = { kind, text: c.appName.en.slice(0, 3).toUpperCase() };
    else c.logo = { kind, src: c.logo.src || "" };
    $("#logoDetail").innerHTML = logoDetail(c);
    wireLogoDetail();
    persist(); renderStage(); refreshLogoPreview();
  });
  wireLogoDetail();

  // content overrides (EN/AR per string)
  ed.querySelectorAll(".cfield").forEach(wrap => {
    const key = wrap.dataset.cfield;
    const en = wrap.querySelector(".cf-en");
    const ar = wrap.querySelector(".cf-ar");
    const reset = wrap.querySelector(".creset");
    const apply = () => {
      c.content = c.content || {};
      c.content[key] = { en: en.value, ar: ar.value };
      reset.hidden = false;
      persist(); renderStage();
    };
    en.addEventListener("input", apply);
    ar.addEventListener("input", apply);
    reset.addEventListener("click", () => {
      if (c.content) delete c.content[key];
      const d = DEFAULT_CONTENT[key] || { en: "", ar: "" };
      en.value = d.en; ar.value = d.ar; reset.hidden = true;
      persist(); renderStage();
    });
  });

  // illustrations (baseline toggle + validated custom upload)
  ed.querySelectorAll(".aslot[data-aslot]").forEach(wrap => {
    const key = wrap.dataset.aslot;
    const slot = ASSET_BY_KEY[key];
    if (!slot) return; // skip non-asset cards that reuse the .aslot styling (e.g. splash SVG)
    const toggle = wrap.querySelector(".aslot-toggle");
    const file = wrap.querySelector(".aslot-file");
    const msg = wrap.querySelector(".aslot-msg");

    toggle.addEventListener("change", () => {
      c.assets = c.assets || {};
      const cur = c.assets[key] || {};
      c.assets[key] = { ...cur, mode: toggle.checked ? "custom" : "baseline" };
      persist(); renderEditor(); renderStage();
    });

    file.addEventListener("change", async () => {
      const f = file.files[0]; if (!f) return;
      msg.className = "aslot-msg"; msg.textContent = "Checking…";
      const res = await validateImage(f, slot);
      if (!res.ok) { msg.className = "aslot-msg err"; msg.textContent = res.error; file.value = ""; return; }
      c.assets = c.assets || {};
      c.assets[key] = { mode: "custom", src: res.src, w: res.w, h: res.h };
      persist(); renderStage(); renderEditor();
      const fresh = document.querySelector(`.aslot[data-aslot="${key}"] .aslot-msg`);
      if (fresh) { fresh.className = "aslot-msg ok"; fresh.textContent = res.note; }
      toast(`Illustration updated · ${slot.label}`);
    });
  });
}

function wireLogoDetail() {
  const c = selected();
  $("#logoDetail")?.querySelectorAll("[data-logo-id]").forEach(b =>
    b.addEventListener("click", () => {
      c.logo = { kind: "builtin", id: b.dataset.logoId };
      $("#logoDetail").innerHTML = logoDetail(c); wireLogoDetail();
      persist(); renderStage(); refreshLogoPreview();
    }));
  $("#monoText")?.addEventListener("input", e => {
    c.logo = { kind: "mono", text: e.target.value }; persist(); renderStage(); refreshLogoPreview();
  });
  $("#logoFile")?.addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { c.logo = { kind: "img", src: reader.result }; persist(); renderStage(); refreshLogoPreview(); };
    reader.readAsDataURL(file);
  });
}

function refreshLogoPreview() {
  const c = selected(); const p = $("#logoPreview");
  if (p) { p.style.background = c.tokens.splashBg; p.innerHTML = renderLogo(c, { color: c.tokens.splashFg, size: 30 }); }
  renderRail();
}

// ---------------------------------------------------------------
//  Stage — screen tabs + before/after phones
// ---------------------------------------------------------------
function renderStage() {
  const after = selected();
  const filters = after.filters;

  // screen tabs (respect content filters)
  const tabs = $("#screenTabs");
  const vis = visibleScreens(filters);
  tabs.innerHTML = vis.map(s =>
    `<button class="screen-tab ${s.id === state.screenId ? "active" : ""}" data-screen="${s.id}">${state.lang === "ar" ? s.label.ar : s.label.en}</button>`).join("");
  tabs.querySelectorAll(".screen-tab").forEach(b =>
    b.addEventListener("click", () => { state.screenId = b.dataset.screen; renderStage(); renderEditor(); }));

  // onboarding slide selector (only for the onboarding screen)
  const slideSeg = $("#slideSeg");
  if (state.screenId === "onboarding") {
    slideSeg.hidden = false;
    slideSeg.innerHTML = [1, 2, 3].map(i =>
      `<button data-onbslide="${i}" class="${i === state.onbSlide ? "active" : ""}">${state.lang === "ar" ? "شريحة " + i : "Slide " + i}</button>`).join("");
    slideSeg.querySelectorAll("button").forEach(b =>
      b.addEventListener("click", () => { state.onbSlide = +b.dataset.onbslide; renderStage(); }));
  } else {
    slideSeg.hidden = true; slideSeg.innerHTML = "";
  }

  const body = $("#stageBody");
  body.innerHTML = "";

  const makeCol = (theme, flt, labelHtml) => {
    const col = document.createElement("div");
    col.className = "preview-col";
    const label = document.createElement("div");
    label.innerHTML = labelHtml;
    col.appendChild(label);
    col.appendChild(renderPhone({ theme, filters: flt, lang: state.lang, screenId: state.screenId, slide: state.onbSlide }));
    return col;
  };

  if (state.mode === "split" && !after.locked) {
    body.appendChild(makeCol(state.baseline, state.baseline.filters,
      `<div class="preview-label"><span class="pill">BEFORE</span> ${state.baseline.appName.en} · ${state.baseline.code}</div>`));
    body.appendChild(makeCol(after, filters,
      `<div class="preview-label after"><span class="pill">AFTER</span> ${after.appName.en} · ${after.code}</div>`));
  } else {
    const isBaseline = after.locked;
    body.appendChild(makeCol(after, filters,
      `<div class="preview-label ${isBaseline ? "" : "after"}"><span class="pill">${isBaseline ? "BASELINE" : "AFTER"}</span> ${after.appName.en} · ${after.code}</div>`));
  }

  // onboarding dots inside the phones are clickable too
  body.querySelectorAll(".dots i[data-slide]").forEach(d =>
    d.addEventListener("click", () => { state.onbSlide = +d.dataset.slide; renderStage(); }));
}

// ---------------------------------------------------------------
//  New-company modal
// ---------------------------------------------------------------
function openNewCompanyModal() {
  const scrim = $("#modalScrim");
  $("#modal").innerHTML = `
    <h2>Define a new company</h2>
    <div class="sub">A unique company code is minted on save. Launching the clone with that
      code is how the app pulls its theme &amp; content filters.</div>
    <div class="field"><label class="field-label">Company name</label>
      <input class="input" id="ncName" placeholder="e.g. Diriyah" autofocus></div>
    <div class="field"><label class="field-label">Start from</label>
      <select class="select" id="ncBase">
        <option value="nafas">Nafas baseline (dark)</option>
        <option value="pif">PIF example (light teal)</option>
      </select></div>
    <div class="ed-actions">
      <button class="btn" id="ncCancel">Cancel</button>
      <button class="btn btn-primary" id="ncCreate" style="flex:1">Mint code &amp; launch clone</button>
    </div>`;
  scrim.hidden = false;

  const close = () => { scrim.hidden = true; };
  $("#ncCancel").addEventListener("click", close);
  scrim.addEventListener("click", e => { if (e.target === scrim) close(); }, { once: true });

  $("#ncCreate").addEventListener("click", async () => {
    const name = $("#ncName").value.trim() || "Brand";
    const base = $("#ncBase").value === "pif" ? PIF_PRESET : state.baseline;
    const code = await api.defineCompany({
      appName: { en: name, ar: name },
      logo: { kind: "mono", text: name.slice(0, 3).toUpperCase() },
      tokens: structuredClone(base.tokens),
      filters: structuredClone(base.filters),
      content: structuredClone(base.content || {}),
      assets: structuredClone(base.assets || {}),
    });
    state.companies = await api.listCompanies();
    close();
    selectCompany(code);
    toast(`Company defined · code <b>${code}</b> · clone launched`);
  });
}

// ---------------------------------------------------------------
//  Utils
// ---------------------------------------------------------------
function esc(s = "") { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
function escText(s = "") { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

let toastTimer;
function toast(html) {
  let el = $(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
  el.innerHTML = `<span class="ok">✓</span> ${html}`;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

init();
