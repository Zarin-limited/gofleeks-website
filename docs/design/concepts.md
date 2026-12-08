# Creative exploration (first review gate)

The three directions were presented on a private design canvas on 8 December 2026: https://claude.ai/artifact/MMh29wnXH3dZt4W4tyy5hJ. Each was drawn independently at 1440 px and 390 px. The research behind them is in [research.md](research.md).

| Direction | Concept | Signature interaction | Outcome |
|---|---|---|---|
| A Studio (cultural editorial) | Each term steps in front of a studio backdrop, with portraits briefed for commissioned photography | A term picker swaps the backdrop colour | Not selected |
| B Quilt (collective expression) | One Fleeks is a tile; Fleekin is the quilt many tiles make | "Add a Fleeks" until the tiles become Fleekin | Not selected |
| C Loud (social energy) | Lemon field, type as image | Slider stretches the "Go" | **Selected** by the owner, with a glass and motion pass the owner asked for |

The written ranking across brand fit, originality, clarity, responsiveness, usability and cost was skipped: the owner chose a direction before it was written. Directions A and B remain on the canvas for reference.

## Known trade-offs of the chosen direction

- **Glass vs the brief.** Brief §9 warns against gratuitous glass. Here the owner asked for it, and it is tied to the concept (posts drifting behind the conversation). It falls back to solid panels where `backdrop-filter` is unavailable.
- **Photography.** C carries the brand with type, so the page has no photography until real, licensed images are supplied.
- **Performance.** `backdrop-filter` has a cost on low-end Android. Glass is limited to the header, four cards and one chat bubble, and the colour field avoids animated blur.
