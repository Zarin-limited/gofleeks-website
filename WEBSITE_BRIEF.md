# Gofleeks — Pre-launch Website

**Master creative direction and implementation brief for Claude**  
**Product owner:** ZARAIN LIMITED  
**Official product name:** Gofleeks  
**Target repository:** `Zarin-limited/gofleeks-website` (private, separate from the app)  
**Stack:** Nuxt + Vue + TypeScript  
**Status:** Creative exploration; production implementation requires design approval

---

## 1. Your role and assignment

Act as the creative director, senior brand designer, editorial art director, motion designer and frontend engineer of an independent digital studio. Your assignment is to introduce Gofleeks to the public through a remarkable, responsive, single-page website ahead of the Android application's launch.

Do not design a generic SaaS landing page, a software dashboard, a clone of an existing social network or a collection of disconnected UI components. Create a coherent digital brand experience that feels contemporary, expressive, human and deliberately designed. The site should make the visitor curious about Gofleeks before explaining what it does.

The ambition is exceptional art direction and execution, not the largest number of sections, effects or dependencies. Do not sacrifice usability, honest product communication or mobile performance for visual novelty.

### Success outcomes

A first-time visitor should be able to:

- Recognize and remember the Gofleeks name and personality.
- Understand that it is an upcoming social, communication, media-sharing and entertainment platform for adults.
- Understand the relationship between Fleeks, Fleekin, Fleekers and Gofleekers without reading a technical manual.
- Know that Android is the initial launch platform and that the app is not yet available unless launch status is explicitly updated.
- Find a legitimate next action if an approved contact, social account or launch registration mechanism is supplied.

## 2. Product truth and scope boundaries

Read the approved product material in the private application repository `Zarin-limited/gofleeks`, if you have authorized access:

- `PRODUCT.md`
- `docs/requirements/v1-scope.md`
- `docs/requirements/functional-requirements.md`
- `docs/product/open-decisions.md`

The client's original technical specification controls the contracted mobile app scope. If you cannot access the repository, use the product context in this brief and record the access limitation. Do not attempt to bypass access restrictions.

Gofleeks is owned by ZARAIN LIMITED. Its first release is Android-only and intended for people aged 18 and above. The agreed product concept covers accounts and profiles, following, social posts, photos, videos and supported audio/music, likes/comments/sharing/tagging, private text messaging, communities and group discussions, discovery, notifications, privacy and moderation.

The website is a separate pre-launch deliverable, not the Android app itself. Do not develop product APIs, authentication, real messaging, content feeds or administration here. Do not claim that upcoming functionality is already live.

The contracted V1 does not explicitly include real-time group chat, a separate trending-feed feature, stories, reels as a separate product, or private-message attachments. Livestreaming, voice/video calls, advanced recommendation systems, commerce, payments, ticketing, advanced advertising and iOS belong outside the approved initial scope. Do not promise these for the initial release unless the owner separately confirms a scope change.

## 3. Official Gofleeks vocabulary — mandatory

Preserve these spellings, casing and meanings. Do not rename the product, invent additional branded feature names or reinterpret these terms as ordinary English without checking context.

| Term | Owner-supplied meaning | Recommended website treatment |
|---|---|---|
| **Gofleeks** | The official application name. | Primary wordmark and product name. Keep the spelling exact. Uppercase is an optional visual treatment, not a new spelling. |
| **Fleeks** | A single post by a Gofleeks user, public to everyone or private. | Introduce as an individual moment or expression shared with the chosen audience. Preserve the supplied term even though it ends in `s`. |
| **Fleekin** | Multiple posts made by Gofleeks users. | Show multiple expressions as a collective visual experience. Do not silently redefine it as an algorithm, an action, a separate feed feature or a new verb. |
| **Fleekers** | The Gofleeks chat forum, where group chats, single chats, trending activities and sharing of private information are seen. | Present as the brand's communication concept. For launch claims, only describe confirmed private one-to-one messaging and community discussions; distinguish group chat and trending functionality as concept/future or omit those details until separately confirmed for V1. |
| **Gofleekers** | The community of Gofleeks users. | Use as the collective community identity, without suggesting that a large active community already exists. |

**Important distinction:** Fleekers is the communication forum, whereas Gofleekers are the people in the community. Never swap these meanings. The newly supplied Fleekers definition describes the wider product concept; it does not on its own confirm that all its capabilities are included in the contracted first release. Do not imply that private conversations are end-to-end encrypted or that sharing sensitive information is risk-free.

### How to make the vocabulary feel natural

Do not turn the landing page into a dictionary grid. Introduce each term through a meaningful visual or narrative moment. Visitors should understand the idea through context first, and a short explanatory line second. Use the official spelling in the rendered page, metadata and copy source.

Illustrative copy directions (not approved slogans; improve them):

- Fleeks — One post. Your audience. Your expression.
- Fleekin — Many posts, many perspectives.
- Fleekers — A space for conversations.
- Gofleekers — The people who make Gofleeks a community.

Do not mechanically use these lines if stronger, clearer copy is developed. Never invent social metrics or use the words in a way that changes their definitions.

## 4. Audience and brand personality

Create an adult-oriented, culture-first brand introduction. Consider contemporary Nigerian and wider African creative culture alongside global consumer brands without stereotyping, reducing Africa to a visual motif or excluding other communities. A locally relevant voice should feel natural, not forced slang.

Brand qualities: expressive, confident, youthful, social, human, energetic, culturally aware, contemporary and media-first. The official brand colour family is lemon green. Obtain the supplied logo, exact colour values, typefaces and approved brand assets if available. Otherwise label the palette, wordmark treatments and type choices as exploratory; do not present them as official company assets.

Use authentic photography or intentionally crafted original visual material. Prioritize people and lived experiences over abstract technology imagery. Choose assets for their composition, emotional role and relationship to the story. Avoid a generic collage of stock smiling faces or synthetic portraits masquerading as actual customers.

## 5. Research before opening a code editor

Perform actual visual research. Start with these sources, but find specific projects and examples rather than listing platform homepages as research evidence:

- [Awwwards](https://www.awwwards.com/), [SiteInspire](https://www.siteinspire.com/), [Land-book](https://land-book.com/), [Godly](https://godly.website/) — art direction, composition, typography and interactive sites.
- [The Brand Identity](https://the-brandidentity.com/), [Behance](https://www.behance.net/) — complete identities, editorial systems and campaigns.
- [Pinterest](https://www.pinterest.com/) — image composition, fashion campaigns, editorial photography and moodboards.
- [X](https://x.com/), [Instagram](https://www.instagram.com/), [TikTok](https://www.tiktok.com/), [Reddit](https://www.reddit.com/) and [YouTube](https://www.youtube.com/) — discover independent designers, motion studies, recent creative campaigns and design-engineering workflows. Use public, accessible content only.
- Study consumer launches, contemporary fashion/music/culture campaigns, and social products for specific communication and interaction principles, not whole-site imitation.

Collect at least 12 substantive references, covering typography, photography, layout, identity, motion, mobile behavior and original interaction ideas. Prefer a diverse set of examples, not twelve nearly identical sites. For each, record:

1. Actual project/creator and direct URL.
2. What you observed, and whether you inspected the site, a screenshot, a video or only a public description.
3. The particular design principle worth learning from.
4. How Gofleeks can reinterpret that principle without copying the original.
5. Any rights/access limitations.

Save the reference matrix in `docs/design/research.md`. Record inaccessible sources honestly. Do not claim to have browsed Pinterest, X or any other site if access was unavailable. Do not copy proprietary photographs, animations, layouts or brand identities into the implementation. Reference material is inspiration, not automatically a licensed asset.

## 6. Make the most of Claude

Use the strongest available Claude design and coding capabilities. Verify available tools and official instructions before installing or invoking them.

- **Claude Design:** create interactive design artifacts, explore composition and motion, refine visually and transfer the approved work to Claude Code. Use the design experience inside Claude or `/design` in Claude Code if available. The standalone Claude Design site is being retired on December 14, 2026; use the integrated experience rather than depending on the retiring site. [Official help](https://support.claude.com/en/articles/14604416-get-started-with-claude-design).
- **Anthropic Frontend Design:** inspect the [official skill source](https://github.com/anthropics/skills/tree/main/skills/frontend-design). Use it for creative direction and actual frontend work, adapting its guidance to Vue/Nuxt rather than its example framework.
- **Impeccable:** inspect [official installation and guidance](https://impeccable.style/docs/) before using it. It is optional, not a substitute for design judgment. Do not install unreviewed hooks/binaries or enable telemetry without approval.
- **Browser and screenshot verification:** use Playwright or an authorized local browser/emulator. Inspect real rendered results, not only code or generated mockups.

Do not load multiple overlapping design skills just for their names. One clear creative direction and repeated visual review are more valuable. Do not fabricate a tool result or conceal a missing capability. If the design interface is unavailable, produce interactive local browser prototypes instead.

## 7. Creative exploration — first review gate

Develop three radically different full-page interactive design directions. They must differ in visual concept, layout rhythm, typography, art direction and motion; changing the palette on one template does not count.

The following are exploratory starting points, not mandated designs. Invent better directions if your research supports them:

- **A — Cultural editorial:** striking typography, human editorial photography, intentional image crops, tactile compositions and a confident editorial rhythm. Treat the social concept as a cultural brand, not enterprise software.
- **B — Collective expression:** an original visual system inspired by single Fleeks becoming a larger Fleekin composition. Let content and community build the visual story; avoid a generic masonry-card dashboard.
- **C — Social energy:** a bold, kinetic campaign identity built around human connection, dynamic type and one purposeful signature interaction. Motion should express the idea rather than merely decorate scrolling.

Each direction must have:

- A genuinely different first viewport with a recognizable central concept.
- A complete narrative through to the footer, not only a hero.
- A thought-through use of all five official terms, without misleading release claims.
- Desktop and mobile previews; the mobile composition is designed independently where needed.
- Proposed type system, colour roles and asset direction.
- One distinctive interaction or memorable visual transition, with a reduced-motion alternative.
- Concise rationale, reference links, risks and performance implications.

Do not choose for the owner without presenting the alternatives. Rank them on brand fit, originality, clarity, responsiveness, usability and implementation cost. Present the rendered concepts and wait for approval of one direction before final production implementation. Do not spend effort building three separate production websites.

## 8. Page narrative and content architecture

The public site has one primary page, `/`. Navigation can use section anchors when beneficial. Do not force all sections into identical containers. This is a narrative outline, not a rigid wireframe; combine or reorder sections if the creative direction benefits while retaining clarity and truthfulness.

| Narrative beat | Purpose | Content guardrail |
|---|---|---|
| Opening / hero | Make Gofleeks memorable immediately. | Visible brand name, a concise original statement, a truthful pre-launch signal. One dominant visual idea. |
| The idea | Explain why the platform exists. | Human connection, expression, media, entertainment and communities. No generic software jargon. |
| Fleeks / Fleekin | Introduce single posts and the multiplicity of user posts. | Show an individual expression and a collective expression; concept visuals must not pretend to be live user content. |
| Fleekers | Introduce the communication concept. | Use approved launch capabilities only in specific availability claims. No promise of V1 group chat, trending or encryption until confirmed. |
| Gofleekers | Introduce the people and community. | Invitation to belong, not fabricated testimonials, statistics or existing community size. |
| Pre-launch close | State what is coming and provide a useful next step. | Coming soon to Android. No invented dates, download links or functioning waitlist claims. |
| Footer | Credibility and ownership. | ZARAIN LIMITED; only approved genuine contact and social links. Do not use dead placeholder anchors or invented policies. |

An app preview is optional. If used, label it clearly as a concept preview or an approved actual screenshot. Do not use fabricated app-store badges, mock testimonials, invented launch countdowns, ratings or user counts.

### CTA policy

A static announcement is the default. Use a truthful primary action such as an anchor to discover the concept or a real approved contact/social link. If a launch-update signup is requested, first obtain approval for the collection mechanism, data handling and privacy notice. Implement a genuine working flow only after approval; do not simulate a successful signup. No accounts, analytics trackers, paid form service or backend is required for this initial site.

## 9. Visual and interaction quality standard

Do not fall into the familiar patterns of AI-generated websites: repetitive equal-sized feature cards, excessive rounded panels and pill badges, arbitrary gradients, decorative floating objects, empty marketing copy, meaningless labels, gratuitous glass effects, uniform centered sections and generic stock graphics. These are not blanket bans on every card, gradient or animation; use each only when the creative concept justifies it.

Design an intentional typographic hierarchy, coherent spacing and editorial grid. Let image scale and layout change with the story. Make the name, content and key action immediately legible. Use distinctive typography without harming readability or relying on unlicensed font files. Establish a consistent icon style if icons are necessary.

Use motion to reinforce hierarchy, reveal relationships or provide useful feedback. Prefer a single polished signature moment over a dozen competing effects. Avoid scroll hijacking, cursor replacement that interferes with interaction, compulsory long intro animations, auto-playing audible media, or animations that hide essential content. Support keyboard and touch input; mobile must not depend on hover. Honor `prefers-reduced-motion` and ensure all content remains accessible without animation.

### Responsive art direction

Review representative viewport widths: 320, 360, 390, 768, 1024, 1440 and 1920 CSS pixels. A mobile site is not a miniature desktop. Change crops, typography, section composition and interaction when required. No horizontal overflow, unreadable headlines, broken content order, obscured controls or inaccessible touch targets.

## 10. Approved implementation stack

| Layer | Choice |
|---|---|
| Framework | Nuxt, maintained stable release; Nuxt 4 is the baseline, verify current compatibility before pinning. Do not use Nuxt 2, Next.js, React or a replacement framework. |
| UI | Vue 3, Composition API, `<script setup lang="ts">` |
| Language | TypeScript |
| Styling | Native CSS, CSS custom properties, component-scoped styles where appropriate. Utility classes or Tailwind only if they support the approved design; do not use a default UI kit aesthetic. |
| Motion | CSS and native browser APIs first; optionally one compatible Vue motion library or GSAP if justified by the approved concept. Confirm licensing and avoid paid plugins. |
| Assets | Locally hosted optimized images, fonts with documented web usage rights, optional `@nuxt/image` if useful. |
| Build | Nuxt/Nitro static generation and prerendering; no runtime backend by default. |
| Package manager | pnpm, one committed lockfile and a pinned compatible Node LTS/toolchain. |
| Verification | Playwright, linting, type checking, production build and static generation. |
| Hosting | Static deployment target to be selected/approved; no hosting purchase or production deployment without approval. |

Nuxt official references:

- [Nuxt 4 installation](https://nuxt.com/docs/4.x/getting-started/installation)
- [Nuxt 4 deployment](https://nuxt.com/docs/4.x/getting-started/deployment)
- [Nuxt prerendering](https://nuxt.com/docs/4.x/getting-started/prerendering)
- [Nuxt SEO metadata](https://nuxt.com/docs/4.x/api/composables/use-seo-meta)

Verify official compatibility, exact versions and scripts at implementation time. Use a small dependency set. No unnecessary global state manager, database, Docker stack, microservices or paid API for a static marketing page.

## 11. Suggested repository structure

Use the existing standalone private repository once it is created. Never publish proprietary files to the public `Zarin-limited/Zararin` repository or add the website to the Android monorepo.

```text
gofleeks-website/
├── app/
│   ├── app.vue
│   ├── pages/
│   │   └── index.vue
│   ├── components/
│   │   ├── brand/
│   │   └── sections/
│   ├── assets/
│   │   └── css/
│   └── composables/              # Only if needed
├── public/
│   ├── media/
│   ├── fonts/
│   └── icons/
├── docs/
│   └── design/
│       ├── research.md
│       ├── concepts.md
│       ├── approved-direction.md
│       ├── assets-and-licenses.md
│       └── evidence/
├── tests/
│   └── e2e/
├── .github/
│   └── workflows/
│       └── ci.yml
├── WEBSITE_BRIEF.md
├── PRODUCT.md
├── DESIGN.md
├── AGENTS.md
├── CLAUDE.md
├── README.md
├── nuxt.config.ts
├── package.json
└── pnpm-lock.yaml
```

This is a proposed organization, not an instruction to create empty boilerplate folders or duplicate content. Reuse existing files and preserve history. Keep copy/terminology in a small typed content module if it improves consistency. Design tokens and component styles should be grounded in the approved creative direction, not default theme values.

## 12. Implementation sequence — second review gate

After the owner approves a direction:

1. Confirm repository visibility, identity, branch and toolchain. Do not create another repository if the authorized website repository already exists.
2. Save the approved creative rationale, reference list, typography, colours, spacing and motion decisions. Record actual approved assets and licenses.
3. Initialize Nuxt and build a semantic one-page layout. Translate the approved concept into Vue components, preserving the art direction instead of substituting generic UI blocks.
4. Implement responsive compositions, optimized assets, purposeful interactions and actual truthful CTA behavior. No placeholders on the final public site.
5. Inspect the running site in a real browser. Capture desktop and mobile screenshots; compare against the approved concept. Critique and revise at least once after seeing the actual rendered result.
6. Test the static production output, keyboard access, touch interaction, reduced motion, responsiveness, links, SEO metadata and asset loading.
7. Submit one reviewable pull request with screenshots, actual test output, any remaining limitations, and local preview instructions. Do not merge or deploy without explicit authorization.

No premature backend, production infrastructure or product feature implementation. If a proposed visual cannot be built performantly, explain the constraint and offer a simpler faithful alternative.

## 13. Accessibility, performance and metadata

- Use semantic landmarks, a logical heading hierarchy, meaningful alt text, accessible names, visible focus and a keyboard-friendly navigation path. Aim for WCAG 2.2 AA where applicable; report actual checks rather than claiming certification.
- Use appropriate contrast and comfortable touch targets, including on the lemon-green brand background. Do not use colour or motion alone to convey essential information.
- Ensure no content is permanently hidden without JavaScript. Prerender the main page as meaningful HTML.
- Optimize the hero asset and reserve image dimensions. Use responsive AVIF/WebP or other suitable formats, lazy-load below-fold images and subset fonts where licensing permits. Avoid large automatic background video downloads, unnecessary third-party scripts and layout shift.
- Proposed performance targets: LCP at most 2.5 s, CLS at most 0.1 and INP at most 200 ms under representative conditions. Treat these as targets, not guaranteed real-world measurements. Report local lab results and test context; field INP may require real usage data.
- Create descriptive title and description, Open Graph/social image, favicon, correct document language and canonical URL after the domain is confirmed. Use Nuxt's `useSeoMeta` or equivalent supported configuration. Do not invent a public domain, structured ratings or app-store links. Make nonpublic previews non-indexable using appropriate access controls and metadata; `noindex` is not a security boundary.
- Collect no personal data and include no analytics by default. If a signup or tracking is approved later, document the consent/data-handling decisions and test the actual flow.

## 14. Engineering and GitHub requirements

The site should be simple to maintain. The repository is separate from `Zarin-limited/gofleeks`; read that repository only as authorized for product context. Do not change it or the unrelated public repository.

Use a feature branch such as `feat/prelaunch-website` from the latest `main`. Keep `README.md` clear and include a short orientation for Claude and future contributors. Add relevant `.gitignore` entries and never commit credentials, raw confidential contracts or unlicensed media.

Provide actual scripts for install, dev, lint, typecheck, build, generate, preview and e2e testing as appropriate. Typical checks after implementation are:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm generate
pnpm test:e2e
```

Use the installed Nuxt version's documented static output location (normally `.output/public` for modern Nuxt). Verify that output by serving it over HTTP; do not claim the development server alone proves production readiness. Configure minimal GitHub Actions to execute the real project scripts using a pinned toolchain and read-only permissions. No placeholder tests, fake successful jobs or paid CI activation.

Only deploy the approved static output after the owner confirms the domain, hosting target and launch decision. No need to provision a backend server for this site. Do not purchase services or configure DNS on your own.

## 15. Acceptance checklist

### Creative approval

- [ ] Research includes actual, traceable references and limitations.
- [ ] Three complete, substantially different desktop/mobile concepts are presented.
- [ ] Owner approves the selected direction and relevant brand assets/copy.
- [ ] Five official terms are accurate and contextually explained.
- [ ] No inaccurate V1 capability promises or invented live product evidence.

### Implementation approval

- [ ] One complete responsive Nuxt website faithfully reflects the approved design.
- [ ] All navigation, links and approved CTAs work; no fake signup or placeholder destinations.
- [ ] Rendered desktop/mobile screenshots reviewed and a refinement pass documented.
- [ ] Reduced-motion, keyboard, touch, contrast and responsive behavior checked.
- [ ] Production build and static generation work; generated output is tested.
- [ ] No broken images, console errors, overflow or significant avoidable layout shift in tested viewports.
- [ ] Correct SEO metadata, favicon, share image and approved launch status.
- [ ] Assets and font rights recorded, no credentials or private product documentation exposed.
- [ ] Actual test commands/results, limitations, preview instructions and PR link supplied.
- [ ] No merge, paid services or public deployment without approval.

## 16. Reporting format

At the end of creative exploration, report the research matrix, three concepts with visual previews, recommendation and unresolved decisions. Stop for selection.

At the end of implementation, provide the repository/branch/PR, approved concept summary, screenshots, changed files, actual checks with outcomes, known limitations and the preview command. Do not invent a test result, claim a visual quality score without a defined evaluation, or claim that a service is deployed when it is not.

## 17. First instruction to Claude

> Read this entire brief and the authorized product context. Begin with real visual research and three distinct interactive design directions for the one-page Gofleeks pre-launch website. Use the official vocabulary exactly. Make the creative work exceptional on both desktop and mobile. Do not begin the final Nuxt implementation until I approve one concept. When approved, implement the selected direction in the existing private `Zarin-limited/gofleeks-website` repository, using Nuxt and Vue, and verify the actual rendered site rather than relying on code alone.

---

**Source distinction:** The product concept and five brand terms come from the project owner/developer-provided requirements. Design directions, site structure, tools, performance targets and workflow are proposed implementation decisions. The Fleekers description includes capabilities beyond what is explicitly confirmed in the initial technical specification; confirm their launch availability before making public claims.
