# Agent and contributor rules

1. Read `WEBSITE_BRIEF.md`, `DESIGN.md` and `docs/design/approved-direction.md` before changing anything visual or written.
2. All copy lives in `app/content/site.ts`. Keep the five official terms spelled and defined exactly as in brief §3. Never claim V1 features beyond brief §2. In particular, never claim group chat, trending, encryption, stories, calls, livestreaming, a launch date, download links or store badges.
3. Static site only: no backend, accounts, analytics, trackers, paid services or third-party scripts without written owner approval.
4. Respect `prefers-reduced-motion` for every new animation, and keep all content visible without JavaScript and without scroll-driven animation support.
5. Before proposing a change, run `pnpm lint`, `pnpm typecheck`, `pnpm generate` and `pnpm test:e2e`, and look at real browser screenshots at 320, 390, 768, 1440 and 1920 px.
6. Work on a feature branch and open a pull request. Do not merge, deploy, buy services or change DNS without explicit approval.
7. Never commit credentials, confidential contract documents or media without a recorded licence (`docs/design/assets-and-licenses.md`).
