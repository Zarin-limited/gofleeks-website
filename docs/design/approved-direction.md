# Approved creative direction

**Direction:** C "Loud", with the glass and motion pass
**Approved by:** project owner, in chat, 8 December 2026 ("yes glass. approved")
**Concept canvas (private):** https://claude.ai/artifact/MMh29wnXH3dZt4W4tyy5hJ (page "C Loud")

## Idea

Lemon green is the whole field, and type is the image. The wordmark is the hero. A slider stretches the "Go" in Gofleeks along the typeface's width axis, but the spelling never changes. Frosted glass panels float over slow-drifting colour, standing in for many posts moving behind the conversation. Dark "bottle" sections punctuate the page.

## Tokens (exploratory until PD-01 supplies official brand assets)

| Role | Value | Notes |
|---|---|---|
| Lemon (field, accents) | `#D6F23A` | Exploratory lemon green, not an official brand value |
| Bottle (ink, dark sections) | `#16210B` | 14.2:1 contrast on lemon |
| Pale (text on bottle) | `#F3F8DC` | |
| Leaf / Sky / Orchid | `#4E8A2E` / `#A9D3F2` / `#E2A8DC` | Only used in the decorative colour field |
| Display type | Anybody (variable: width 50–150, weight 100–900) | OFL, self-hosted |
| Text type | Familjen Grotesk (variable: weight 400–700) | OFL, self-hosted |

## Motion

| Moment | Trigger | Implementation |
|---|---|---|
| Wordmark letters rise out of a blur, then the glass card settles | Page load, once | CSS keyframes |
| Colour field drifts | Continuous, slow (14–23 s) | CSS transforms on radial gradients (no animated `filter`, which is cheaper on mid-range Android) |
| Dark sections open from a rounded card to full bleed | Scroll | CSS `animation-timeline: view()` on a background layer, so text is never clipped |
| Headings and cards rise and come into focus | Scroll | Same |
| Chat bubbles pop in, one after the other | Scroll | Same |
| "Gofleekers" slides in and settles fully on screen | Scroll | Same |
| "Go" stretches | Slider (pointer, touch, keyboard) | Vue `ref` bound to `font-stretch` |

No scroll hijacking, no cursor replacement, no intro gate and no autoplaying media. With `prefers-reduced-motion: reduce`, every animation is off and all content is shown. Where scroll-driven animations aren't supported (for example in Firefox at the time of writing), content simply appears without them. Without `backdrop-filter`, glass falls back to solid panels.

## Copy rules applied

- The five official terms are spelled exactly and used with the owner's meanings.
- Fleekers launch claims are limited to private one-to-one messages and community discussions. The page says nothing about group chat, trending or encryption.
- There is no launch date, download link, store badge, metrics or testimonial anywhere on the page.
