<!--
SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Portfolio redesign — hadi.cherkaoui.ch

**Date:** 2026-06-13
**Status:** design spec — decisions locked 2026-06-13, ready for implementation planning
**Direction:** "Control Plane" (corporate-modern / Stripe·Linear·Vercel register), chosen by eye from a 3-way comp round (A/B/C). Reference artifact: `design-comps/portfolio/comp-1.html`.

---

## 1. Goal & brief

Rebuild the personal site as a single, content-complete, **dark, modern, motion-led** page that reads as engineered, not generated.

- **Positioning (the one thing to remember):** Hadi ships real platform infrastructure (Anvil, k0s on bare metal) — and there's a 120/120 championship stamp behind it. Builder/operator first, proven competitor second.
- **Audience:** OSS/CNCF peers, employers/recruiters, and general professional reputation. Technical-credible, specific, confident.
- **Scope:** full rethink — structure, emphasis, and content all rebuilt; every link and section from the current site restored.
- **Non-goals:** studio-tier WebGL/immersive (explicitly out — unreliable, and the client has ruled it a ceiling); retro/old-web registers; the five banned tells (spotlight, aurora, purple-on-dark, pills, Inter-on-slate); any backend.

---

## 2. Stack decision

**Decision: Astro (static) + Tailwind v4 + vanilla TypeScript motion modules.** (premium-ui Path C-content.) Confirmed with the client 2026-06-13.

**Why Astro over the current Next.js static export:**
- No backend; output is a static site. The only interactivity is (a) the decode/glyph-field motion, which is hand-written vanilla JS over the DOM and a canvas — *not* React components — and (b) a contact form that POSTs to a Discord webhook (a few lines of `fetch`). Neither needs React.
- Next ships the React runtime (~85 KB gzipped) that this site does not use → pure weight. premium-ui routes portfolios to Astro and flags Next-static-for-a-portfolio as a mismatch.
- Astro ships **zero framework JS by default**; we ship only the decode/field script we write. Section structure becomes clean `.astro` components. Content-collections are ready for future talks/writing without adding runtime cost.
- Fits the operator's stance: minimal payload, static container, deploys onto the existing k0s/GitLab-CI pipeline like everything else.

**Alternatives considered:**
- *Stay on Next.js static* — works, lowest migration effort, but ships React for nothing. Since the redesign is a full rebuild regardless, the extra cost to land on Astro is small and the long-term home is better.
- *Rust / Leptos (the usual preference)* — not the fit: no backend to justify it, frontend WASM is heavier than this hand-rolled JS, and DOM/canvas text manipulation is JS's home turf. Consistent with the standing rule: Rust-first only when a backend exists.
- *Plain HTML/CSS/JS* — the comp already is this; rejected only because section componentization + content-collections (future writing) pay off.

**Build/deploy:** `astro build` → static `dist/`; tiny static container (nginx/caddy or `static-web-server`) per the `containers` skill; existing GitLab CI adapted. Contact webhook URL via build-time env (`PUBLIC_*`) — same as today.

> **Decided (2026-06-13): Astro.** Everything below is framework-agnostic except this section and the file layout.

---

## 3. Design language

**Territory:** corporate-modern, executed with depth (not the Linear-clone shell). The page reads as a **live control-plane readout of "Hadi as a running system."**

**The one deliberate tension (nameable):** the whole page is a console read-out — a monospace status rail, section headers as numbered resources, and text that resolves out of glyph-static — IT-credible *without* a retro-terminal costume (it's dark and modern, not green phosphor).

**Color — one hue + tinted neutrals (OKLCH), killing the old amber+purple dual:**
- `--bg: oklch(0.165 0.015 248)` (tinted near-black, cool) — never `#000`.
- ink `oklch(0.95 0.008 248)`, muted `0.76`, faint `0.64` (all tinted toward the hue).
- **single signal hue** — cool cyan `--signal: oklch(0.78 0.13 232)`, reserved for state, links, focus ring, and one key inline highlight. Nothing else is chromatic.
- Hairlines are tinted (`color-mix`), never `border-gray-200`.

**Type (no Inter):** `Schibsted Grotesk` (display + UI) + `IBM Plex Mono` (data, labels, the readout). Display set at weight 500–600, not 700+. Self-hosted/subset in the real build (not Google CDN, which the comp used).

**Layout:** full-bleed, asymmetric, hard-left with a counterweight (the status rail). No centered max-width corridor with dead margins. Section dividers are a single hairline + a mono kicker (`01 / builds`), never colored-stripe confetti.

**Voice:** declarative, sentence case, quantified, opinionated. Real falsifiable numbers only (120/120, ~30 MB, `replicas: 0`, 10-gig). One stance per section. Colophon names the fonts + stack. Load-bearing oddity kept (e.g. "the cluster it brags about is three metres from where this was written").

**Slop gate:** all five banned tells absent; one hue; tinted neutrals; display ≤600; one signature motion; colophon present; a11y floor (below). Reviewed against `design/references/tells.md`.

---

## 4. Signature mechanic — the decode system

Decode IS the site's one signature motion (built completely, not scattered). Implemented as a small dependency-free TS module operating on a text-node model so inline spans (`.sig`, `<b>`, `<code>`, `<em>`) survive.

Three behaviors, by content type:

1. **Data** (titles, kickers, section numbers, rail values, `anvil.spec` values, meta tags) — **reversible, tied to scroll position.** Resolves as the element rises into the read band, re-scrambles as it leaves. Mono or short text → no reflow.
2. **Prose** (thesis, intro, all paragraphs, colophon) — **decode-on-(re)entry.** Plays a fire-once decode each time the element *enters* the viewport, in **both scroll directions** (this resolves the "scrolling up doesn't decode the prose" note). It never continuously re-garbles while sitting in the reading zone — readability is preserved. Heights are locked during the animation so nothing below jumps.
   - *Decided (2026-06-13):* this re-entry behavior. Fully-reversible prose rejected (fights reading); fire-once rejected (no scroll-up decode).
3. **Hero name** — decodes on load and replays when scrolled back into view.

**End-of-page correction (already validated in the comp):** progress math accounts for max scroll, so elements too near the document bottom still resolve when fully scrolled down — no stranded glyphs at either end.

**Abstract glyph field:** a fixed-position canvas of faint monospace glyphs behind all content that **churns with scroll velocity** and settles to a quiet static texture when idle. Base opacity ~0.09, brightening while scrolling. This is the "weird abstract" layer — calm at rest, brightening/churning on scroll (decided 2026-06-13).

**Performance:** transform/opacity + canvas only; the field redraws only while scrolling, then stops; decode runs rAF over a bounded set of elements. Budget: keep the motion script well under ~15 KB; LCP < 2.5 s, INP < 200 ms, CLS < 0.1 (height-locking the prose protects CLS).

---

## 5. Reduced motion & accessibility (floor, not a section)

- `prefers-reduced-motion`: a **second designed mode** — all decode collapses to clean final text instantly; the glyph field renders one static faint frame (no churn); the live-dot stops pulsing. Shipped in the same commit.
- **JS off / pre-hydration:** real text is in the DOM; decode is pure enhancement. Page is fully readable with no JS.
- WCAG **AA**: every text/background pair ≥ 4.5:1 (3:1 large/UI), verified on the tinted dark surfaces; the cyan signal used for large/links/UI, body stays near-white.
- Visible `:focus-visible` ring (cyan, offset); keyboard path intact; the contact form labels/errors are specific and non-blaming (voice.md microcopy rules).

---

## 6. Content & structure (full inventory restored)

Sticky **header**: `hadi.cherkaoui.ch` wordmark · nav (builds / infrastructure / contact) · live "open to platform work" dot.

1. **Hero** — name (decode) · thesis ("The cluster is the runtime, not an afterthought.") · lede · CTAs (Anvil write-up, GitLab) · **status rail** readout (status, location, cluster, flagship, talk, Skill 53 = 120/120, languages).
2. **01 · Builds**
   - **Anvil** (flagship, deep): the StatefulSet+PVC+Service framing, `replicas: 0`, one Axum binary via kube-rs, rust-embed ~30 MB distroless, AGPL v1.0 + the **`anvil.spec` manifest panel** + repo link + **CNCF Switzerland talk** link (VSHN recap).
   - **Lockbox**: first Rust project; E2EE secrets manager; Ed25519 / AES-256-GCM / delta-sync; Go controller injecting native Secrets; both repo links (lockbox + controller).
3. **02 · Infrastructure** (homelab, three panels): **Network** (OpnSense 10-gig, managed switch, VLANs, WiFi 7/UniFi); **Cluster & GitOps** (Ryzen 5 7600X, 64 GB, k0s, FluxCD from self-hosted GitLab, GitOps); **Identity & Privacy** (Authentik SSO, Proton, zero-trust). Links: homelab docs, GitLab.
4. **03 · Tools** (three panels): **OS** (Artix, dinit, doas, Catppuccin); **Languages & AI** (Rust, Go, TypeScript, Leptos, LLM APIs); **Dev environment** (Alacritty, Zsh+P10k, Tmux, JetBrains Mono). Links: setup docs, GitHub.
5. **04 · Competition** — ICT Championships Switzerland, Skill 53 Cloud Computing, regional 1st, 120/120.
6. **05 · Security** — TryHackMe ethical-hacking path (pentest, network exploitation, tooling) + profile link.
7. **Contact** — form (name/email/message → Discord webhook, 5-min localStorage rate-limit, honest success/error states) · **find me here** (GitHub, LinkedIn, GitLab, docs, homelab docs, TryHackMe, email) · Zürich location.
8. **Footer / colophon** — fonts + stack + dated note · quick links · copyright.

**Link inventory (all restored):** github.com/HadiCherkaoui · linkedin.com/in/hadicherkaoui · gitlab.cherkaoui.ch/HadiCherkaoui (+ /anvil, /lockbox, /lockbox-k8s-controller, /homelab-k8s-fluxcd) · docs.cherkaoui.ch (+ /homelab, /setup) · tryhackme.com/p/HadiCherkaoui · CNCF talk (vshn.ch recap) · mailto contact@hadi.cherkaoui.ch.

> **Decided: keep all six** numbered sections; Security gets a compact treatment.

---

## 7. Component / module breakdown (Astro)

- `Layout.astro` — head, fonts (self-hosted), the fixed glyph-field canvas, global styles (OKLCH tokens), `<slot/>`.
- `Header.astro`, `Hero.astro`, `StatusRail.astro`, `SectionHead.astro` (number + title), `BuildFeature.astro` (prose + manifest), `Panel.astro` (the infra/tools 3-up cards), `ProofRow.astro`, `ContactForm.astro`, `Footer.astro`.
- `scripts/decode.ts` — the text-node decode engine (data-reversible / prose-on-entry / hero), the `prog()` end-of-page math, reduced-motion handling. One global script.
- `scripts/field.ts` — the scroll-reactive glyph field.
- `scripts/contact.ts` — webhook POST + rate-limit + status messages (no framework).
- Tokens live once in global CSS (Tailwind v4 `@theme`), consumed everywhere.

Each unit has one job, a clear interface (props), and is testable/readable in isolation.

---

## 8. Decisions (locked 2026-06-13)

1. **Framework:** Astro static (migrate off Next.js).
2. **Prose decode:** decode-on-(re)entry, both scroll directions; never re-garbles mid-read.
3. **Sections:** keep all six numbered sections; Security compact.
4. **Field:** calm at rest, brightens/churns on scroll.
5. **Fonts:** self-host Schibsted Grotesk + IBM Plex Mono (both OFL), subset.

---

## 9. Done = 

Content-complete page in the chosen stack; decode system (all three behaviors + end-of-page + field) working and validated top-to-bottom; reduced-motion + keyboard + AA verified (computed, not asserted); JS-off readable; Lighthouse/CWV in budget; every link live; colophon + identity pass (favicon, OG image, title, 404) done.
