// ============================================================
//  Themeable mock screens.
//
//  Each screen.render(ctx) returns the inner HTML of a phone
//  screen. ctx = { theme, filters, lang }. Markup is identical
//  across companies — only the CSS vars (set by phone.js) and
//  the content filters change. That is the whole point: one set
//  of screens, infinite skins.
// ============================================================

import { renderLogo, DEFAULT_CONTENT, ASSET_BY_KEY } from "./seed.js";

const T = (lang, en, ar) => (lang === "ar" ? ar : en);

// Content resolver: company override -> catalog default, in the active language.
function C(ctx, key) {
  const o = (ctx.content && ctx.content[key]) || DEFAULT_CONTENT[key] || { en: "", ar: "" };
  return ctx.lang === "ar" ? (o.ar || o.en) : (o.en || o.ar);
}

// Illustration resolver: a validated custom image (fitted to the slot's box)
// when the company opts in, otherwise the baseline markup.
function IMG(ctx, key, baselineHtml) {
  const a = ctx.assets && ctx.assets[key];
  const slot = ASSET_BY_KEY[key];
  if (a && a.mode === "custom" && a.src && slot) {
    return `<img src="${a.src}" alt="" style="width:${slot.box.w}px;height:${slot.box.h}px;object-fit:contain;display:inline-block">`;
  }
  return baselineHtml;
}

// ---------- shared chrome ----------
function statusbar(lang) {
  const time = "9:41";
  return `<div class="statusbar">
    <span>${time}</span>
    <span class="icons">📶 &nbsp;🔋</span>
  </div>`;
}

function bottomNav(active, filters, lang) {
  const items = [
    { id: "home",     ic: "⌂", en: "Home",     ar: "الرئيسية" },
    filters.habitsTab ? { id: "habits", ic: "↻", en: "Habits", ar: "العادات" } : null,
    { id: "sessions", ic: "▤", en: "Sessions", ar: "الجلسات" },
    { id: "relax",    ic: "♫", en: "Relax",    ar: "استرخاء" },
    { id: "profile",  ic: "◍", en: "Profile",  ar: "حسابي" },
  ].filter(Boolean);
  return `<div class="bottomnav">${items.map(it => `
    <div class="navitem ${it.id === active ? "active" : ""}">
      <span class="ic">${it.ic}</span><span>${T(lang, it.en, it.ar)}</span>
    </div>`).join("")}</div>`;
}

// ---------- screens ----------
const splash = {
  id: "splash",
  label: { en: "Splash", ar: "البداية" },
  render({ theme, lang }) {
    const pat = theme.tokens.splashPattern;
    let bgArt = "";
    if (pat === "rings") {
      bgArt = `<svg class="rings" viewBox="0 0 300 600" preserveAspectRatio="xMidYMid slice">
        ${[60, 120, 180, 240, 300].map(r =>
          `<circle cx="150" cy="300" r="${r}" fill="none" stroke="${theme.tokens.splashFg}" stroke-width="1"/>`).join("")}
      </svg>`;
    } else if (pat === "custom" && theme.tokens.splashPatternSrc) {
      bgArt = `<img class="splash-custom" src="${theme.tokens.splashPatternSrc}" alt="">`;
    }
    return `${statusbar(lang)}
      <div class="splash">
        ${bgArt}
        <div class="spinner"></div>
        <div class="logo-big">
          ${renderLogo(theme, { color: theme.tokens.splashFg, size: 40 })}
          <span style="font-weight:800;font-size:26px;color:${theme.tokens.splashFg}">${T(lang, theme.appName.en, theme.appName.ar)}</span>
        </div>
        <div class="ver">6.0.26</div>
      </div>`;
  },
};

// Per-slide decorative mock (animation area) — purely visual, text comes from content.
const ONB_SLIDE_ART = {
  1: (lang) => `
    <div class="onb-float" style="top:10px;${lang==='ar'?'left':'right'}:14px">🥗</div>
    <div class="onb-float" style="top:120px;${lang==='ar'?'right':'left'}:10px">💪</div>
    <div class="onb-float" style="top:185px;${lang==='ar'?'left':'right'}:22px">💰</div>
    <div class="onb-card" style="margin-top:46px">
      <div class="row"><div class="avatar" style="width:46px;height:46px">🧑‍⚕️</div>
        <div><div style="font-weight:700;font-size:14px">${T(lang, "Zaid Al-Dosari", "زيد الدوسري")}</div>
        <div class="muted">${T(lang, "Financial coach", "مدرب مالي")}</div></div></div>
      <div class="row" style="margin-top:12px"><span class="chip accent">📅 24 Sep · 10:30</span></div>
    </div>`,
  2: (lang) => `
    <div class="onb-float" style="top:30px;${lang==='ar'?'left':'right'}:18px">🚀</div>
    <div class="onb-float" style="top:150px;${lang==='ar'?'right':'left'}:14px">🧘</div>
    <div class="onb-card" style="margin-top:60px;text-align:center">
      <div style="font-size:13px;font-weight:700;margin-bottom:10px">${T(lang, "Inhale", "شهيق")}</div>
      <div style="width:90px;height:90px;margin:0 auto;border-radius:18px;border:2px solid var(--accent);display:grid;place-items:center;font-size:24px">🌬️</div>
      <div class="muted" style="margin-top:10px">${T(lang, "Fully through the nose", "بالكامل من خلال الأنف")}</div>
    </div>`,
  3: (lang) => `
    <div class="onb-float" style="top:24px;${lang==='ar'?'left':'right'}:16px">🎵</div>
    <div class="onb-float" style="top:160px;${lang==='ar'?'right':'left'}:12px">📊</div>
    <div class="onb-card" style="margin-top:54px">
      <div class="duo" style="gap:8px">
        ${["🌧️","🌊","🌲","🌙"].map(e=>`<div style="height:42px;border-radius:10px;background:var(--surface-2);display:grid;place-items:center;font-size:18px">${e}</div>`).join("")}
      </div>
      <div style="display:flex;gap:5px;align-items:flex-end;height:38px;margin-top:12px">
        ${[12,22,16,28,18,30,20].map(h=>`<div style="flex:1;height:${h}px;border-radius:3px;background:var(--accent);opacity:.8"></div>`).join("")}
      </div>
    </div>`,
};

const onboarding = {
  id: "onboarding",
  label: { en: "Onboarding", ar: "التعريف" },
  render(ctx) {
    const { theme, lang } = ctx;
    const slide = Math.min(3, Math.max(1, ctx.slide || 1));
    const isLast = slide === 3;
    return `${statusbar(lang)}
      <div class="onb">
        <div class="onb-top">
          ${renderLogo(theme, { color: theme.tokens.text, size: 26, withWordmark: true })}
          <span class="onb-lang t-dim">${T(lang, "عربي", "English")}</span>
        </div>
        <div class="onb-stage">${(ONB_SLIDE_ART[slide] || ONB_SLIDE_ART[1])(lang)}</div>
        <div class="onb-bottom">
          <div class="onb-title">${C(ctx, `onb.${slide}.title`)}</div>
          <div class="onb-sub">${C(ctx, `onb.${slide}.sub`)}</div>
          <div class="dots">${[1,2,3].map(i => `<i class="${i===slide?"on":""}" data-slide="${i}"></i>`).join("")}</div>
          <div class="cta accent">${isLast ? C(ctx, "onb.cta") : T(lang, "Continue", "التالي")}</div>
        </div>
      </div>`;
  },
};

const home = {
  id: "home",
  label: { en: "Home", ar: "الرئيسية" },
  render(ctx) {
    const { theme, filters, lang } = ctx;
    const banners = [];
    if (filters.familyCodes) banners.push(`<div class="banner dim">
      <div><h4>${T(lang, "Codes to share with family", "رموز لمشاركتها مع عائلتك")}</h4>
      <p>${T(lang, "Invite your loved ones to join", "ادعُ من تحب للانضمام")}</p></div>
      <span class="banner-btn">${T(lang, "Try now", "جرب الآن")}</span></div>`);
    banners.push(`<div class="banner">
      <div><h4>${C(ctx, "home.checkin.title")}</h4>
      <p>${C(ctx, "home.checkin.sub")}</p></div>
      <span class="banner-btn">${T(lang, "Start", "ابدأ")}</span></div>`);

    const pillars = [
      { key: "home.pillar.coaching",   ic: "🗣️", en: "Coaching", ar: "الجلسات", subEn: "Talk to an expert", subAr: "تحدث مع خبير", show: true },
      { key: "home.pillar.breathing",  ic: "🌬️", en: "Breathing", ar: "التنفس", subEn: "Guided exercises", subAr: "تمارين موجهة", show: true },
      { key: "home.pillar.meditation", ic: "🧘", en: "Meditation", ar: "الاسترخاء", subEn: "Calm your mind", subAr: "هدّئ عقلك", show: true },
      { key: "home.pillar.library",    ic: "📚", en: "Library", ar: "المكتبة", subEn: "Articles & guides", subAr: "مقالات وأدلة", show: true },
      { key: "home.pillar.master",     ic: "🎓", en: "Master Classes", ar: "الدورات", subEn: "Expert-led courses", subAr: "دورات بقيادة خبراء", show: filters.masterClasses },
      { key: "home.pillar.fitness",    ic: "🏋️", en: "Fitness", ar: "اللياقة", subEn: "Move your body", subAr: "حرّك جسمك", show: filters.fitnessPillar },
    ].filter(p => p.show);

    const assess = [];
    if (filters.wellbeingAssessments) assess.push({ ic: "🧠", en: "Wellbeing", ar: "الصحة النفسية", n: "5" });
    if (filters.careerAssessments) assess.push({ ic: "💼", en: "Career", ar: "المهنية", n: "3" });

    return `${statusbar(lang)}
      <div class="appbar">
        ${renderLogo(theme, { color: theme.tokens.accent, size: 28 })}
        <div class="mood-pill">🙂 ${T(lang, "How do you feel?", "كيف تشعر؟")}</div>
        <span style="font-size:18px">💬</span>
      </div>
      <div class="scroll"><div class="pad">
        <div style="display:flex;flex-direction:column;gap:10px">${banners.join("")}</div>

        <div class="section-h"><h3>${T(lang, "Upcoming Appointment", "الموعد القادم")}</h3>
          <span class="see-all">${T(lang, "See all", "عرض الكل")}</span></div>
        <div class="card"><div class="between">
          <div class="row"><div class="avatar">🧑‍⚕️</div>
            <div><div style="font-weight:600;font-size:14px">${T(lang, "Dr. Sara N.", "د. سارة")}</div>
            <div class="muted">${T(lang, "Tomorrow · 10:30", "غدًا · 10:30")}</div></div></div>
          <span class="status-badge" style="background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent)">${T(lang, "Approved", "موافق عليه")}</span>
        </div></div>

        ${filters.instantSession ? `<div class="instant" style="margin-top:14px">
          <div class="icon-badge">⚡</div>
          <div style="flex:1"><div style="font-weight:700">${T(lang, "Instant Session", "جلسة فورية")}</div>
          <div style="font-size:11px;opacity:.85">${C(ctx, "home.instant.sub")}</div></div>
          <span style="font-size:18px">›</span></div>` : ""}

        ${filters.habitsTab ? `
        <div class="section-h"><h3>${T(lang, "Upcoming habit", "عاداتك القادمة")}</h3>
          <span class="see-all">${T(lang, "See more", "أكثر")}</span></div>
        <div style="display:flex;gap:11px;overflow-x:auto">
          ${[["💧", "Drink water", "اشرب ماء", 70], ["🚶", "Calm walk", "مشي هادئ", 40]].map(([ic, en, ar, p]) => `
            <div class="card habit-card"><div class="between"><div class="icon-badge">${ic}</div>
              <span class="chip accent">${T(lang, "Today", "اليوم")}</span></div>
              <div style="font-weight:600;margin-top:10px">${T(lang, en, ar)}</div>
              <div class="habit-prog"><i style="width:${p}%"></i></div></div>`).join("")}
        </div>` : ""}

        <div class="section-h"><h3>${T(lang, "The Pillars of Wellbeing", "طريقك نحو العافية")}</h3></div>
        <div class="card" style="padding:0">
          ${pillars.map((p, i) => `<div class="pillar" ${i ? 'style="border-top:1px solid var(--border)"' : ""}>
            <div class="icon-badge">${IMG(ctx, p.key, p.ic)}</div>
            <div class="meta"><div class="ttl">${T(lang, p.en, p.ar)}</div>
            <div class="sub">${T(lang, p.subEn, p.subAr)}</div></div>
            <span class="chev">›</span></div>`).join("")}
        </div>

        ${assess.length ? `<div class="section-h"><h3>${T(lang, "Your Assessments", "مقاييس رفاهيتك")}</h3></div>
        <div class="duo">${assess.map(a => `<div class="card"><div class="duo-img">${a.ic}</div>
          <div class="duo-body"><div class="duo-title">${T(lang, a.en, a.ar)}</div>
          <div class="duo-sub">${a.n} ${T(lang, "assessments", "مقاييس")}</div></div></div>`).join("")}</div>` : ""}

        <div class="section-h"><h3>${T(lang, "Take a Breath", "خذ نفساً")}</h3></div>
        <div class="duo">
          <div class="card"><div class="duo-img">🌬️</div><div class="duo-body">
            <div class="duo-title">${T(lang, "4-7-8 Breathing", "تمرين 4-7-8")}</div></div></div>
          <div class="card"><div class="duo-img">⬜</div><div class="duo-body">
            <div class="duo-title">${T(lang, "Box Breathing", "صندوق التنفس")}</div></div></div>
        </div>
      </div></div>
      ${filters.companyMessaging ? `<div class="fab">💬</div>` : ""}
      ${bottomNav("home", filters, lang)}`;
  },
};

const habits = {
  id: "habits",
  label: { en: "Habits", ar: "العادات" },
  gatedBy: "habitsTab",
  render(ctx) {
    const { filters, lang } = ctx;
    const days = [["Sat", "السبت", 6], ["Sun", "الأحد", 7], ["Mon", "الإثنين", 8], ["Tue", "الثلاثاء", 9], ["Wed", "الأربعاء", 10], ["Thu", "الخميس", 11]];
    return `${statusbar(lang)}
      <div class="pad">
        <div class="t-h1">${T(lang, "Habits", "العادات")}</div>
        <div class="muted" style="margin-bottom:14px">${T(lang, "June 2026", "يونيو 2026")} ⌄</div>
        <div class="date-strip">${days.map(([en, ar, d], i) => `
          <div class="date-cell ${i === 2 ? "active" : ""}"><span>${T(lang, en, ar).slice(0, 3)}</span><b>${d}</b></div>`).join("")}</div>
      </div>
      <div class="scroll"><div class="pad" style="text-align:center;padding-top:60px">
        ${IMG(ctx, "habits.empty", '<div style="font-size:54px">🏃</div>')}
        <div class="t-h2" style="margin-top:14px">${T(lang, "No habits scheduled for today", "لا توجد عادات اليوم")}</div>
        <div class="muted" style="margin:8px auto 22px;max-width:230px;line-height:1.5">${T(lang,
          "That's okay! Add a new goal or schedule one of your existing habits.",
          "لا بأس! أضف هدفًا جديدًا أو جدول إحدى عاداتك.")}</div>
        <div class="cta" style="max-width:200px;margin:0 auto">${T(lang, "Add Habit", "أضف عادة")}</div>
      </div></div>
      <div class="fab">+</div>
      ${bottomNav("habits", filters, lang)}`;
  },
};

const addHabit = {
  id: "addHabit",
  label: { en: "Add Habit", ar: "إضافة عادة" },
  render({ lang }) {
    const fields = [
      ["Category type", "نوع الفئة", "Select category", "اختر الفئة", "⌄", true],
      ["Habit Name", "اسم العادة", "EX: Drink water", "مثال: اشرب ماء", "🌸", true],
      ["Repeat", "التكرار", "Repeat in every…", "كرر كل…", "↻", true],
      ["Target", "الهدف", "Set your target", "حدد هدفك", "◎", true],
      ["Start Date", "تاريخ البدء", "08 Jun, 2026", "08 يونيو 2026", "📅", true],
      ["End Date (Optional)", "تاريخ الانتهاء (اختياري)", "12 Sep, 2026", "12 سبتمبر 2026", "📅", false],
    ];
    return `${statusbar(lang)}
      <div class="appbar"><span style="font-size:18px">‹</span>
        <div class="t-h2">${T(lang, "Add Habit", "إضافة عادة")}</div><span style="width:18px"></span></div>
      <div class="scroll"><div class="pad">
        ${fields.map(([en, ar, phEn, phAr, ic, req]) => `
          <div class="fld"><label>${T(lang, en, ar)}${req ? ' <span class="req">*</span>' : ""}</label>
            <div class="control"><span>${ic}</span><span style="flex:1">${T(lang, phEn, phAr)}</span></div></div>`).join("")}
        <div class="cta" style="margin-top:8px">${T(lang, "Continue", "متابعة")}</div>
      </div></div>`;
  },
};

const sessions = {
  id: "sessions",
  label: { en: "Sessions", ar: "الجلسات" },
  render({ filters, lang }) {
    const rows = [
      ["🧑‍⚕️", "Dr. Sara N.", "د. سارة", "Today · 10:30", "اليوم · 10:30", "Approved", "موافق عليه"],
      ["👩‍⚕️", "Coach Lina", "المدربة لينا", "Sep 24 · 14:00", "24 سبتمبر · 14:00", "Pending", "بانتظار"],
      ["🧑‍🏫", "Dr. Omar", "د. عمر", "Sep 28 · 09:00", "28 سبتمبر · 09:00", "Upcoming", "قادم"],
    ];
    return `${statusbar(lang)}
      <div class="pad"><div class="t-h1">${T(lang, "My Sessions", "جلساتي")}</div>
        <div class="row" style="gap:8px;margin-top:8px">
          <span class="chip accent">${T(lang, "Upcoming", "القادمة")}</span>
          <span class="chip">${T(lang, "Past", "السابقة")}</span></div>
      </div>
      <div class="scroll"><div class="pad">
        <div class="card" style="padding:0">${rows.map((r, i) => `
          <div class="lrow" ${i ? 'style="border-top:1px solid var(--border)"' : ""}>
            <div class="avatar">${r[0]}</div>
            <div class="grow"><div class="name">${T(lang, r[1], r[2])}</div>
              <div class="sub">${T(lang, r[3], r[4])}</div></div>
            <span class="status-badge" style="background:var(--surface-2);color:var(--dim)">${T(lang, r[5], r[6])}</span>
          </div>`).join("")}</div>
      </div></div>
      ${bottomNav("sessions", filters, lang)}`;
  },
};

const relax = {
  id: "relax",
  label: { en: "Relax", ar: "استرخاء" },
  render({ filters, lang }) {
    const cats = [["🌧️", "Rain", "المطر"], ["🌊", "Waves", "الأمواج"], ["🌲", "Forest", "الغابة"], ["🌙", "Night", "الليل"]];
    const tracks = [["🎵", "Deep Calm", "هدوء عميق", "12 min"], ["🎶", "Morning Focus", "تركيز الصباح", "08 min"], ["🪕", "Oud Serenity", "سكينة العود", "15 min"]];
    return `${statusbar(lang)}
      <div class="pad"><div class="t-h1">${T(lang, "Relax", "استرخاء")}</div>
        <div class="muted">${T(lang, "Sounds, meditation & music", "أصوات وتأملات وموسيقى")}</div></div>
      <div class="scroll"><div class="pad">
        <div class="section-h"><h3>${T(lang, "Nature Mixer", "مزج الطبيعة")}</h3></div>
        <div class="duo">${cats.map(c => `<div class="card" style="text-align:center;padding:18px 0">
          <div style="font-size:26px">${c[0]}</div>
          <div style="font-size:12px;font-weight:600;margin-top:8px">${T(lang, c[1], c[2])}</div></div>`).join("")}</div>
        <div class="section-h"><h3>${T(lang, "Meditations", "تأملات")}</h3></div>
        <div class="card" style="padding:0">${tracks.map((tk, i) => `
          <div class="lrow" ${i ? 'style="border-top:1px solid var(--border)"' : ""}>
            <div class="icon-badge">${tk[0]}</div>
            <div class="grow"><div class="name">${T(lang, tk[1], tk[2])}</div>
              <div class="sub">${tk[3]}</div></div><span class="chev">▶</span></div>`).join("")}</div>
      </div></div>
      ${bottomNav("relax", filters, lang)}`;
  },
};

const profile = {
  id: "profile",
  label: { en: "Profile", ar: "حسابي" },
  render(ctx) {
    const { theme, filters, lang } = ctx;
    const items = [
      { key: "profile.personal",   ic: "👤", en: "Personal information", ar: "المعلومات الشخصية" },
      { key: "profile.statistics", ic: "📊", en: "My statistics",        ar: "إحصائياتي" },
      { key: "profile.favorites",  ic: "⭐", en: "Favorites",            ar: "المفضلة" },
      { key: "profile.reminders",  ic: "🔔", en: "Reminders",            ar: "التذكيرات" },
      filters.companyMessaging ? { key: "profile.contact", ic: "🏢", en: "Contact my company", ar: "تواصل مع شركتي" } : null,
      { key: "profile.privacy",    ic: "🔒", en: "Privacy & data",       ar: "الخصوصية والبيانات" },
      { key: "profile.settings",   ic: "⚙️", en: "Settings",             ar: "الإعدادات" },
    ].filter(Boolean);
    return `${statusbar(lang)}
      <div class="pad" style="text-align:center;padding-top:14px">
        <div class="avatar" style="width:72px;height:72px;font-size:30px;margin:0 auto;background:color-mix(in srgb,var(--accent) 20%,var(--surface-2))">🙂</div>
        <div class="t-h2" style="margin-top:12px">${T(lang, "Layla Ahmed", "ليلى أحمد")}</div>
        <div class="muted">${T(lang, theme.appName.en + " member", "عضو " + theme.appName.ar)}</div>
      </div>
      <div class="scroll"><div class="pad">
        <div class="card" style="padding:0">${items.map((it, i) => `
          <div class="lrow" ${i ? 'style="border-top:1px solid var(--border)"' : ""}>
            <div class="icon-badge" style="font-size:16px">${IMG(ctx, it.key, it.ic)}</div>
            <div class="grow"><div class="name">${T(lang, it.en, it.ar)}</div></div>
            <span class="chev">›</span></div>`).join("")}</div>
      </div></div>
      ${bottomNav("profile", filters, lang)}`;
  },
};

export const SCREENS = [splash, onboarding, home, habits, addHabit, sessions, relax, profile];

// Screens visible for a given filter set (e.g. hide Habits when gated off).
export function visibleScreens(filters) {
  return SCREENS.filter(s => !s.gatedBy || filters[s.gatedBy]);
}
