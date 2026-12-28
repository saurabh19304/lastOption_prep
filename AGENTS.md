# LASTOPTION — AGENT DESIGN SYSTEM & ARCHITECTURE RULES

Read this file before creating or editing any page or component. Follow these mappings strictly so every page matches the LastOption brand without bloat or inconsistencies.

---

## 1. BRAND & PALETTE TOKENS
LastOption is a fast, dark-mode RGPV B.Tech exam-prep platform ("2 AM calm study desk" vibe).
- **Background:** `#0B0A09` / `#111110` (dark charcoal — never pure `#000000` unless intentional)
- **Primary Text:** `#F5F2EB` (warm off-white — never harsh `#FFFFFF`)
- **Secondary / Muted Text:** `#A6A09A` (body/subtitles), `#8C857E` (kickers/metadata)
- **Brand Accent:** `#FF5A36` (coral) and `#F97316` (warm orange)

---

## 2. GLOBAL 5-FONT SYSTEM (`lib/fonts.ts` + `globals.css`)
All 5 fonts are already loaded globally via `next/font/google`. NEVER import Google Fonts inside individual pages or components.

| Tailwind Class | Font Family | Exact Use Case | Strict Rules |
|---|---|---|---|
| `font-display` | Bricolage Grotesque | Hero H1, Section H2, Page & Card Titles | Always use tight tracking (`tracking-[-0.04em]` for H1, `tracking-[-0.03em]` for H2). |
| `font-editorial italic` | Instrument Serif | **1–2 focal words ONLY** inside big headlines | Always `font-normal text-[#FF5A36] text-[1.12em] tracking-normal`. NEVER use on full sentences, buttons, or UI labels. |
| `font-sans` *(default)* | Geist Sans | Navbar, buttons, inputs, Hinglish subtitles, lists, Admin | Already set on `<body>`. Default for all UI. |
| `font-reading` | Newsreader | Long-form Important Question answers & unit notes | **Zone 2 reading only.** Use `leading-relaxed`. NEVER animate. |
| `font-mono` | JetBrains Mono | Subject codes (`CS-701`), scores (`9/10`), timers, stats | Always pair numbers/timers with `.num-tabular`. |

### Global CSS Utility Classes (`globals.css`)
- `.text-kicker` → Small uppercase eyebrows (`THE NIGHT BEFORE`, `POPULAR RIGHT NOW`, `UNIT 01`, `HIGH PRIORITY`).
- `.num-tabular` → Prevents horizontal jitter on scores, question counts, and countdown timers.

---

## 3. KINETIC TEXT COMPONENTS (`components/ui/kinetic-text.tsx`)
Import from `@/components/ui/kinetic-text`. Do NOT rebuild custom text animations from scratch.

| Component | Purpose | Where to Use | Where NOT to Use |
|---|---|---|---|
| `<RevealHeadline>` | Masked baseline slide-up (`delay` prop for line stagger) | Landing Hero H1, major marketing section H2s | Study Workspace answers, Admin Panel, small cards |
| `<ScrambleCode>` | 280ms monospace decode on scroll-into-view | Subject codes (`CS-701`), beat counters (`BEAT 02 / 04`), unit kickers | Body paragraphs, buttons, navigation links |
| `<RollingNumber>` | Vertical odometer digit roll (`tabular-nums`) | Panic Mode countdown timer, live question/paper counters, scores | Static dates or plain text |
| `<RollLink>` | Pure CSS vertical slot-roll hover | Navbar links, Footer links, Breadcrumbs (**parent MUST have `group` class**) | Primary CTA buttons (`Panic Mode`, `Search`) |

---

## 4. TACTILE UI PRIMITIVES & PROTECTED COMPONENTS
- **Search Bar (`Border Beam`):** Pure CSS coral-orange (`#FF5A36` → `#F97316`) `1px–1.5px` animated border. Keep `/` keyboard shortcut and focus state working.
- **Subject Pills (`Spotlight`):** Cursor-tracking radial glow updated strictly via `element.style.setProperty('--mouse-x', ...)` and `'--mouse-y'` inside `onMouseMove` (**ZERO `useState`**).
- **`Panic Mode` CTA:** Subtle diagonal sheen sweep on hover.
- **`Halftone Wordmark Footer`:** Protected component. Do NOT replace, delete, or alter its canvas logic unless explicitly asked.

---

## 5. ZONE-BY-ZONE BEHAVIOR RULES
Every route in LastOption belongs to one of 4 zones. Apply the matching rules:

1. **Zone 1 — Landing Page (`/`):**
   - Full brand showcase: `font-display` + `font-editorial italic` highlights + all 4 `<KineticText>` components + `Border Beam` + `Spotlight` pills + `Halftone Wordmark Footer`.
2. **Zone 2 — Study Workspace (`/subject/[code]`, PYQs, Notes):**
   - **ZERO text animations** on questions or answers (instant render for 2 AM exam prep).
   - Header: `<ScrambleCode>` for subject code + `font-display` for subject title.
   - Answers & explanations: `font-reading` (`Newsreader`).
   - Year/repeat badges (`Repeated 4x`, `2024`): `font-mono num-tabular`.
3. **Zone 3 — Panic Mode (`/panic`):**
   - High-contrast, distraction-free. Use `<RollingNumber>` + `font-mono num-tabular` for countdowns, `text-kicker` for priority tags, and `font-display` for topic headers.
4. **Zone 4 — Admin Panel:**
   - Strictly `font-sans` + `font-mono num-tabular` (for IDs, timestamps, file sizes). No `font-editorial`, no kinetic animations, no decorative glows.

---

## 6. STRICT ENGINEERING & PERFORMANCE GUARDRAILS
- **Allowed Animation Stack:** `motion/react` (from `motion` package) + pure CSS only.
- **Forbidden Libraries:** NEVER install or import `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, or `framer-motion`.
- **Zero Re-Render Rule:** NEVER store mouse coordinates or scroll positions in `useState`. Use DOM refs + CSS custom properties or `motion` values.
- **Accessibility:** Every animation must respect `prefers-reduced-motion`.
- **Verification:** Before finishing any task, run `npx tsc --noEmit` and confirm zero TypeScript errors.

---

## 7. LIGHT MODE ("7 AM WARM PAPER") — ADDITIVE ONLY
Dark mode is **frozen**. When `html` does NOT have `.light`, every dark value stays unchanged. All light-mode styling lives strictly behind `html.light` in `styles/light-theme.css` (imported after `styles/globals.css` in `app/layout.tsx`).

| Token | Value | Purpose |
|---|---|---|
| `--lo-canvas` | `#FAF8F5` | Page canvas (warm alabaster paper) |
| `--lo-surface` | `#F2EDE6` | Pills, Story Beat panels, secondary chips |
| `--lo-surface-hover` | `#EAE3DA` | Pill hover / active tint |
| `--lo-elevated` | `#FFFFFF` | Search bar & elevated inner cards |
| `--lo-border` | `rgba(24, 22, 21, 0.09)` | Hairline dividers, nav rule, pill edges |
| `--lo-border-strong` | `rgba(24, 22, 21, 0.16)` | Focused inputs, elevated card edges |
| `--lo-ink` | `#181615` | Primary headings & reading ink |
| `--lo-body` | `#57524D` | Subtitles, descriptions, nav links |
| `--lo-muted` | `#6B645D` | Kickers & helper text |
| `--lo-coral` | `#E84A27` | Display italic accent, beam head, active halftone dots |
| `--lo-coral-btn` | `#D13D1C` | `Panic Mode` / `Search` button fill (`#FFFFFF` label) |
| `--lo-coral-code` | `#B83214` | Small `CS-70x` mono codes & eyebrows |
| `--lo-orange` | `#EA580C` | Beam tail gradient |
| `--lo-lamp-glow` | `rgba(232, 74, 39, 0.11)` | Subtle warm overhead glow |
| `--lo-spot-fill` | `rgba(232, 74, 39, 0.09)` | Spotlight pill inner fill |
| `--lo-spot-border` | `rgba(232, 74, 39, 0.38)` | Spotlight pill border edge |
| `--lo-shadow-paper` | `0 10px 30px -10px rgba(24, 22, 21, 0.10)` | Paper shadow for elevated cards |
| `--lo-halftone-rest` | `#D6CFC7` | Halftone footer dots at rest |
| `--lo-halftone-active` | `#E84A27` | Halftone footer dots when warmed |

- Toggle component: `components/theme-toggle.tsx` (persists `"light"` / `"dark"` in `localStorage` under `"lastoption-theme"`, defaults to dark).
- Future pages: keep dark styles untouched and add additive `html.light` rules in `styles/light-theme.css`.

---

## 8. REVEAL PRIMITIVES (`components/ui/reveal.tsx`)
Reusable staggered reveal helpers built on `motion/react` with `useReducedMotion()` support:
- `<RevealGroup>` + `<RevealItem>`: Zone 1 card grids, subject pills, and list sequences (`trigger="mount"` above the fold, `trigger="view"` with `viewport={{ once: true, amount: "some" }}` below the fold).
- `<BlurFade>`: Standalone Zone 1 text blocks or single cards.
- **Strict rule:** Do NOT use `<RevealGroup>`, `<RevealItem>`, or `<BlurFade>` on Zone 2 study answers/notes or Zone 4 Admin views. Do NOT wrap an element that already uses `<RevealHeadline>` inside `<RevealItem>`.

---

## 9. SCROLL-LINKED TEXT REVEAL (`components/ui/scroll-text-reveal.tsx`)
Dual-theme, opacity-only word-by-word reveal driven by `motion/react` `useScroll` → `useTransform` (zero `useState`, zero scroll listeners, zero `filter: blur`, static fallback on `prefers-reduced-motion`).
- Automatically inherits both dark and light modes via `text-foreground` (ink) and `text-primary` (coral italic accent).
- **Allowed scope:** Max **1 standalone editorial/manifesto statement band per marketing page** (12–22 words, 1–2 `accent: true` words, ~50vh scroll runway below).
- **Strictly forbidden:** Hero H1, short H2s (1–5 words), regular sub-paragraphs, cards/pills/FAQs, Navbar/Footer, Study/Subject reading views, Panic Mode, and Admin views.
