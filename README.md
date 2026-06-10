# Nafas · Whitelabel Studio

A control panel for whitelabeling the Nafas app. Define a company with a unique
code, theme it (colors, logo, splash) and toggle its **content filters**, then
review a live **before/after** preview that navigates through every app screen —
exactly how a launched clone would look when it boots with that company code.

This is a **front-end studio with a mocked backend** (per the chosen approach):
the "server" lives in `js/api.js` and persists to `localStorage`, but every call
is async and returns plain data, so it can be swapped for a real HTTP API without
touching the UI or the rendered app.

## Run it

No build step. Serve the folder with any static server and open it:

```bash
cd "Nafas Revamp"
python3 -m http.server 4178
# then open http://localhost:4178/whitelabel-studio/
```

(The repo already includes `.claude/launch.json` so the Claude Code preview can
launch the same server via the `studio` config.)

## How the whitelabel model works

A company's whitelabel package has four parts — the things the Nafas→PIF
example varies:

| Group | What it controls | Where |
|---|---|---|
| **Identity** | App name (EN/AR), logo, splash background + pattern | `tokens.splash*`, `appName`, `logo` |
| **Theme tokens** | bg, surface, text, accent/brand, CTA colors, radius (light *or* dark) | `tokens.*` |
| **Content filters** | Per-plan feature gates: Habits, Instant Session, Family Codes, Assessments, Fitness, Master Classes, Company messaging | `filters.*` |
| **Content (copy)** | Per-string EN/AR overrides — onboarding slide titles/subtitles, the final CTA, Home banner & instant-session text | `content[key]` |
| **Illustrations** | Per-slot image: baseline or a validated custom upload (e.g. the Habits empty-state running man) | `assets[key]` |

Each company also keeps a **version history** (`versions[]`) of saved snapshots.

### Quick theme vs. full control

The **Quick theme** panel (top of Theme tokens) derives the entire token set from
two inputs — a **mode** (light/dark) and a **brand colour** — via
`deriveQuickTheme(mode, brand)` in `js/seed.js` (it mixes tints/shades and picks
readable on-accent/on-CTA colours automatically). The full per-token grid stays
below for users who want to fine-tune any individual value; each token also has a
per-item **↺ reset** back to the Nafas baseline.

### Versioning

**Save current as version** snapshots the company's editable state (identity,
tokens, filters, copy, illustrations) into `versions[]`; **Revert** restores any
snapshot. A company is seeded with an "Original" version on creation, history is
bounded to the last 30, and the API methods are `saveVersion(code, label)` /
`revertVersion(code, versionId)`.

> Storage is migrated `v1 → v2` on first load: PIF's theme is restored to its
> original teal preset and every company is backfilled with content/assets maps
> and an "Original" version.

> **The editor follows the active preview tab.** Identity, theme tokens, splash
> and content filters are app-wide and always shown. The **copy** and
> **illustration** controls below them are scoped to the screen currently selected
> in the preview — switch to the Onboarding tab to edit onboarding text, the
> Habits tab to swap its illustration, and so on. Screens with nothing
> screen-specific show a short note instead.

### Editing copy

The **Content** section of the editor lists the overridable strings for the
active screen (grouped) with EN + AR fields. A company that doesn't override a key falls back to
the catalog default, so the before/after preview shows exactly where a brand has
customised wording. Each overridden field gets a **↺ reset** to drop back to the
default. Onboarding is a real 3-slide flow — use the **Slide 1/2/3** selector in
the preview bar (or click the dots in the phone) to edit and review each slide.

Add a new editable string by appending to `CONTENT_CATALOG` in `js/seed.js`
(`{ key, label, en, ar, multiline? }`) and reading it in a screen via
`C(ctx, "your.key")`.

### Swapping icons & illustrations

Image slots come in two flavours, both handled by the same machinery:

- **Illustrations** — large art, e.g. the Habits empty-state running man.
- **Icons** — small square marks, e.g. each Profile list-row icon and each Home
  wellbeing-pillar icon. Created with the `iconSlot()` helper (tighter spec:
  square, min 96×96, ≤200 KB), rendered inside the existing icon badge.

The **Icons & illustrations** section of the editor (scoped to the active screen
tab) lets a company keep the **baseline** or flip a per-slot toggle to upload a
**custom** image. Uploads are validated against the slot's spec so they fit the
box perfectly — wrong type, oversized file, too small, or wrong aspect ratio are
all rejected with a specific message; a valid image reports its dimensions and is
fitted with `object-fit: contain`.

To customise more icons anywhere in the app, add an `iconSlot(key, label, screen,
emoji)` to `ASSET_CATALOG` and render it in the screen with
`IMG(ctx, key, baselineEmoji)`. A full illustration slot is defined longhand:

```js
{
  key: "habits.empty",
  label: "Habits · empty state",
  baselineEmoji: "🏃",
  box: { w: 120, h: 120 },   // on-screen render size
  aspect: 1,                  // required width / height (any ratio is supported)
  minW: 240, minH: 240,       // minimum upload (~2× for retina)
  maxKB: 500,
  types: ["image/png", "image/webp", "image/svg+xml", "image/jpeg"],
  hint: "Square 1:1 · min 240×240px · PNG/WebP/SVG · ≤500 KB",
}
```

Render it in a screen with `IMG(ctx, "habits.empty", baselineMarkup)`. SVGs are
accepted without a pixel check (scalable). PIF ships with a seeded custom
illustration so the before/after difference is visible immediately.

The runtime contract a cloned app cares about is one call:

```js
api.getTheme(companyCode) // -> { appName, logo, tokens, filters }
```

i.e. *"given my company id, hand me my assets, colors and content filters."*

## File map

```
whitelabel-studio/
  index.html        Studio shell (rail · editor · stage)
  css/studio.css    Studio chrome
  css/app.css       Token-driven app theme (every value is a CSS var)
  js/api.js         Mocked whitelabel backend (defineCompany / getTheme / ...)
  js/seed.js        Token catalog, built-in logos, Nafas baseline + PIF preset
  js/screens.js     The 8 themeable mock screens + filter gating
  js/phone.js       Maps theme tokens -> CSS vars, renders one phone
  js/studio.js      Controller: registry, live editor, before/after navigator
```

## Adding more screens (it's built to extend)

Each screen is a small object in `js/screens.js`:

```js
const myScreen = {
  id: "library",
  label: { en: "Library", ar: "المكتبة" },
  gatedBy: "libraryPillar",        // optional: hide when this filter is off
  render({ theme, filters, lang }) {
    return `${statusbar(lang)} ...your themed markup using app.css classes...`;
  },
};
```

Then add it to the `SCREENS` array. Use the shared CSS classes (`.card`,
`.pillar`, `.cta`, `.banner`, `.bottomNav(...)`, etc.) — they all read theme
tokens, so the new screen skins per company automatically. The 36 documented
flows in `../nafas-knowledge-base/` are the source of truth for each screen's
content and which company filters gate it.

## Notes

- Company codes are minted from the name (e.g. `Diriyah` → `DIRIYA`), uniqueness enforced.
- The **baseline Nafas** company is read-only — it is the permanent "before".
- Edits autosave (debounced) to `localStorage`; "Delete" removes a clone.
- Language toggle (EN/عربي) flips the preview to full RTL.
