# hadi.cherkaoui.ch

Personal portfolio, "Control Plane" design, built with Astro (static).

## Stack

- **Astro** — static output (`dist/`), no server runtime
- **Tailwind v4** — CSS-first, `@theme` tokens in OKLCH, no config file
- **TypeScript** — strict, no `any`
- **Motion** — dependency-free scroll-driven engines: a text-decode glyph transition (`decode.ts`) and a scroll-reactive glyph field (`field.ts`), both in vanilla TS
- **Fonts** — Schibsted Grotesk + IBM Plex Mono, self-hosted via Fontsource (no external requests)

## Develop

```sh
pnpm install
pnpm dev        # dev server at localhost:4321
pnpm build      # static build → dist/
pnpm preview    # preview dist/ locally
pnpm test       # Vitest unit tests
pnpm check      # astro check (type + template errors)
```

## Structure

```
src/
  layout/         Shell (Layout.astro)
  components/     Page sections (Hero, Panel, StatusRail, ContactForm, …)
  scripts/
    decode.ts     Scroll-driven glyph-decode engine (headings + labels)
    field.ts      Scroll-velocity-reactive background glyph field
    contact.ts    Contact form → Discord webhook
    main.ts       Entry point; wires decode + field to DOM
  data/
    site.ts       All site copy and links — single source of truth
  styles/
    global.css    OKLCH design tokens + base styles
```

## The signature interaction

Headings and labels decode out of glyph-static as they enter the viewport, tied to scroll position — the effect reverses when scrolled back. Prose sections decode once each time they re-enter view. The background glyph field churns in response to scroll velocity.

`prefers-reduced-motion` collapses all of this to plain text. The page is fully readable with JS disabled.

## Deploy

Static container image (`static-web-server`, no Node runtime) built and pushed via GitLab CI. The CI pipeline runs `pnpm test`, `pnpm check`, and `pnpm build`, then packages the `dist/` output into the container. The contact form posts to a Discord webhook configured via the `DISCORD_WEBHOOK_URL` build argument.

## License

See `LICENSE` (AGPL-3.0).
