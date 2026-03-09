# GEO and Market Insight Agents Design

**Problem**

The mini-program homepage currently exposes `OpenClaw 智能助手`, but it does not yet include dedicated cards and native pages for the two new HTML-based agents:

- `AI智能体/GEO智能体.html`
- `AI智能体/市场洞察分析智能体.html`

The requested behavior is stricter than “style parity”. Both agents must be added as standalone homepage cards and rebuilt as native mini-program pages with CSS/layout/interaction behavior matching the provided HTML as closely as mini-program primitives allow. The implementation standard is the same as the previously requested `openclaw-assistant`: native page, OSS cover image, and equivalent modal/tab/toast interactions.

**Decision**

Add two new standalone homepage cards and two new native mini-program pages:

- `pages/geo-agent/geo-agent`
- `pages/market-insight-agent/market-insight-agent`

Each page will be rebuilt directly from its source HTML rather than generalized into a shared template. This keeps the structure, spacing, color system, cards, fixed bottom action areas, and modal/tab interactions aligned with the HTML instead of forcing both pages into a common abstraction that would compromise 1:1 parity.

**Approach**

1. Extend homepage local config with two new cards and OSS cover URLs.
2. Register two new page routes in `app.json`.
3. Rebuild each HTML into a native page using page-local `wxml/wxss/ts`.
4. Preserve each HTML page’s interaction model:
   - `GEO智能体`: payment modal, payment method selection, QR modal, fixed bottom bar
   - `市场洞察分析智能体`: tab switching, order modal, success toast, hero/section reveal equivalents
5. Keep content organized as TypeScript data arrays rather than hard-coding large repeated blocks in WXML.

**Why This Approach**

- It matches the user’s requirement precisely: “像 openclaw assistant 一样” and “css 格式 1:1 还原”.
- It avoids over-abstracting two visually different pages into one configurable page component.
- It preserves native mini-program behavior, sharing, and routing instead of falling back to `web-view`.
- It keeps later pixel-tuning localized to each page’s own `wxss`.

**Scope**

In scope:

- homepage card entries for the two new agents
- two new native mini-program pages
- OSS cover images for homepage/share
- equivalent modal/tab/toast interactions from the source HTML
- page-local styling aimed at 1:1 parity with the provided HTML
- route registration and static contract verification

Out of scope:

- converting the source HTML into reusable shared components
- wiring real backend purchasing or payment APIs
- redesigning existing homepage layout beyond adding two cards
- altering the existing `openclaw-assistant` page beyond pattern reuse if needed

**Architecture**

The homepage remains config-driven through `AI智能体/miniprogram/utils/homepage-config.js`. Two new card records will be appended with explicit `route`, `sort`, and OSS `imageUrl` values. The homepage page-data helper already consumes config-driven cards, so no homepage rendering redesign is required.

Each agent page will be implemented as a self-contained mini-program page:

- `.json` for page-level component declarations or navigation behavior
- `.ts` for content arrays, modal state, tab state, share metadata, and event handlers
- `.wxml` for semantic block-by-block structure mirroring the source HTML
- `.wxss` for page-local gradients, white cards, shadows, borders, fixed bars, modal shells, and visual states

The design principle is “HTML block parity first, reuse second”. Shared components are avoided where they would alter page composition or CSS fidelity.

**Interaction Design**

`GEO智能体`

- Hero section with gradient heading and supporting copy
- Pain-point block, SEO vs GEO comparison, capability cards, price/action card
- Fixed bottom bar with phone CTA and purchase CTA
- Payment modal with selectable payment methods
- QR modal after confirmation
- Mask click closes open modal

`市场洞察分析智能体`

- Full-screen hero with scroll indicator
- Gradient purchase card
- Feature sections and application scenarios
- Pain-point comparison tab set with two content states
- Delivery standards section
- Order modal with form state
- Success toast shown after submit
- Mask click closes modal

**Mini-Program Fidelity Constraints**

Some browser-only affordances cannot be reproduced literally:

- `:hover`
- browser font rendering details
- `backdrop-filter` and some CSS animation timing
- DOM-driven intersection observers

These will be replaced with the closest mini-program equivalents:

- static visual states or pressed states
- equivalent gradients, borders, spacing, and shadow hierarchy
- data-driven class toggles for modals/tabs/toasts
- WXSS transitions where available

The layout, content order, visual hierarchy, color treatment, and interaction flow remain aligned to the source HTML.

**Testing Strategy**

Use the existing `desktop-app/tests` contract-test harness rather than inventing a new mini-program test framework.

- Add a homepage config contract test asserting the new card ids, routes, and OSS images exist.
- Add a page route / page file contract test asserting:
  - both routes are registered in `app.json`
  - each page file set exists
  - expected interaction hooks appear in the page sources
- Keep validation focused on integration contracts and source parity markers because full visual verification still requires WeChat DevTools preview.

**Risks**

- The source HTML is currently present as untracked local files, so the implementation must stay in the current workspace rather than switching to a clean worktree.
- Terminal encoding may display Chinese text garbled during inspection even when file contents are correct on disk.
- Final “1:1” acceptance still depends on local DevTools preview because this environment cannot run the WeChat renderer.
