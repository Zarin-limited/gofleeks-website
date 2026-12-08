# Gofleeks website design system (short form)

Approved direction: C "Loud" with glass. The full rationale is in `docs/design/approved-direction.md`.

- **Palette:** lemon `#D6F23A` ground, bottle `#16210B` ink and dark sections, pale `#F3F8DC` text on dark. Leaf, sky and orchid appear only in the decorative drift field. All values are exploratory until official brand assets arrive (PD-01).
- **Type:** Anybody (display; use `font-stretch` 55–130% for character) and Familjen Grotesk (text, 17–19 px). Sentence case throughout, no all-caps labels.
- **Layout:** a 12-column grid up to 1400 px wide with gutters of 20–40 px. Below 720 px the grid collapses to one column, and the wordmark stacks as "Go" over "fleeks".
- **Glass:** `.glass` on lemon and `.glass-dark` on bottle. Use it only for the header, cards and chat bubbles. It falls back to solid panels without `backdrop-filter`.
- **Motion:** one load sequence; the scroll-linked classes `.wipe`, `.reveal`, `.pop`, `.slide-in` and `.scrub`; and the drift field. Nothing moves when reduced motion is set, and nothing may clip text or move a heading off screen once it has settled.
- **Accessibility:** one `h1` (labelled "Gofleeks"), visible focus, touch targets of 44 px or more, contrast of 4.5:1 or more for text, and decorative layers marked `aria-hidden`.
