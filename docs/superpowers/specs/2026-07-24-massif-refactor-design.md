<!--
SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Massif — portfolio refactor design (2026-07-24)

Full-site refactor of hadi.cherkaoui.ch, replacing the 2026-06 "Control Plane" build.
Every decision below was chosen by Hadi through the design-skill funnel (4 elimination
rounds + a live value picker); nothing here is a default.

## Direction

- **Territory:** vast-quiet survey monument ("Massif") — the site as a night survey of a
  self-built massif. Bare metal → Swiss rock. Round 1 pick: "kinda blew me away."
- **Structure:** S3 "Strata" — full-bleed altitude opener bands alternating with
  compressed ledger zones; fixed left survey rail + live altimeter; one statement band.
- **Conceit mechanics:** scroll is a descent, 4’478 m (Matterhorn) → 408 m (Zürich, home).
  Swiss thousands separator (’). Plate marginalia in the hero only; the rail and the band
  altitudes are its two echoes (three restatements total — at the tells.md cap).
- **The one tension:** a platform engineer's portfolio set as an alpine survey ledger —
  monumentally quiet where portfolios shout.

## Locked tokens (round-3 value picker, his numbers)

| Token | Value |
|---|---|
| alpenglow | `oklch(0.80 0.105 39)` |
| ground | `oklch(0.13 0.02 250)` (gradient top `+0.05 L`) |
| paper / muted / faint | `0.94 / 0.74 / 0.67` L at 250 hue (muted/faint ride ground) |
| display | Archivo variable, wght 150, wdth 118%, scale ×1.09 |
| body / mono | Schibsted Grotesk 400/500 · IBM Plex Mono 400/500 |
| contour texture | opacity 0.06 (SVG data-URI, survey vernacular) |
| motion weight | 1.05 (rise 12.6 px / 588 ms, hero once) |
| band height | 46 svh |

## Hero (the one brand beat)

Generated massif, played **once** on arrival, settling into its final frame — no loop,
no seam. Slow composed push-in toward the ridge, cloud sea flowing (Kling v3 native 4K;
prompt verb-calibrated across 6 tests; camera move chosen by Hadi over both static doses).
Pause/replay control on the plate line (WCAG 2.2.2). Reduced motion / data-saver → the
settled end-frame still. Assets: `/media/massif-2560.webm` (AV1, 0.6 MB) +
`massif-2560.mp4` (H.264, 3.3 MB) + AVIF/JPG posters. `og.jpg` derives from the end frame.

**Provenance:** massif imagery is AI-generated (nano-banana-pro still → Kling v3 motion),
disclosed in the colophon. Identity/wordmark stays hand-made.

## Page flow (all content from site.ts, verbatim; every link preserved)

hero (4’478) → band 3’200 · 01 builds → Anvil + Lockbox ledger → band 1’800 · 02
infrastructure (cloud-sea band) → 3 rows → band 1’400 · 03 tools → 3 rows → statement
band 1’100 ("every layer … what I mean", from the tools ledger) → band 900 · 04
competition → 2 entries → band 600 · 05 security → entry + TryHackMe → band 408 · 06
contact (valley band, warm Zürich glow) → form + find-me → footer colophon.

## Motion rules

Hero rise choreography once (≤600 ms, 4 elements, 70 ms stagger ×1.05). Altimeter +
rail tracking are scroll-driven state (live values, not decoration). No scroll-triggered
fade-ups on content. Decode mechanic retired with the Control Plane build — one signature
mechanic per site, and the descent is it.

## Retirements

`decode.ts`, `field.ts`, `#field` canvas, StatusRail, decode tests (replaced by
altimeter tests). Corridor layout (`.wrap` max-width) replaced by full-bleed strata
with a rail gutter ≥1081 px.

## Amendments (same-day review)

- **Hero medium: STILL, not video** (his call after comparing all three as real pages;
  my recommendation concurred — the survey conceit wants observed terrain held still).
  The shipped hero is the settled final frame of the retired camera move. Video assets
  removed from the payload; page media budget is now ~600 KB total.
- **Ink massif rehomed to the 404** — off the map, the survey runs out, the mountain
  becomes a painting.
- **Colophon prose removed** (his call): footer is one line of links; provenance lives
  in the README instead.
- **Competition**: single ICT entry — regional 1st 120/120, nationals next in cloud
  computing. Swiss Hacking Challenge dropped.
