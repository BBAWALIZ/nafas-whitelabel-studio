// ============================================================
//  Mock whitelabel backend.
//
//  This module is the ONLY place that talks to "the server".
//  Today it persists to localStorage; every method is async and
//  returns plain data, so it can be swapped for real fetch()
//  calls without touching the studio or the rendered app.
//
//  The contract a cloned app cares about:
//    getTheme(companyCode) -> { appName, logo, tokens, filters }
//  i.e. "given my company id, hand me my assets, colors and
//  content filters." That is the whitelabel runtime call.
// ============================================================

import { NAFAS_THEME, PRESETS, PIF_PRESET, ALL_FILTERS_ON } from "./seed.js";

const KEY = "nafas.whitelabel.companies.v2";
const OLD_KEY = "nafas.whitelabel.companies.v1";

// The editable parts a version snapshot captures.
const VERSION_FIELDS = ["appName", "logo", "tokens", "filters", "content", "assets"];
function snapshot(c) {
  const o = {};
  for (const k of VERSION_FIELDS) o[k] = structuredClone(c[k]);
  return o;
}

// Ensure a company has the current schema: content/assets maps + a version
// history seeded with an "Original" snapshot of its current state.
function normalize(c) {
  c.content = c.content || {};
  c.assets = c.assets || {};
  if (c.locked) { c.versions = c.versions || []; return c; }
  if (!c.versions || !c.versions.length) {
    const ts = c.createdAt || Date.now();
    c.versions = [{ id: "v" + ts, label: "Original", ts, snapshot: snapshot(c) }];
  }
  return c;
}

// One-time migration of pre-versioning data (v1 -> v2):
//  • restore PIF's original theme colours (the teal preset)
//  • backfill content/assets/versions
function migrateV1(list) {
  for (const c of list) {
    if (c.code === "PIF") c.tokens = { ...c.tokens, ...structuredClone(PIF_PRESET.tokens) };
    normalize(c);
  }
  return list;
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const migrated = migrateV1(JSON.parse(old));
      write(migrated);
      return migrated;
    }
  } catch (_) {}
  return null;
}
function write(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

// Seed the registry on first run: baseline Nafas + PIF example.
function ensureSeed() {
  let list = read();
  if (!list) {
    list = [structuredClone(NAFAS_THEME), ...PRESETS.map(p => structuredClone(p))].map(normalize);
    write(list);
  }
  return list;
}

// Codes are the unique identifier a clone launches with.
function mintCode(name, list) {
  const base = (name || "brand")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 6) || "BRAND";
  const taken = new Set(list.map(c => c.code));
  if (!taken.has(base)) return base;
  let i = 2;
  while (taken.has(`${base}${i}`)) i++;
  return `${base}${i}`;
}

export const api = {
  async listCompanies() {
    return structuredClone(ensureSeed());
  },

  // Resolve a company's whitelabel package by its code — the call a
  // freshly-launched clone makes at startup.
  async getTheme(code) {
    const list = ensureSeed();
    const found = list.find(c => c.code === code);
    if (!found) throw new Error(`Unknown company code: ${code}`);
    return structuredClone(found);
  },

  // Define a new company. Returns the minted unique code.
  async defineCompany({ appName, logo, tokens, filters, content, assets }) {
    const list = ensureSeed();
    const code = mintCode(appName?.en, list);
    const company = {
      code,
      appName: appName || { en: code, ar: code },
      logo: logo || { kind: "builtin", id: "bloom" },
      tokens: { ...NAFAS_THEME.tokens, ...(tokens || {}) },
      filters: { ...ALL_FILTERS_ON, ...(filters || {}) },
      content: { ...(content || {}) },
      assets: { ...(assets || {}) },
      locked: false,
      createdAt: Date.now(),
    };
    normalize(company); // seeds the "Original" version
    list.push(company);
    write(list);
    return code;
  },

  // Save the company's current state as a named version.
  async saveVersion(code, label) {
    const list = ensureSeed();
    const c = list.find(x => x.code === code);
    if (!c) throw new Error(`Unknown company code: ${code}`);
    if (c.locked) throw new Error("Baseline company is read-only");
    c.versions = c.versions || [];
    const ts = Date.now();
    c.versions.unshift({ id: "v" + ts, label: label || new Date(ts).toLocaleString(), ts, snapshot: snapshot(c) });
    c.versions = c.versions.slice(0, 30); // keep history bounded
    write(list);
    return structuredClone(c.versions);
  },

  // Restore a saved version's snapshot onto the live company.
  async revertVersion(code, versionId) {
    const list = ensureSeed();
    const c = list.find(x => x.code === code);
    if (!c) throw new Error(`Unknown company code: ${code}`);
    if (c.locked) throw new Error("Baseline company is read-only");
    const v = (c.versions || []).find(x => x.id === versionId);
    if (!v) throw new Error(`Unknown version: ${versionId}`);
    Object.assign(c, structuredClone(v.snapshot)); // overwrites editable fields only
    write(list);
    return structuredClone(c);
  },

  async updateCompany(code, patch) {
    const list = ensureSeed();
    const idx = list.findIndex(c => c.code === code);
    if (idx < 0) throw new Error(`Unknown company code: ${code}`);
    if (list[idx].locked) throw new Error("Baseline company is read-only");
    list[idx] = { ...list[idx], ...patch, code };
    write(list);
    return structuredClone(list[idx]);
  },

  async deleteCompany(code) {
    let list = ensureSeed();
    const target = list.find(c => c.code === code);
    if (!target) return;
    if (target.locked) throw new Error("Baseline company is read-only");
    list = list.filter(c => c.code !== code);
    write(list);
  },

  // The immutable "before" baseline, for the comparison view.
  async getBaseline() {
    return structuredClone(NAFAS_THEME);
  },

  // Dev helper: wipe the registry back to seed.
  async reset() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(OLD_KEY);
    return ensureSeed();
  },
};
