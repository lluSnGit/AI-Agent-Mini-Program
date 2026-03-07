# Homepage Card Drag-Sort Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove homepage section restrictions, store homepage cards as one ordered list, and let the Electron admin reorder cards by drag-and-drop while keeping desktop apply and mini-program refresh behavior consistent.

**Architecture:** Flatten homepage config from `sections[]` to `cards[]` at the schema boundary, but keep a compatibility normalizer so old saved versions still load. Because `ops-admin-web` currently exists only as a runtime bundle in this checkout, replace the current entry-page runtime with a maintained static admin runtime (`index.html` + plain JS helpers) instead of patching the hashed bundle in place. Keep the mini-program local-first flow, but make its page-data helper and homepage template consume one unified ordered card list.

**Tech Stack:** NestJS config service, TypeScript schema validation with Zod, Electron desktop runtime, plain browser JavaScript admin runtime, Node.js `node:test`, WeChat mini-program TypeScript/WXML

---

### Task 1: Add schema compatibility coverage and flatten the backend config model

**Files:**
- Modify: `ops-config-api/src/config/schemas/homepage-config.types.ts`
- Modify: `ops-config-api/src/config/schemas/homepage-config.schema.ts`
- Modify: `ops-config-api/src/config/schemas/default-homepage-config.ts`
- Create: `ops-config-api/tests/homepage-config.schema.test.js`

**Step 1: Write the failing test**

Create `ops-config-api/tests/homepage-config.schema.test.js` with two contract checks against the built schema module:

```js
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateAndNormalizeHomepageConfig
} = require("../dist/config/schemas/homepage-config.schema.js");

test("normalizes legacy sections into one ordered cards list", () => {
  const normalized = validateAndNormalizeHomepageConfig({
    schemaVersion: "1.0.0",
    configVersion: "legacy",
    updatedAt: "2026-03-07T00:00:00.000Z",
    theme: { /* valid theme */ },
    header: { title: "T", subtitle: "S" },
    sections: [
      { id: "imageVideoServices", cards: [{ id: "b", sort: 2, enabled: true, title: "B", description: "B", imageUrl: "https://example.com/b.png" }] },
      { id: "aiServices", cards: [{ id: "a", sort: 1, enabled: true, title: "A", description: "A", imageUrl: "https://example.com/a.png" }] }
    ],
    serviceButton: { enabled: true, text: "客服", route: "/pages/customer-service/customer-service" },
    footer: { brandName: "B", brandDesc: "D", groups: [], copyright: "C" },
    share: { appMessageTitle: "A", timelineTitle: "B", imageUrl: "https://example.com/share.png" }
  });

  assert.deepEqual(normalized.cards.map((card) => card.id), ["b", "a"]);
  assert.equal("sections" in normalized, false);
});

test("accepts the new flat cards shape unchanged except for ordering", () => {
  const normalized = validateAndNormalizeHomepageConfig({
    schemaVersion: "1.0.0",
    configVersion: "flat",
    updatedAt: "2026-03-07T00:00:00.000Z",
    theme: { /* valid theme */ },
    header: { title: "T", subtitle: "S" },
    cards: [
      { id: "z", sort: 9, enabled: true, title: "Z", description: "Z", imageUrl: "https://example.com/z.png" },
      { id: "a", sort: 1, enabled: true, title: "A", description: "A", imageUrl: "https://example.com/a.png" }
    ],
    serviceButton: { enabled: true, text: "客服", route: "/pages/customer-service/customer-service" },
    footer: { brandName: "B", brandDesc: "D", groups: [], copyright: "C" },
    share: { appMessageTitle: "A", timelineTitle: "B", imageUrl: "https://example.com/share.png" }
  });

  assert.deepEqual(normalized.cards.map((card) => card.id), ["a", "z"]);
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd ops-config-api
npm.cmd run build
node --test tests/homepage-config.schema.test.js
```

Expected: FAIL because the current schema requires `sections`, rejects `cards`, and returns `sections` instead of a flat `cards` list.

**Step 3: Write minimal implementation**

Update the config model so the built schema accepts either shape on input and emits one flat shape:

```ts
export type LegacyHomePageConfigV1 = Omit<HomePageConfigV1, "cards"> & {
  sections: Array<{
    id: "imageVideoServices" | "aiServices"
    cards: HomePageCard[]
  }>
}

export type HomePageConfigV1 = {
  schemaVersion: "1.0.0"
  configVersion: string
  updatedAt: string
  theme: { /* existing theme fields */ }
  header: { title: string; subtitle: string }
  cards: HomePageCard[]
  serviceButton: { enabled: boolean; text: string; route: string }
  footer: { /* existing footer fields */ }
  share: { /* existing share fields */ }
}
```

In `homepage-config.schema.ts`:

- keep `cardSchema`
- add a legacy `sections` input schema
- add a normalizer that flattens sections in section order, then by `sort`
- keep stored output limited to the flat `cards` shape

In `default-homepage-config.ts`:

- replace `sections` with one ordered `cards` array
- preserve current card metadata and order

**Step 4: Run test to verify it passes**

Run:

```bash
cd ops-config-api
npm.cmd run build
node --test tests/homepage-config.schema.test.js
```

Expected: PASS. The legacy fixture flattens correctly and the flat fixture remains stable.

**Step 5: Commit**

```bash
git add ops-config-api/src/config/schemas/homepage-config.types.ts ops-config-api/src/config/schemas/homepage-config.schema.ts ops-config-api/src/config/schemas/default-homepage-config.ts ops-config-api/tests/homepage-config.schema.test.js
git commit -m "feat: flatten homepage config cards"
```

### Task 2: Update desktop apply output to emit the flat homepage cards contract

**Files:**
- Modify: `desktop-app/services/project-sync.js`
- Modify: `desktop-app/tests/project-sync.test.js`
- Modify: `AI智能体/miniprogram/utils/homepage-config.js`

**Step 1: Write the failing test**

Extend `desktop-app/tests/project-sync.test.js` so the generated local config contract expects `cards` and rejects the old `sections` shape:

```js
assert.match(generatedConfig, /"cards"/);
assert.doesNotMatch(generatedConfig, /"sections"/);

const parsed = require(generatedConfigFile).LOCAL_HOMEPAGE_CONFIG;
assert.deepEqual(
  parsed.cards.map((card) => card.id),
  ["card-1"]
);
```

Also add a legacy input case proving `applyConfigToProject(...)` can still receive a `sections` payload and emits a flat `cards` module for the mini-program.

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
npm.cmd test
```

Expected: FAIL because `project-sync.js` currently serializes whatever shape it receives and existing fixtures still write `sections`.

**Step 3: Write minimal implementation**

In `desktop-app/services/project-sync.js`:

- add a `normalizeHomepageConfigForProject(config)` helper
- flatten legacy `sections` input into one ordered `cards` array
- always render the generated `homepage-config.js` module in the flat shape
- keep `homepage-header.ts` generation intact if still needed by other callers

Use a helper shape like:

```js
function normalizeHomepageCards(config) {
  if (Array.isArray(config?.cards)) {
    return [...config.cards].sort((left, right) => left.sort - right.sort);
  }

  if (Array.isArray(config?.sections)) {
    return config.sections.flatMap((section) =>
      Array.isArray(section?.cards)
        ? [...section.cards].sort((left, right) => left.sort - right.sort)
        : []
    );
  }

  return [];
}
```

Update `AI智能体/miniprogram/utils/homepage-config.js` baseline data so the checked-in fallback config also uses `cards`.

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
npm.cmd test
```

Expected: PASS. Generated local config contains `cards`, not `sections`, and rollback behavior remains green.

**Step 5: Commit**

```bash
git add desktop-app/services/project-sync.js desktop-app/tests/project-sync.test.js AI智能体/miniprogram/utils/homepage-config.js
git commit -m "feat: sync flat homepage card config"
```

### Task 3: Rewire mini-program homepage data and template to a single card list

**Files:**
- Modify: `AI智能体/miniprogram/utils/homepage-page-data.js`
- Modify: `AI智能体/miniprogram/pages/index/index.ts`
- Modify: `AI智能体/miniprogram/pages/index/index.wxml`
- Modify: `desktop-app/tests/homepage-page-data.test.js`
- Modify: `desktop-app/tests/homepage-component-contract.test.js`

**Step 1: Write the failing test**

Change `desktop-app/tests/homepage-page-data.test.js` so it expects one `cards` array instead of `imageVideoServices` and `aiServices`:

```js
assert.deepEqual(
  pageData.cards.map((item) => item.id),
  ["enabled-card", "ai-card-a", "ai-card-b"]
);
assert.equal("imageVideoServices" in pageData, false);
assert.equal("aiServices" in pageData, false);
```

Add a template contract in `desktop-app/tests/homepage-component-contract.test.js`:

```js
assert.match(indexWxml, /wx:for=\"{{cards}}\"/);
assert.doesNotMatch(indexWxml, /imageVideoServices/);
assert.doesNotMatch(indexWxml, /aiServices/);
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
npm.cmd test
```

Expected: FAIL because `homepage-page-data.js` still splits by section id and `index.wxml` still renders two fixed section blocks.

**Step 3: Write minimal implementation**

In `AI智能体/miniprogram/utils/homepage-page-data.js`:

- replace `getSectionCards(...)` with `getCards(...)`
- normalize from `config.cards`, with a fallback to flatten `config.sections` for safety
- return one ordered `cards` array

In `AI智能体/miniprogram/pages/index/index.ts`:

- keep local-first loading
- remove any references to section-specific page data keys
- leave tap/share logic unchanged except for using the new `cards` collection in `data`

In `AI智能体/miniprogram/pages/index/index.wxml`:

- replace the two section wrappers with one `card-grid`

```xml
<view class="card-grid grid-4">
  <service-card
    wx:for="{{cards}}"
    wx:key="id"
    title="{{item.title}}"
    description="{{item.description}}"
    image="{{item.image}}"
    data-item="{{item}}"
    bindtap="onServiceTap"
  />
</view>
```

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
npm.cmd test
```

Expected: PASS. Page-data tests and template contract tests now use the unified card list.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/utils/homepage-page-data.js AI智能体/miniprogram/pages/index/index.ts AI智能体/miniprogram/pages/index/index.wxml desktop-app/tests/homepage-page-data.test.js desktop-app/tests/homepage-component-contract.test.js
git commit -m "feat: render homepage cards as one list"
```

### Task 4: Create admin runtime helpers for flattening, drag moves, and publish payloads

**Files:**
- Create: `ops-admin-web/dist/admin-runtime-helpers.js`
- Modify: `desktop-app/tests/admin-runtime.test.js`

**Step 1: Write the failing test**

Expand `desktop-app/tests/admin-runtime.test.js` to import helper functions and assert the core state transitions without a browser:

```js
const {
  normalizeHomepageConfigForAdmin,
  moveCard,
  buildPublishConfig
} = require("../../ops-admin-web/dist/admin-runtime-helpers.js");

test("normalizeHomepageConfigForAdmin flattens legacy sections", () => {
  const state = normalizeHomepageConfigForAdmin({ sections: [/* legacy fixture */] });
  assert.deepEqual(state.cards.map((card) => card.id), ["text-to-image", "customer-service"]);
});

test("moveCard reorders cards and rewrites sort values sequentially", () => {
  const reordered = moveCard([{ id: "a", sort: 1 }, { id: "b", sort: 2 }], 1, 0);
  assert.deepEqual(reordered.map((card) => [card.id, card.sort]), [["b", 1], ["a", 2]]);
});

test("buildPublishConfig emits flat cards and never sections", () => {
  const payload = buildPublishConfig({ cards: [{ id: "a", sort: 99 }] });
  assert.equal("sections" in payload, false);
  assert.deepEqual(payload.cards.map((card) => card.sort), [1]);
});
```

Keep the existing relative-asset-path assertion in the same file.

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
npm.cmd test
```

Expected: FAIL because `admin-runtime-helpers.js` does not exist yet.

**Step 3: Write minimal implementation**

Create `ops-admin-web/dist/admin-runtime-helpers.js` with browser-safe pure helpers:

```js
function rewriteSort(cards) {
  return cards.map((card, index) => ({ ...card, sort: index + 1 }));
}

function moveCard(cards, fromIndex, toIndex) {
  const next = [...cards];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return rewriteSort(next);
}
```

Also implement:

- `normalizeHomepageConfigForAdmin(rawConfig)` to flatten `sections` or accept `cards`
- `buildPublishConfig(formState)` to emit the flat shape with sequential `sort`

Export with `module.exports` so the Node test runner and browser runtime can both consume the file.

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
npm.cmd test
```

Expected: PASS. The helper contract tests go green and the prior relative-asset check still passes.

**Step 5: Commit**

```bash
git add ops-admin-web/dist/admin-runtime-helpers.js desktop-app/tests/admin-runtime.test.js
git commit -m "test: cover homepage admin drag helpers"
```

### Task 5: Replace the admin runtime page with a maintained single-list drag editor

**Files:**
- Modify: `ops-admin-web/dist/index.html`
- Create: `ops-admin-web/dist/admin-runtime.js`
- Create: `ops-admin-web/dist/admin-runtime.css`
- Modify: `desktop-app/tests/admin-window-smoke.js`

**Step 1: Write the failing smoke contract**

Update `desktop-app/tests/admin-window-smoke.js` so the page snapshot requires the new runtime markers:

```js
const snapshot = await window.webContents.executeJavaScript(`
  (() => {
    const list = document.querySelector('[data-testid="homepage-card-list"]');
    return {
      hasCardList: Boolean(list),
      cardCount: list ? list.querySelectorAll('[data-card-id]').length : 0,
      hasLegacySectionTitle: document.body.innerText.includes('AI图片与视频板块')
        || document.body.innerText.includes('AI应用板块')
    };
  })()
`, true);

const ok =
  loadErrors.length === 0 &&
  consoleErrors.length === 0 &&
  snapshot.hasCardList &&
  snapshot.cardCount > 0 &&
  !snapshot.hasLegacySectionTitle;
```

**Step 2: Run test to verify it fails**

Run:

```bash
cd desktop-app
npm.cmd test
electron.exe tests/admin-window-smoke.js
```

Expected:

- `npm.cmd test` may still pass, because this is a smoke-only behavior change.
- `electron.exe tests/admin-window-smoke.js` FAILS because the current bundled admin does not expose the new card-list markers and still renders fixed section titles.

**Step 3: Write minimal implementation**

Replace the dist entry page with a maintained runtime:

In `ops-admin-web/dist/index.html`:

- load `./admin-runtime.css`
- load `./admin-runtime.js` as the only app entry

```html
<link rel="stylesheet" href="./admin-runtime.css" />
<script type="module" src="./admin-runtime.js"></script>
```

In `ops-admin-web/dist/admin-runtime.js`:

- fetch current config and versions from the existing backend endpoints
- use `normalizeHomepageConfigForAdmin(...)` from `admin-runtime-helpers.js`
- render one editable card list into `#root`
- mark the list with `data-testid="homepage-card-list"`
- mark each row with `data-card-id="<id>"`
- implement HTML5 drag start / drag over / drop handlers that call `moveCard(...)`
- publish with `buildPublishConfig(...)`

In `ops-admin-web/dist/admin-runtime.css`:

- style a single-column editor shell
- add visible drag handles and drag placeholder states
- keep layout readable under Electron desktop widths

**Step 4: Run test to verify it passes**

Run:

```bash
cd desktop-app
npm.cmd test
electron.exe tests/admin-window-smoke.js
```

Expected:

- `npm.cmd test` PASS
- smoke output file `desktop-app/.tmp-admin-window-smoke.json` shows:

```json
{
  "ok": true,
  "snapshot": {
    "hasCardList": true,
    "cardCount": 1
  }
}
```

**Step 5: Commit**

```bash
git add ops-admin-web/dist/index.html ops-admin-web/dist/admin-runtime.js ops-admin-web/dist/admin-runtime.css desktop-app/tests/admin-window-smoke.js
git commit -m "feat: add draggable homepage card admin"
```

### Task 6: Run full regression verification and rebuild the backend dist

**Files:**
- Modify: `ops-config-api/dist/config/schemas/homepage-config.types.js`
- Modify: `ops-config-api/dist/config/schemas/homepage-config.schema.js`
- Modify: `ops-config-api/dist/config/schemas/default-homepage-config.js`
- Modify: `ops-config-api/dist/**` (build output as needed)

**Step 1: Write the failing verification checklist**

Before the final build, record the commands that must all pass:

```txt
1. cd ops-config-api && npm.cmd run build
2. cd ops-config-api && node --test tests/homepage-config.schema.test.js
3. cd desktop-app && npm.cmd test
4. cd desktop-app && electron.exe tests/admin-window-smoke.js
```

Treat any failure as a release blocker for this feature.

**Step 2: Run verification to see remaining failures**

Run the four commands above in order.

Expected: If any layer still references `sections`, at least one command fails or the smoke JSON reports `ok: false`.

**Step 3: Finish the minimal fixes**

Address only the remaining references needed to make the full stack consistent:

- remove stale `sections` assumptions from generated config or runtime helpers
- rebuild `ops-config-api/dist` from updated source
- keep the smoke script and tests aligned with the single-list card model

**Step 4: Run verification to completion**

Run the same four commands again.

Expected:

- backend build PASS
- backend schema test PASS
- desktop-app tests PASS
- Electron smoke PASS

**Step 5: Commit**

```bash
git add ops-config-api/dist desktop-app/tests/admin-window-smoke.js
git commit -m "test: verify homepage drag-sort runtime"
```
