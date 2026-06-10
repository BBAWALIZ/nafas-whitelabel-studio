// ============================================================
//  Phone renderer. Turns a theme's tokens into CSS custom
//  properties on the .phone element, then renders the chosen
//  screen inside it. This is where "given a company, paint the
//  app" actually happens on screen.
// ============================================================

import { SCREENS } from "./screens.js";

// theme.tokens (camelCase) -> CSS var names (kebab) used by app.css
const TOKEN_TO_VAR = {
  bg: "--bg", surface: "--surface", surface2: "--surface-2", border: "--border",
  text: "--text", dim: "--dim", accent: "--accent", accentContrast: "--accent-contrast",
  cta: "--cta", ctaText: "--cta-text",
  splashBg: "--splash-bg", splashFg: "--splash-fg",
};

function tokenStyle(tokens) {
  const parts = [];
  for (const [k, v] of Object.entries(TOKEN_TO_VAR)) {
    if (tokens[k] != null) parts.push(`${v}:${tokens[k]}`);
  }
  if (tokens.radius != null) parts.push(`--radius:${tokens.radius}px`);
  return parts.join(";");
}

// Returns a complete .phone DOM node for one company + screen.
export function renderPhone({ theme, filters, lang, screenId, slide = 1 }) {
  const screen = SCREENS.find(s => s.id === screenId) || SCREENS[0];
  const phone = document.createElement("div");
  phone.className = "phone";
  phone.setAttribute("style", tokenStyle(theme.tokens));

  const body = screen.render({ theme, filters, lang, content: theme.content || {}, assets: theme.assets || {}, slide });
  phone.innerHTML = `
    <div class="notch"></div>
    <div class="phone-screen" dir="${lang === "ar" ? "rtl" : "ltr"}">${body}</div>`;
  return phone;
}
