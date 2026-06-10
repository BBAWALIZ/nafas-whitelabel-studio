// ============================================================
//  Seed data: theme token catalog, built-in logos, baseline
//  Nafas theme, and the PIF whitelabel preset (from the assets).
// ============================================================

// The set of features a company plan can gate. Drives "whitelabeled
// content filters" — the mock screens read these flags live.
export const FILTER_CATALOG = [
  { key: "habitsTab",            name: "Habits",              desc: "Habits tab + home preview" },
  { key: "instantSession",       name: "Instant Session",     desc: "Book-now card on Home" },
  { key: "familyCodes",          name: "Family Codes",        desc: "Share access with family" },
  { key: "wellbeingAssessments", name: "Wellbeing Measures",  desc: "Wellbeing assessment cards" },
  { key: "careerAssessments",    name: "Career Assessments",  desc: "Career measurement cards" },
  { key: "fitnessPillar",        name: "Fitness",             desc: "Fitness pillar on Home" },
  { key: "masterClasses",        name: "Master Classes",      desc: "Master courses pillar" },
  { key: "companyMessaging",     name: "Company Messaging",   desc: "Floating contact button" },
];

export const ALL_FILTERS_ON = Object.fromEntries(FILTER_CATALOG.map(f => [f.key, true]));

// ---- Editable copy ----
// Each entry is a content string a company can override (EN + AR).
// Screens read these via the resolver in screens.js and fall back to
// the defaults below when a company hasn't overridden them.
export const CONTENT_CATALOG = [
  {
    group: "Onboarding",
    screen: "onboarding",
    keys: [
      { key: "onb.1.title", label: "Slide 1 · Title",
        en: "Experts to guide your wellbeing journey", ar: "خبراء لدعمك في رحلة العافية" },
      { key: "onb.1.sub", label: "Slide 1 · Subtitle", multiline: true,
        en: "Your personal guide to a calmer mind, a healthier body, and a life where you thrive.",
        ar: "دليلك الشخصي لعقل أكثر هدوءًا، وجسد أكثر صحة، وحياة تزدهر بها." },
      { key: "onb.2.title", label: "Slide 2 · Title",
        en: "Regular wellbeing assessments", ar: "مقاييس دورية لتطمئن على عافيتك" },
      { key: "onb.2.sub", label: "Slide 2 · Subtitle", multiline: true,
        en: "Join expert-led masterclasses, coaching, and meditations to unlock your potential — all in one place.",
        ar: "دورات يقودها خبراء، وجلسات تدريبية، وتأملات لإطلاق إمكاناتك، كل ذلك في مكان واحد." },
      { key: "onb.3.title", label: "Slide 3 · Title",
        en: "A growing content library", ar: "مكتبة محتوى متجددة" },
      { key: "onb.3.sub", label: "Slide 3 · Subtitle", multiline: true,
        en: "Create lasting change with effective techniques and track your progress with our method.",
        ar: "ابنِ تغييرًا دائمًا من خلال تقنيات مثبتة وتتبع تقدمك من خلال نهجنا." },
      { key: "onb.cta", label: "Final button", en: "Get Started", ar: "بدء الاستخدام" },
    ],
  },
  {
    group: "Home",
    screen: "home",
    keys: [
      { key: "home.checkin.title", label: "Check-in banner · Title",
        en: "Regular wellbeing check-in", ar: "اطمئن على عافيتك" },
      { key: "home.checkin.sub", label: "Check-in banner · Subtitle",
        en: "Take this week's assessment", ar: "أكمل مقياس هذا الأسبوع" },
      { key: "home.instant.sub", label: "Instant session · Subtitle",
        en: "Book a consult in 60 min", ar: "احجز جلسة خلال 60 دقيقة" },
    ],
  },
];

// Flat default lookup built from the catalog: { key: {en, ar} }.
export const DEFAULT_CONTENT = (() => {
  const m = {};
  for (const g of CONTENT_CATALOG) for (const k of g.keys) m[k.key] = { en: k.en, ar: k.ar };
  return m;
})();

// ---- Replaceable illustrations ----
// Each slot has a baseline (used unless the company opts into a custom image)
// and a hard spec the uploaded image is validated against, so a custom asset
// is guaranteed to fit the box perfectly (no squish, no crop surprises).
const ICON_TYPES = ["image/png", "image/webp", "image/svg+xml"];

// Small square icon slot (e.g. list-row or pillar icons).
function iconSlot(key, label, screen, baselineEmoji) {
  return {
    key, label, screen, baselineEmoji, kind: "icon",
    box: { w: 22, h: 22 },           // rendered inside a ~42px badge
    aspect: 1, minW: 96, minH: 96, maxKB: 200, types: ICON_TYPES,
    hint: "Square icon · min 96×96px · PNG/WebP/SVG · ≤200 KB",
  };
}

export const ASSET_CATALOG = [
  {
    group: "Illustrations",
    slots: [
      {
        key: "habits.empty",
        label: "Habits · empty state",
        screen: "habits",
        kind: "illustration",
        baselineEmoji: "🏃",
        box: { w: 120, h: 120 },                 // on-screen render size
        aspect: 1,                                 // required width / height
        minW: 240, minH: 240,                      // min upload (~2× for retina)
        maxKB: 500,
        types: ["image/png", "image/webp", "image/svg+xml", "image/jpeg"],
        hint: "Square 1:1 · min 240×240px · PNG/WebP/SVG · ≤500 KB",
      },
    ],
  },
  {
    group: "Profile icons",
    slots: [
      iconSlot("profile.personal",   "Personal information", "profile", "👤"),
      iconSlot("profile.statistics", "My statistics",        "profile", "📊"),
      iconSlot("profile.favorites",  "Favorites",            "profile", "⭐"),
      iconSlot("profile.reminders",  "Reminders",            "profile", "🔔"),
      iconSlot("profile.contact",    "Contact my company",   "profile", "🏢"),
      iconSlot("profile.privacy",    "Privacy & data",       "profile", "🔒"),
      iconSlot("profile.settings",   "Settings",             "profile", "⚙️"),
    ],
  },
  {
    group: "Home · pillar icons",
    slots: [
      iconSlot("home.pillar.coaching",   "Coaching",       "home", "🗣️"),
      iconSlot("home.pillar.breathing",  "Breathing",      "home", "🌬️"),
      iconSlot("home.pillar.meditation", "Meditation",     "home", "🧘"),
      iconSlot("home.pillar.library",    "Library",        "home", "📚"),
      iconSlot("home.pillar.master",     "Master Classes", "home", "🎓"),
      iconSlot("home.pillar.fitness",    "Fitness",        "home", "🏋️"),
    ],
  },
];

export const ASSET_BY_KEY = (() => {
  const m = {};
  for (const g of ASSET_CATALOG) for (const s of g.slots) m[s.key] = s;
  return m;
})();

// A seeded custom illustration for PIF (inline SVG), to demo the feature.
const PIF_MEDITATE_SVG =
  "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' fill='none'>
      <circle cx='120' cy='66' r='26' fill='#0b6e5e'/>
      <path d='M68 174c0-32 23-56 52-56s52 24 52 56' stroke='#0b6e5e' stroke-width='15' stroke-linecap='round'/>
      <path d='M58 176h124' stroke='#0b6e5e' stroke-width='15' stroke-linecap='round'/>
    </svg>`);

// ---- Built-in logos (re-colorable inline SVG) ----
export const LOGOS = {
  nafas: (c) => `<svg class="logo-svg" width="34" height="34" viewBox="0 0 64 64" fill="none">
    <path d="M32 6c-7 9-7 18 0 27 7-9 7-18 0-27Z" fill="${c}"/>
    <path d="M32 13c-12 6-16 16-13 28 11-3 17-12 13-28Z" fill="${c}" opacity=".82"/>
    <path d="M32 13c12 6 16 16 13 28-11-3-17-12-13-28Z" fill="${c}" opacity=".82"/>
    <circle cx="32" cy="40" r="22" stroke="${c}" stroke-width="3.4" fill="none"/>
  </svg>`,
  pif: (c) => `<svg class="logo-svg" width="34" height="34" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="22" stroke="${c}" stroke-width="3" fill="none"/>
    <path d="M32 16c-3 6-3 12 0 18M32 16c3 6 3 12 0 18" stroke="${c}" stroke-width="2.4"/>
    <path d="M20 40c8 4 16 4 24 0" stroke="${c}" stroke-width="2.4" fill="none"/>
    <path d="M22 30l20 12M42 30L22 42" stroke="${c}" stroke-width="2" opacity=".8"/>
  </svg>`,
  bloom: (c) => `<svg class="logo-svg" width="34" height="34" viewBox="0 0 64 64" fill="none">
    <g stroke="${c}" stroke-width="3.2" fill="none">
      <circle cx="32" cy="32" r="7"/>
      <path d="M32 25V8M32 39v17M25 32H8M39 32h17M27 27 16 16M37 27 48 16M27 37 16 48M37 37 48 48"/>
    </g></svg>`,
};

// Renders a theme's logo at a given color/size context.
export function renderLogo(theme, { color, size = 34, withWordmark = false } = {}) {
  const c = color || theme.tokens.splashFg || "#fff";
  const logo = theme.logo || { kind: "builtin", id: "bloom" };
  let mark = "";
  if (logo.kind === "img" && logo.src) {
    mark = `<img src="${logo.src}" alt="" style="height:${size}px;width:auto;border-radius:7px;object-fit:contain"/>`;
  } else if (logo.kind === "mono") {
    mark = `<span style="font-weight:800;font-size:${size * 0.7}px;color:${c};letter-spacing:.02em">${logo.text || "?"}</span>`;
  } else {
    const fn = LOGOS[logo.id] || LOGOS.bloom;
    mark = fn(c);
  }
  if (!withWordmark) return mark;
  return `<span class="logo-wrap">${mark}<span style="font-weight:800;font-size:${size * 0.62}px;color:${c}">${theme.appName.en}</span></span>`;
}

// ---- Baseline Nafas theme (the "before") ----
export const NAFAS_THEME = {
  code: "NAFAS",
  appName: { en: "Nafas", ar: "نفس" },
  logo: { kind: "builtin", id: "nafas" },
  locked: true, // baseline cannot be deleted
  tokens: {
    bg: "#0a0b0e", surface: "#16181d", surface2: "#1e2127", border: "#262a31",
    text: "#ffffff", dim: "#9aa0a8",
    accent: "#4ec2a8", accentContrast: "#04140f",
    cta: "#ffffff", ctaText: "#0a0b0e",
    radius: 18,
    splashBg: "#0a0b0e", splashFg: "#ffffff", splashPattern: "none",
  },
  filters: { ...ALL_FILTERS_ON },
  content: {},
  assets: {},
};

// ---- PIF preset (matches the whitelabel screenshots in /splash & onboarding) ----
export const PIF_PRESET = {
  code: "PIF",
  appName: { en: "PIF Wellbeing", ar: "صندوق الاستثمارات" },
  logo: { kind: "builtin", id: "pif" },
  tokens: {
    bg: "#e9f1ec", surface: "#ffffff", surface2: "#f1f6f2", border: "#d7e4dc",
    text: "#0e2a23", dim: "#5f7c72",
    accent: "#0b6e5e", accentContrast: "#ffffff",
    cta: "#0b6e5e", ctaText: "#ffffff",
    radius: 18,
    splashBg: "#0b6e5e", splashFg: "#ffffff", splashPattern: "rings",
  },
  filters: { ...ALL_FILTERS_ON, familyCodes: false, careerAssessments: false, instantSession: false },
  content: {
    "onb.1.sub": {
      en: "Backed by PIF — your personal guide to a calmer mind, a healthier body, and a life where you thrive.",
      ar: "بدعم من صندوق الاستثمارات العامة — دليلك الشخصي لعقل أكثر هدوءًا وحياة تزدهر بها.",
    },
  },
  assets: {
    "habits.empty": { mode: "custom", src: PIF_MEDITATE_SVG, w: null, h: null },
  },
};

export const PRESETS = [PIF_PRESET];

// ---- Quick-theme generator ----
// Derives a full token set from just a mode (light/dark) + a brand colour,
// so a user can theme the app from one choice instead of ten.
function hexToRgb(h) {
  h = String(h).replace("#", "");
  if (h.length === 3) h = h.split("").map(x => x + x).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return "#" + c(r) + c(g) + c(b);
}
function mix(hex, withHex, amt) {
  const a = hexToRgb(hex), b = hexToRgb(withHex);
  return rgbToHex(a[0] + (b[0] - a[0]) * amt, a[1] + (b[1] - a[1]) * amt, a[2] + (b[2] - a[2]) * amt);
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastText(hex) { return luminance(hex) > 0.45 ? "#0a0b0e" : "#ffffff"; }

export function isLightTheme(tokens) { return luminance(tokens?.bg || "#0a0b0e") > 0.5; }

export function deriveQuickTheme(mode, brand) {
  if (mode === "light") {
    return {
      bg: mix(brand, "#ffffff", 0.90),
      surface: "#ffffff",
      surface2: mix(brand, "#ffffff", 0.95),
      border: mix(brand, "#ffffff", 0.82),
      text: mix(brand, "#000000", 0.72),
      dim: mix(brand, "#7a8a86", 0.55),
      accent: brand,
      accentContrast: contrastText(brand),
      cta: brand,
      ctaText: contrastText(brand),
      splashBg: brand,
      splashFg: "#ffffff",
    };
  }
  return {
    bg: "#0a0b0e", surface: "#16181d", surface2: "#1e2127", border: "#262a31",
    text: "#ffffff", dim: "#9aa0a8",
    accent: brand, accentContrast: contrastText(brand),
    cta: "#ffffff", ctaText: "#0a0b0e",
    splashBg: "#0a0b0e", splashFg: "#ffffff",
  };
}

// Token metadata for the editor color pickers
export const TOKEN_FIELDS = [
  { key: "bg",            label: "Background" },
  { key: "surface",       label: "Surface / cards" },
  { key: "surface2",      label: "Surface alt" },
  { key: "border",        label: "Border" },
  { key: "text",          label: "Text" },
  { key: "dim",           label: "Dim text" },
  { key: "accent",        label: "Accent / brand" },
  { key: "accentContrast",label: "On-accent text" },
  { key: "cta",           label: "Button fill" },
  { key: "ctaText",       label: "Button text" },
];
