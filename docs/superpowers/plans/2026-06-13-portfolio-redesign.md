<!--
SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild hadi.cherkaoui.ch as a content-complete, dark, motion-led "Control Plane" portfolio on Astro static, with a whole-page text-decode signature mechanic.

**Architecture:** Astro static site (no backend). Section structure as `.astro` components consuming OKLCH design tokens from one global stylesheet. All motion is dependency-free TypeScript run as Astro `<script>` modules over the DOM + one canvas. Contact form posts to a Discord webhook from the browser. Output is a static `dist/` served from a tiny container on the existing k0s/GitLab-CI pipeline.

**Tech Stack:** Astro 6+, Tailwind v4 (CSS-first `@theme`), TypeScript, Vitest (unit tests for decode logic), Playwright/agent-browser (behavioral verification). Fonts self-hosted: Schibsted Grotesk + IBM Plex Mono (both OFL).

**Reference artifacts (real, committed code — the source of truth for markup/CSS/motion):**
- `design-comps/portfolio/comp-1.html` — the approved Control Plane comp (tokens, layout, decode engine, field).
- `components/*.tsx` (current Next.js) — the source of the **full content** to restore (Anvil, Lockbox, Infra, Tools, Competition, Offense, Contact, Footer).
- `docs/superpowers/specs/2026-06-13-portfolio-redesign-design.md` — the spec.

**Sub-skills to invoke at execution time:** `tailwindcss-v4` (any Tailwind), `nextjs-typescript` (TS strictness/Zod patterns in any TS), `containers` (Dockerfile), `ci-cd` (pipeline), `using-git-worktrees` (isolation), `agent-browser` (verification).

---

## File structure

```
astro.config.mjs                 # Astro + Tailwind v4 integration, site config
tsconfig.json                    # strict TS
package.json / pnpm-lock.yaml    # managed via pnpm CLI only
src/
  styles/global.css              # @import tailwind; @theme OKLCH tokens; base + component classes
  fonts/                         # self-hosted woff2 (subset) + @font-face
  layout/Layout.astro            # <head>, fonts, #field canvas, global script imports, <slot/>
  components/
    Header.astro                 # sticky bar: wordmark, nav, live dot
    Hero.astro                   # name (decode), thesis, lede, CTAs
    StatusRail.astro             # # system readout (data-decode values)
    SectionHead.astro            # number + title (props: n, title, id)
    BuildFeature.astro           # prose + manifest panel (props: name, tag, body, links, spec[])
    Panel.astro                  # one infra/tools card (props: label, body, tags[], accent?)
    ProofRow.astro               # compact row (props: idx, title, body, meta)
    ContactForm.astro            # form markup + status regions
    Footer.astro                 # colophon + quick links
  scripts/
    decode.ts                    # text-node decode engine: data (reversible) / prose (on-entry) / hero
    field.ts                     # scroll-reactive glyph field canvas
    contact.ts                   # webhook POST + rate-limit + status messages
    main.ts                      # wires decode/field/contact on DOMContentLoaded
  pages/
    index.astro                  # assembles all sections with real content
    404.astro                    # authored, in-voice
  data/site.ts                   # typed content/link inventory (single source of content)
test/
  decode.test.ts                 # vitest unit tests for pure decode functions
public/
  favicon.svg, apple-touch-icon.png, og.png, robots.txt
Dockerfile                       # replaces Next Dockerfile: build → static server
```

**Decode module public API (locked names — used across tasks):**
- `scrambleText(text: string, pool?: string): string`
- `partialText(text: string, p: number, pool?: string): string`
- `computeProgress(rectTop: number, scrollY: number, vh: number, scrollHeight: number): number`
- `initDataDecode(els: HTMLElement[]): void`
- `initProseDecode(els: HTMLElement[]): void`
- `initHero(el: HTMLElement): void`
- `prefersReducedMotion(): boolean`

---

## Phase 0 — Project setup

### Task 1: Branch and capture the baseline

**Files:** none (git only)

- [ ] **Step 1: Create the feature branch** (do not work on `main`).

Run:
```bash
git checkout -b redesign/control-plane
git add -A && git commit -m "chore: snapshot before Astro redesign (comps, spec, plan)"
```
Expected: clean tree on `redesign/control-plane`.

### Task 2: Remove Next.js, scaffold Astro deps (pnpm CLI only — never hand-edit package.json)

**Files:** Modify `package.json` (via CLI), `next.config.ts` (delete), `app/` (delete after port)

- [ ] **Step 1: Remove Next deps**

Run:
```bash
pnpm remove next eslint-config-next @next/font 2>/dev/null || true
```

- [ ] **Step 2: Add Astro + Tailwind v4 + tooling**

Run:
```bash
pnpm add astro
pnpm add -D @astrojs/check typescript vitest
pnpm add -D tailwindcss @tailwindcss/vite
```
Expected: `astro`, `tailwindcss`, `@tailwindcss/vite`, `vitest` in `package.json`.

- [ ] **Step 3: Set scripts** (via a tiny script edit is OK for `scripts` block only, or `pnpm pkg set`):

Run:
```bash
pnpm pkg set scripts.dev="astro dev" scripts.build="astro build" scripts.preview="astro preview" scripts.test="vitest run" scripts.check="astro check"
```

- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "chore: swap Next.js toolchain for Astro + Tailwind v4 + vitest"
```

### Task 3: Astro + Tailwind config

**Files:** Create `astro.config.mjs`, `tsconfig.json` (modify), `src/styles/global.css`

- [ ] **Step 1: Write `astro.config.mjs`**
```js
import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  site: "https://hadi.cherkaoui.ch",
  output: "static",
  vite: { plugins: [tailwind()] },
});
```

- [ ] **Step 2: `tsconfig.json`** — extend Astro strict:
```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": { "verbatimModuleSyntax": true }
}
```

- [ ] **Step 3: `src/styles/global.css`** — Tailwind import + the OKLCH tokens ported from `comp-1.html` `:root` (use the `tailwindcss-v4` skill for `@theme` syntax). Tokens to carry verbatim: `--bg`, `--surface`, `--hairline`, `--ink`, `--muted`, `--faint`, `--signal`, `--signal-ink`, plus `--display`/`--mono` font vars and `--ease`. Include the base `html/body/::selection/:focus-visible` rules and the component classes (`.wrap`, `.kicker`, `.rail*`, `.sec*`, `.build*`, `.manifest*`, `.prow*`, `.colo*`, `.btn*`) exactly as in `comp-1.html`'s `<style>`.

- [ ] **Step 4: Verify dev server boots**

Run: `pnpm dev` then `curl -s localhost:4321 | head` (after creating a stub `src/pages/index.astro` with `<h1>ok</h1>`).
Expected: HTML returned, no build error.

- [ ] **Step 5: Commit** `git add -A && git commit -m "chore: astro + tailwind v4 config and design tokens"`

### Task 4: Self-host fonts

**Files:** Create `src/fonts/*.woff2`, add `@font-face` to `src/styles/global.css`

- [ ] **Step 1:** Download Schibsted Grotesk (400/500/600/700) and IBM Plex Mono (400/500) woff2 from their OFL sources; subset to Latin + the glyphs used (incl. `·×→↗#%{}=:+`). Place in `src/fonts/`.
- [ ] **Step 2:** Add `@font-face` blocks with `font-display: swap` and `size-adjust`/metric overrides to avoid CLS (see `web-craft.md` §13). Point `--display`/`--mono` at them.
- [ ] **Step 3: Verify** no layout shift on load: `pnpm build && pnpm preview`, open in agent-browser, confirm fonts load (computed `font-family` on `h1` is Schibsted Grotesk) and no console errors.
- [ ] **Step 4: Commit** `git commit -am "feat: self-host Schibsted Grotesk + IBM Plex Mono (subset)"`

---

## Phase 1 — Decode engine (TDD)

### Task 5: Pure decode functions with unit tests

**Files:** Create `src/scripts/decode.ts`, Test `test/decode.test.ts`

- [ ] **Step 1: Write failing tests** `test/decode.test.ts`
```ts
import { describe, it, expect } from "vitest";
import { scrambleText, partialText, computeProgress } from "../src/scripts/decode";

describe("scrambleText", () => {
  it("preserves length and space positions", () => {
    const s = scrambleText("ab cd");
    expect(s.length).toBe(5);
    expect(s[2]).toBe(" ");
  });
  it("only emits pool chars or spaces", () => {
    const pool = "XY";
    const s = scrambleText("ab cd", pool);
    expect(/^[XY] [XY][XY]$/.test(s) || /^[XY][XY] [XY][XY]$/.test(s)).toBe(true);
  });
});

describe("partialText", () => {
  it("p=1 returns the original", () => {
    expect(partialText("Hello world", 1)).toBe("Hello world");
  });
  it("p=0 scrambles every non-space char", () => {
    const out = partialText("Hello", 0, "X");
    expect(out).toBe("XXXXX");
  });
  it("locks left-to-right as p grows", () => {
    const out = partialText("ABCDEFGHIJ", 0.5, "x"); // ~5 locked from left
    expect(out.slice(0, 4)).toBe("ABCD");
    expect(out.slice(5)).toMatch(/^x+$/);
  });
});

describe("computeProgress", () => {
  const vh = 1000;
  it("is 1 when the element is at/above the read line", () => {
    expect(computeProgress(400, 0, vh, 5000)).toBe(1); // top 400 < b(500)
  });
  it("is 0 when far below the viewport", () => {
    expect(computeProgress(2000, 0, vh, 5000)).toBe(0);
  });
  it("resolves a bottom-stranded element at max scroll", () => {
    // element whose doc-top means it can never reach b: at max scroll it must read 1
    const scrollHeight = 1500;       // maxScroll = 500
    const elDocTop = 1400;           // at maxScroll, rectTop = 900 (> b=500)
    const rectTop = elDocTop - 500;  // == 900 at max scroll
    expect(computeProgress(rectTop, 500, vh, scrollHeight)).toBe(1);
  });
});
```

- [ ] **Step 2: Run, verify fail** — `pnpm test` → FAIL (module/exports missing).

- [ ] **Step 3: Implement `src/scripts/decode.ts` pure functions**
```ts
export const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/<>#%{}=:+";
const rnd = (pool: string) => pool[(Math.random() * pool.length) | 0];

export function scrambleText(text: string, pool: string = POOL): string {
  let o = "";
  for (const ch of text) o += ch === " " || ch === "\n" ? ch : rnd(pool);
  return o;
}

export function partialText(text: string, p: number, pool: string = POOL): string {
  let o = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    o += ch === " " || ch === "\n" ? ch : p * text.length > i + 0.5 ? ch : rnd(pool);
  }
  return o;
}

// 0..1; corrects for max scroll so elements near the document bottom resolve when fully scrolled.
export function computeProgress(rectTop: number, scrollY: number, vh: number, scrollHeight: number): number {
  const a = vh * 0.94, b = vh * 0.5;
  const maxScroll = Math.max(0, scrollHeight - vh);
  const topMin = rectTop + scrollY - maxScroll;
  const bEff = Math.max(b, topMin);
  const aEff = Math.max(a, bEff + 1);
  return Math.max(0, Math.min(1, (aEff - rectTop) / (aEff - bEff)));
}

export const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
```

- [ ] **Step 4: Run, verify pass** — `pnpm test` → PASS (8 assertions).

- [ ] **Step 5: Commit** `git commit -am "feat(decode): pure scramble/progress functions + tests"`

### Task 6: Text-node decode controllers (data + prose + hero)

**Files:** Modify `src/scripts/decode.ts`

- [ ] **Step 1: Add the text-node model + controllers** (port from `comp-1.html` `<script>`, with the **prose decode-on-(re)entry** change from the spec §4):
```ts
type Target = { el: HTMLElement; nodes: Text[]; texts: string[]; N: number; last: number; inView?: boolean };

function textNodes(el: Node): Text[] {
  const out: Text[] = [];
  el.childNodes.forEach((c) => {
    if (c.nodeType === 3) out.push(c as Text);
    else if (c.nodeType === 1) out.push(...textNodes(c));
  });
  return out;
}
function model(el: HTMLElement): Target {
  const nodes = textNodes(el), texts = nodes.map((n) => n.nodeValue ?? "");
  return { el, nodes, texts, N: texts.join("").length, last: -2 };
}
function apply(t: Target, fn: (ch: string, gi: number) => string) {
  let gi = 0;
  t.nodes.forEach((nd, k) => {
    const s = t.texts[k]; let o = "";
    for (const ch of s) { o += ch === " " || ch === "\n" ? ch : fn(ch, gi); gi++; }
    nd.nodeValue = o;
  });
}
const scramble = (t: Target) => apply(t, () => rnd(POOL));
const partial = (t: Target, p: number) => apply(t, (ch, gi) => (p * t.N > gi + 0.5 ? ch : rnd(POOL)));
const resolve = (t: Target) => t.nodes.forEach((nd, k) => (nd.nodeValue = t.texts[k]));

export function initDataDecode(els: HTMLElement[]) {
  const ts = els.map(model);
  if (prefersReducedMotion()) { ts.forEach(resolve); return; }
  const lock = () => ts.forEach((t) => { t.el.style.minWidth = ""; t.el.style.minWidth = t.el.getBoundingClientRect().width + "px"; });
  (document.fonts?.ready ?? Promise.resolve()).then(lock);
  addEventListener("resize", lock, { passive: true });
  const loop = () => {
    const sh = document.documentElement.scrollHeight, vh = innerHeight;
    for (const t of ts) {
      const p = computeProgress(t.el.getBoundingClientRect().top, scrollY, vh, sh);
      if (p >= 1) { if (t.last !== 1) { resolve(t); t.last = 1; } }
      else if (p <= 0) { if (t.last !== 0) { scramble(t); t.last = 0; } }
      else { partial(t, p); t.last = p; }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// PROSE: replay a fire-once decode each time the element (re)enters the viewport — both directions.
export function initProseDecode(els: HTMLElement[]) {
  const ts = els.map(model);
  if (prefersReducedMotion()) { ts.forEach(resolve); return; }
  ts.forEach(scramble); // no flash of real text
  const playOnce = (t: Target) => {
    const dur = Math.min(1200, Math.max(450, t.N * 9)), s = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - s) / dur);
      if (p >= 1) { resolve(t); t.el.style.minHeight = ""; return; }
      partial(t, p); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  (document.fonts?.ready ?? Promise.resolve()).then(() => {
    ts.forEach((t) => (t.el.style.minHeight = t.el.getBoundingClientRect().height + "px"));
    const map = new Map(ts.map((t) => [t.el, t]));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const t = map.get(e.target as HTMLElement); if (!t) return;
      if (e.isIntersecting) { if (!t.inView) { t.inView = true; playOnce(t); } }
      else t.inView = false;
    }), { threshold: 0.06, rootMargin: "0px 0px -8% 0px" });
    ts.forEach((t) => io.observe(t.el));
  });
}

export function initHero(el: HTMLElement) {
  const text = el.textContent ?? "";
  if (prefersReducedMotion()) { el.textContent = text; return; }
  const play = (dur: number) => {
    const s = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - s) / dur);
      el.textContent = partialText(text, p);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = text;
    };
    requestAnimationFrame(tick);
  };
  play(820);
  let out = false;
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { if (out) { play(640); out = false; } } else out = true;
  }), { threshold: 0.55 }).observe(el);
}
```
(Note: `rnd`/`POOL` already defined in Task 5.)

- [ ] **Step 2: Build check** — `pnpm check` → no type errors.
- [ ] **Step 3: Commit** `git commit -am "feat(decode): data/prose/hero controllers (prose decodes on re-entry, both directions)"`

### Task 7: Glyph field module

**Files:** Create `src/scripts/field.ts`

- [ ] **Step 1: Port the field** from `comp-1.html` (the `#field` canvas block) into `field.ts` as `export function initField(canvas: HTMLCanvasElement)`. Keep: `cell=26`, `BASE=0.09`, `hsla(208,38%,72%,...)`, churn on scroll, redraw-while-scrolling-then-stop, reduced-motion → single static paint (no loop). Use the exact `paint`/`size`/`frame` logic from the comp.
- [ ] **Step 2: Build check** `pnpm check` → clean.
- [ ] **Step 3: Commit** `git commit -am "feat(field): scroll-reactive glyph field module"`

### Task 8: Contact webhook module

**Files:** Create `src/scripts/contact.ts`

- [ ] **Step 1: Implement** `export function initContact(form: HTMLFormElement, statusEl: HTMLElement)` porting the logic from `components/ContactSection.tsx`: 5-minute `localStorage` rate-limit (`lastSubmission`), POST a Discord embed to `import.meta.env.PUBLIC_DISCORD_WEBHOOK_URL`, set status messages. Microcopy per `voice.md`: success = "Sent. I'll reply from contact@hadi.cherkaoui.ch."; rate-limited = "Hold on — you can send another message in N min."; error = "That didn't send. Email me directly: contact@hadi.cherkaoui.ch." (specific, non-blaming, with a fallback). Disable the button while sending.
- [ ] **Step 2: Build check** `pnpm check` → clean.
- [ ] **Step 3: Commit** `git commit -am "feat(contact): webhook submit with rate-limit and honest status copy"`

---

## Phase 2 — Content model + components

### Task 9: Typed content inventory

**Files:** Create `src/data/site.ts`

- [ ] **Step 1: Encode all real content** (single source of truth) as typed objects: `profile` (name, role, location, status, languages), `links` (every URL from spec §6), `builds` (Anvil, Lockbox with body + spec rows + repo/talk links), `infrastructure` (network/cluster/identity panels with tags), `tools` (os/languages/devenv panels), `competition`, `security`, `railRows`. Copy text verbatim from the current `components/*.tsx` (do not paraphrase — preserve the in-voice copy). Export typed.
- [ ] **Step 2: Commit** `git commit -am "feat(content): typed site content + link inventory"`

### Task 10: Layout + Header + Footer

**Files:** Create `src/layout/Layout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`

- [ ] **Step 1: `Layout.astro`** — `<head>` (title, meta description, OG tags pointing at `/og.png`, favicon links), the fixed `<canvas id="field">`, `<slot/>`, and at the end `<script>import { main } from "../scripts/main";main();</script>`. Port `<head>`/body shell from comp + `web-craft.md` §10 identity surfaces.
- [ ] **Step 2: `Header.astro`** — port the sticky `header.bar` from comp (wordmark, nav links to `#builds/#infrastructure/#contact`, live dot). Real nav.
- [ ] **Step 3: `Footer.astro`** — colophon (fonts + stack + the dated/oddity note from comp) + quick links from `site.links`. Mark the colophon note `data-decode-once`.
- [ ] **Step 4: `src/scripts/main.ts`** — query `[data-decode]`, `[data-decode-once]`, `[data-decode-hero]`, `#field`, the contact form; call `initDataDecode`, `initProseDecode`, `initHero`, `initField`, `initContact`.
- [ ] **Step 5: Verify** `pnpm dev`, open in agent-browser: header renders, field canvas present, no console errors.
- [ ] **Step 6: Commit** `git commit -am "feat: layout shell, header, footer, motion wiring"`

### Task 11: Hero + StatusRail

**Files:** Create `src/components/Hero.astro`, `src/components/StatusRail.astro`; Modify `src/pages/index.astro`

- [ ] **Step 1: `Hero.astro`** — port `.hero` left column from comp: `.kicker` (`data-decode`), `<h1><span data-decode-hero>` name, `.thesis` (`data-decode-once`, keep `<em>` signal), `.lede` (`data-decode-once`, keep `<b>`), CTAs. Pull copy from `site.profile`.
- [ ] **Step 2: `StatusRail.astro`** — port `.rail`: `<h2><span data-decode>`, and 7 `.r` rows from `site.railRows`; each `dd` gets `data-decode`, the two highlighted values keep `<span class="sig">`.
- [ ] **Step 3:** Compose both in `index.astro` inside `<main class="wrap"><section class="hero">…`.
- [ ] **Step 4: Verify** in agent-browser: hero name decodes on load and resolves to "Hadi Cherkaoui"; rail values resolve; reduced-motion shows clean text (toggle via `agent-browser set media`/emulation). No console errors.
- [ ] **Step 5: Commit** `git commit -am "feat: hero + status rail with decode"`

### Task 12: SectionHead + BuildFeature + Builds section (01)

**Files:** Create `src/components/SectionHead.astro`, `src/components/BuildFeature.astro`; Modify `index.astro`

- [ ] **Step 1: `SectionHead.astro`** props `{ n, title, id }` → `.sechead` with `<span class="n" data-decode>{n}</span><h3 data-decode>{title}</h3>`.
- [ ] **Step 2: `BuildFeature.astro`** props `{ name, tag, bodyHtml, repo, talk?, spec }` → `.build` grid: prose (`<p data-decode-once>` per paragraph, keep inline `<code>`), `.more` repo link, optional talk link, `.manifest` with `.h` (`data-decode`) and rows (each `.v` `data-decode`, sig rows keep `.v.sig`).
- [ ] **Step 3:** In `index.astro`, render `<section class="sec" id="builds">` with `SectionHead n="01" title="What I build"`, then `BuildFeature` for **Anvil** (full body, spec rows, repo + CNCF talk link) and **Lockbox** (full body, both repo links) from `site.builds`.
- [ ] **Step 4: Verify** in agent-browser: scroll to builds; Anvil/Lockbox paragraphs decode-once and resolve; manifest values decode reversibly; repo + talk links present and correct (`get` their `href`).
- [ ] **Step 5: Commit** `git commit -am "feat: builds section (Anvil + Lockbox) with manifest decode"`

### Task 13: Panel + Infrastructure (02) and Tools (03)

**Files:** Create `src/components/Panel.astro`; Modify `index.astro`

- [ ] **Step 1: `Panel.astro`** props `{ label, bodyHtml, tags, accent? }` → a bordered card: `<h3 data-decode>` label, `<p data-decode-once>` body, a tag row (tags as plain mono text, **not pills** — comma/middot separated, per banned-tell #5). No rounded-full chips.
- [ ] **Step 2: Infrastructure** — `<section class="sec" id="infrastructure">`, `SectionHead n="02" title="Infrastructure"`, a responsive grid of three `Panel`s (Network, Cluster & GitOps, Identity & Privacy) from `site.infrastructure`, plus the homelab-docs + GitLab links.
- [ ] **Step 3: Tools** — `<section class="sec" id="tools">`, `SectionHead n="03" title="Tools"`, three `Panel`s (OS / Languages & AI / Dev environment) from `site.tools`, plus setup-docs + GitHub links.
- [ ] **Step 4: Verify** in agent-browser: both sections render with full content; panels decode; no pills present (grep rendered HTML for `rounded-full` → none).
- [ ] **Step 5: Commit** `git commit -am "feat: infrastructure + tools sections (panels, no pills)"`

### Task 14: Competition (04) + Security (05)

**Files:** Create `src/components/ProofRow.astro`; Modify `index.astro`

- [ ] **Step 1: `ProofRow.astro`** props `{ idx, title, bodyHtml, meta }` → `.prow` (idx `data-decode`, title `data-decode`, body `data-decode-once`, meta `data-decode`).
- [ ] **Step 2: Competition** — `<section class="sec" id="competition">`, `SectionHead n="04" title="Competition"`, the ICT Championships content (Skill 53, regional 1st, 120/120) as a featured block or ProofRow from `site.competition`.
- [ ] **Step 3: Security** — `<section class="sec" id="security">`, `SectionHead n="05" title="Security"`, compact TryHackMe content + profile link from `site.security`.
- [ ] **Step 4: Verify** in agent-browser: both render; the 120/120 and TryHackMe link correct.
- [ ] **Step 5: Commit** `git commit -am "feat: competition + security sections"`

### Task 15: ContactForm + Footer wiring

**Files:** Create `src/components/ContactForm.astro`; Modify `index.astro`

- [ ] **Step 1: `ContactForm.astro`** — port the form markup from `components/ContactSection.tsx` (name/email/message inputs with labels, a `role="status"` live region for messages, submit button), styled with the comp's input/button classes. Plus the "find me here" link list (from `site.links`) and the Zürich location block.
- [ ] **Step 2:** Render as `<section id="contact">`; `main.ts` already calls `initContact`.
- [ ] **Step 3: Verify** in agent-browser: fields are keyboard-reachable, labels associated (`for`/`id`), the status region exists; submit with a fake webhook env shows the success/error copy.
- [ ] **Step 4: Commit** `git commit -am "feat: contact form (webhook) + find-me links"`

---

## Phase 3 — Polish, a11y, identity, ship

### Task 16: Reduced-motion + keyboard + contrast pass

**Files:** Modify `src/styles/global.css`, components as needed

- [ ] **Step 1:** Add the `@media (prefers-reduced-motion: reduce)` block (the decode/field already honor it in JS; ensure the live-dot animation and any transitions collapse). Confirm `:focus-visible` ring is on every interactive element.
- [ ] **Step 2: Verify reduced-motion** — agent-browser with reduced-motion emulation: all text renders clean immediately, field is static, dot static, page fully readable.
- [ ] **Step 3: Verify keyboard** — tab through the whole page: visible focus on every link/button/input, logical order, no traps.
- [ ] **Step 4: Verify contrast** — eyedrop computed text/bg pairs (ink, muted, faint, signal-on-bg, signal-on-surface) and confirm ≥4.5:1 body / ≥3:1 large+UI. Record the numbers. Fix any rung that fails by raising lightness in OKLCH (per `color.md` §7).
- [ ] **Step 5: Verify JS-off** — load with JS disabled: all content present and readable (decode is enhancement only).
- [ ] **Step 6: Commit** `git commit -am "a11y: reduced-motion mode, focus visibility, verified AA contrast"`

### Task 17: Identity pass

**Files:** Create `public/favicon.svg`, `public/apple-touch-icon.png`, `public/og.png`, `src/pages/404.astro`, `public/robots.txt`

- [ ] **Step 1:** SVG favicon (a wordmark glyph, theme-aware), 180×180 apple-touch-icon, 1200×630 OG image with the wordmark + a real line of copy. Wire `<link>`/`<meta>` in `Layout.astro`.
- [ ] **Step 2:** `404.astro` — authored, in-voice, dark, with a real way back (link home). Optionally a tiny decode beat on the "404".
- [ ] **Step 3: Verify** — OG unfurl renders (check meta via agent-browser), favicon loads, `/404` works.
- [ ] **Step 4: Commit** `git commit -am "feat: identity pass (favicon, OG, 404, robots)"`

### Task 18: Container + CI

**Files:** Modify `Dockerfile`, `.gitlab-ci.yml`, `.dockerignore`

- [ ] **Step 1:** Rewrite `Dockerfile` (use the `containers` skill): multi-stage — build with pnpm, serve `dist/` from a minimal static server (e.g. `lipanski/docker-static-website` or `caddy:alpine`). No Node runtime in the final image.
- [ ] **Step 2:** Update `.gitlab-ci.yml` (use the `ci-cd` skill): install → `pnpm test` → `pnpm check` → `pnpm build` → build/push image. Cache pnpm store.
- [ ] **Step 3: Verify** — `docker build` succeeds; run the container; `curl` returns the page; image size is small (no Node).
- [ ] **Step 4: Commit** `git commit -am "build: static container + CI for Astro"`

### Task 19: Full-site behavioral verification

**Files:** none (verification), optional `test/e2e.spec.ts`

- [ ] **Step 1:** `pnpm build && pnpm preview`; with agent-browser, walk the whole page:
  - hero decodes on load → resolves;
  - scroll down: every section title/number/rail/manifest/meta decodes reversibly; every paragraph decodes-once and resolves;
  - **scroll back up:** prose re-decodes on re-entry (the fix), titles re-decode;
  - **fully scrolled to bottom:** the last items resolve (no stranded glyphs) — assert last `[data-decode]` and last `.prow p` textContent equal their real text;
  - field brightens on scroll, settles when idle;
  - check the browser console is clean (no errors) at top, mid, bottom.
- [ ] **Step 2:** Confirm every link `href` matches `site.links` (no dead/placeholder links — banned tell S4).
- [ ] **Step 3:** Lighthouse/CWV sanity: LCP < 2.5s, CLS < 0.1, INP < 200ms.
- [ ] **Step 4: Commit** any fixes; then this branch is ready for review/merge per `superpowers:finishing-a-development-branch`.

---

## Self-review (run against the spec)

- **Spec coverage:** §2 stack → Tasks 2–4, 18. §3 design language/tokens → Tasks 3–4, all components. §4 decode system (data/prose-on-entry/end-of-page/field) → Tasks 5–7, 19. §5 a11y/reduced-motion → Task 16. §6 content+links (all six sections + contact + footer) → Tasks 9–15. §7 components → Tasks 10–15. §9 done-criteria → Tasks 16–19. No uncovered requirement.
- **Placeholder scan:** no TBD/TODO; logic modules show complete code; component tasks point to real reference code (`comp-1.html`, current `components/*.tsx`) + exact content source, not vague "build the section."
- **Type consistency:** decode API names (`scrambleText`, `partialText`, `computeProgress`, `initDataDecode`, `initProseDecode`, `initHero`) are consistent across Tasks 5–6, 10–15; `Panel`/`ProofRow`/`BuildFeature` prop names fixed in their defining tasks and reused.

---

## Notes for the executor

- **Never hand-edit `package.json`** beyond the `scripts` block; use `pnpm add`/`pnpm pkg set`.
- The visual source of truth is `design-comps/portfolio/comp-1.html`; the content source of truth is the current `components/*.tsx`. Port, don't reinvent.
- Commit after every task. Keep `pnpm test` and `pnpm check` green.
- Delete the old Next.js `app/`, `components/`, `hooks/`, `next.config.ts` only after their content/markup has been ported (Task 9 captures content; remove in a cleanup commit at the end of Phase 2).
