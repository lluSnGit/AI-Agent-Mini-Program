# GEO and Market Insight Agents Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add two new homepage cards and rebuild `GEO智能体` and `市场洞察分析智能体` as native mini-program pages with HTML-matched layout, styling, and interactions.

**Architecture:** Keep homepage card insertion config-driven through `AI智能体/miniprogram/utils/homepage-config.js`, then implement each new agent as its own page-local `json/ts/wxml/wxss` set. Use page-local state for modals, tabs, and toasts instead of shared abstractions so each page can mirror its source HTML with minimal compromise.

**Tech Stack:** WeChat mini-program TypeScript/WXML/WXSS, local homepage config JS, Node.js `node:test` contract tests in `desktop-app/tests`

---

### Task 1: Add a failing contract test for the new homepage cards and routes

**Files:**
- Create: `desktop-app/tests/agent-pages-contract.test.js`

**Step 1: Write the failing test**

Create `desktop-app/tests/agent-pages-contract.test.js` to assert the repo exposes the new card entries and page routes:

```js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const homepageConfigPath = path.resolve(__dirname, "..", "..", "AI智能体", "miniprogram", "utils", "homepage-config.js");
const appJsonPath = path.resolve(__dirname, "..", "..", "AI智能体", "miniprogram", "app.json");

test("homepage config exposes GEO and market insight cards", async () => {
  delete require.cache[homepageConfigPath];
  const { LOCAL_HOMEPAGE_CONFIG } = require(homepageConfigPath);

  const geo = LOCAL_HOMEPAGE_CONFIG.cards.find((item) => item.id === "geo-agent");
  const market = LOCAL_HOMEPAGE_CONFIG.cards.find((item) => item.id === "market-insight-agent");

  assert.ok(geo);
  assert.equal(geo.route, "/pages/geo-agent/geo-agent");
  assert.match(geo.imageUrl, /GEO智能体\.jpeg/);

  assert.ok(market);
  assert.equal(market.route, "/pages/market-insight-agent/market-insight-agent");
  assert.match(market.imageUrl, /市场洞察分析智能体\.jpg/);
});

test("app.json registers GEO and market insight routes", async () => {
  const appJson = JSON.parse(await fs.readFile(appJsonPath, "utf8"));
  assert.ok(appJson.pages.includes("pages/geo-agent/geo-agent"));
  assert.ok(appJson.pages.includes("pages/market-insight-agent/market-insight-agent"));
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: FAIL because the homepage config and `app.json` do not yet contain the new cards or routes.

**Step 3: Write minimal implementation**

Do not implement page content yet. Only add:

- two card entries in `AI智能体/miniprogram/utils/homepage-config.js`
- two routes in `AI智能体/miniprogram/app.json`

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: PASS.

**Step 5: Commit**

```bash
git add desktop-app/tests/agent-pages-contract.test.js AI智能体/miniprogram/utils/homepage-config.js AI智能体/miniprogram/app.json
git commit -m "feat: add geo and market agent homepage entries"
```

### Task 2: Add a failing contract test for the two new native pages

**Files:**
- Modify: `desktop-app/tests/agent-pages-contract.test.js`

**Step 1: Write the failing test**

Extend `desktop-app/tests/agent-pages-contract.test.js` with page file existence and interaction marker checks:

```js
const geoPageDir = path.resolve(__dirname, "..", "..", "AI智能体", "miniprogram", "pages", "geo-agent");
const marketPageDir = path.resolve(__dirname, "..", "..", "AI智能体", "miniprogram", "pages", "market-insight-agent");

test("geo and market insight page files exist with native interaction hooks", async () => {
  const geoTsPath = path.join(geoPageDir, "geo-agent.ts");
  const geoWxmlPath = path.join(geoPageDir, "geo-agent.wxml");
  const geoWxssPath = path.join(geoPageDir, "geo-agent.wxss");
  const marketTsPath = path.join(marketPageDir, "market-insight-agent.ts");
  const marketWxmlPath = path.join(marketPageDir, "market-insight-agent.wxml");
  const marketWxssPath = path.join(marketPageDir, "market-insight-agent.wxss");

  const [geoTs, geoWxml, geoWxss, marketTs, marketWxml, marketWxss] = await Promise.all([
    fs.readFile(geoTsPath, "utf8"),
    fs.readFile(geoWxmlPath, "utf8"),
    fs.readFile(geoWxssPath, "utf8"),
    fs.readFile(marketTsPath, "utf8"),
    fs.readFile(marketWxmlPath, "utf8"),
    fs.readFile(marketWxssPath, "utf8")
  ]);

  assert.match(geoTs, /openPayment/);
  assert.match(geoTs, /selectPaymentMethod/);
  assert.match(geoTs, /confirmPay/);
  assert.match(geoWxml, /payment-modal/);
  assert.match(geoWxss, /bottom-bar/);

  assert.match(marketTs, /switchPainTab/);
  assert.match(marketTs, /showOrderModal/);
  assert.match(marketTs, /submitOrder/);
  assert.match(marketWxml, /success-toast/);
  assert.match(marketWxss, /text-gradient/);
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: FAIL because the page files do not exist yet.

**Step 3: Write minimal implementation**

Create the two page directories and their `json/ts/wxml/wxss` files with the minimum state, structure, and style hooks needed to satisfy the contract.

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: PASS.

**Step 5: Commit**

```bash
git add desktop-app/tests/agent-pages-contract.test.js AI智能体/miniprogram/pages/geo-agent AI智能体/miniprogram/pages/market-insight-agent
git commit -m "feat: scaffold geo and market agent pages"
```

### Task 3: Rebuild the GEO page structure and styling to match the source HTML

**Files:**
- Modify: `AI智能体/miniprogram/pages/geo-agent/geo-agent.json`
- Modify: `AI智能体/miniprogram/pages/geo-agent/geo-agent.ts`
- Modify: `AI智能体/miniprogram/pages/geo-agent/geo-agent.wxml`
- Modify: `AI智能体/miniprogram/pages/geo-agent/geo-agent.wxss`

**Step 1: Write the failing test**

Extend the GEO assertions in `desktop-app/tests/agent-pages-contract.test.js` to require HTML-parity markers:

```js
assert.match(geoWxml, /SEO vs GEO|为什么 GEO 比 SEO 更紧迫/);
assert.match(geoWxml, /payment-option/);
assert.match(geoWxml, /qr-modal/);
assert.match(geoWxss, /card-white/);
assert.match(geoWxss, /price-highlight/);
assert.match(geoWxss, /solution-highlight|compare-card/);
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: FAIL until the page contains the matching structure and class hooks.

**Step 3: Write minimal implementation**

In `geo-agent.ts`:

- add data arrays for comparison cards and feature cards
- add modal state and payment method state
- implement `openPayment`, `closePayment`, `selectPaymentMethod`, `confirmPay`, `closeQr`, `preventTap`, `preventTouchMove`, `onShareAppMessage`, `onShareTimeline`

In `geo-agent.wxml`:

- mirror the HTML section order
- keep fixed bottom action area
- add payment modal and QR modal

In `geo-agent.wxss`:

- port the HTML page-local classes and gradients
- preserve white-card, purple CTA, bottom-bar, modal, and selected payment styles

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: PASS for GEO assertions.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/pages/geo-agent desktop-app/tests/agent-pages-contract.test.js
git commit -m "feat: rebuild geo agent page"
```

### Task 4: Rebuild the market insight page structure and styling to match the source HTML

**Files:**
- Modify: `AI智能体/miniprogram/pages/market-insight-agent/market-insight-agent.json`
- Modify: `AI智能体/miniprogram/pages/market-insight-agent/market-insight-agent.ts`
- Modify: `AI智能体/miniprogram/pages/market-insight-agent/market-insight-agent.wxml`
- Modify: `AI智能体/miniprogram/pages/market-insight-agent/market-insight-agent.wxss`

**Step 1: Write the failing test**

Extend the market assertions in `desktop-app/tests/agent-pages-contract.test.js`:

```js
assert.match(marketWxml, /switchPainTab|data-tab=/);
assert.match(marketWxml, /order-modal/);
assert.match(marketWxml, /success-toast/);
assert.match(marketWxss, /glass-strong/);
assert.match(marketWxss, /price-tag/);
assert.match(marketWxss, /tab-content/);
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: FAIL until the market page contains the required structure and classes.

**Step 3: Write minimal implementation**

In `market-insight-agent.ts`:

- add data arrays for features, tab content, scenarios, and delivery standards
- add `activePainTab`, `showOrderModal`, `showSuccessToast`, and form fields
- implement `switchPainTab`, `openOrderModal`, `hideOrderModal`, `handleInput`, `submitOrder`, and share methods

In `market-insight-agent.wxml`:

- mirror the HTML section order
- implement the two-state pain tab area
- implement order modal and success toast

In `market-insight-agent.wxss`:

- port glass cards, hero spacing, text gradients, progress bars, tab states, and modal/toast styling

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js
```

Expected: PASS for market page assertions.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/pages/market-insight-agent desktop-app/tests/agent-pages-contract.test.js
git commit -m "feat: rebuild market insight agent page"
```

### Task 5: Run focused verification and static integrity checks

**Files:**
- Verify only; no new files required

**Step 1: Run the focused test suite**

Run:

```bash
cd desktop-app
node --test tests/agent-pages-contract.test.js tests/homepage-page-data.test.js tests/homepage-component-contract.test.js
```

Expected: PASS.

**Step 2: Run static repo checks**

Run:

```bash
git diff --check
rg -n "geo-agent|market-insight-agent|GEO智能体\\.jpeg|市场洞察分析智能体\\.jpg" AI智能体/miniprogram
```

Expected: no diff formatting errors, and matches for both routes and image URLs.

**Step 3: Manual verification checklist**

Check in WeChat DevTools:

- homepage shows both new cards
- each card opens the correct page
- GEO page payment modal, payment method switch, QR modal, and mask-close behavior work
- market page tab switching, order modal, success toast, and mask-close behavior work
- hero, cards, spacing, gradients, and fixed areas visually match the source HTML

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add geo and market insight native agent pages"
```
