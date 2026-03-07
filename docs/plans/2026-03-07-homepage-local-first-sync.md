# Homepage Local-First Sync Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the mini-program homepage honor desktop-applied local config after refresh by using local synced config as the primary source of truth.

**Architecture:** Generate a complete homepage config module from `desktop-app`, then rewire the mini-program homepage and related components to consume that generated local module instead of hardcoded page data or forced remote overrides. Keep remote loading non-authoritative so refreshes no longer revert the applied config.

**Tech Stack:** Electron desktop runtime, Node.js file generation, WeChat mini-program TypeScript/WXML components, Node test runner

---

### Task 1: Lock down the desktop sync output contract

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\desktop-app\tests\project-sync.test.js`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\desktop-app\services\project-sync.js`

**Step 1: Write the failing test**

Extend `desktop-app/tests/project-sync.test.js` so it asserts that `applyConfigToProject(...)` writes a generated local homepage config module containing:

- `header`
- `sections`
- `serviceButton`
- `footer`
- `share`

Also assert rollback restores or removes that generated module.

**Step 2: Run test to verify it fails**

Run: `npm.cmd test`
Expected: `project-sync` test fails because the generated module does not exist or lacks the asserted fields.

**Step 3: Write minimal implementation**

In `desktop-app/services/project-sync.js`:

- Add a generator for a TypeScript config module, for example `miniprogram/utils/homepage-config.ts`.
- Keep `homepage-header.ts` only if still needed for compatibility; otherwise consolidate callers onto the new config module.
- Stop writing config to an unused JSON target unless the mini-program runtime actually consumes it.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test`
Expected: new sync-output assertions pass and existing rollback assertions remain green.

**Step 5: Commit**

```bash
git add desktop-app/tests/project-sync.test.js desktop-app/services/project-sync.js
git commit -m "feat: generate local homepage config module"
```

### Task 2: Add a mini-program config normalization layer

**Files:**
- Create: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\utils\homepage-config.ts`
- Create: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\utils\homepage-page-data.ts`
- Test: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\desktop-app\tests\homepage-page-data.test.js`

**Step 1: Write the failing test**

Add a Node-based test that imports a pure helper from `homepage-page-data.ts` and asserts it converts a homepage config payload into page data:

- `headerTitle`
- `headerSubtitle`
- filtered/sorted `imageVideoServices`
- filtered/sorted `aiServices`
- `serviceButton`
- `footer`
- `share`

Also cover missing/invalid config by falling back to defaults.

**Step 2: Run test to verify it fails**

Run: `npm.cmd test`
Expected: fail because the helper/module does not yet exist.

**Step 3: Write minimal implementation**

Implement a pure transformer that:

- imports the generated local config module
- validates the expected homepage shape defensively
- splits sections by `id`
- filters disabled cards
- sorts cards by `sort`
- provides page-safe defaults

**Step 4: Run test to verify it passes**

Run: `npm.cmd test`
Expected: transformer test passes.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/utils/homepage-config.ts AI智能体/miniprogram/utils/homepage-page-data.ts desktop-app/tests/homepage-page-data.test.js
git commit -m "feat: normalize homepage config for mini program"
```

### Task 3: Rewire the homepage page to local-first data

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\pages\index\index.ts`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\pages\index\index.wxml`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\utils\homepage-header-remote.ts`

**Step 1: Write the failing test**

Use the transformer test or add a focused regression case that proves refreshing the page does not overwrite local values with remote data by default.

**Step 2: Run test to verify it fails**

Run: `npm.cmd test`
Expected: fail because `index.ts` still calls remote refresh in `onShow` and still uses hardcoded arrays/share strings.

**Step 3: Write minimal implementation**

In `pages/index/index.ts`:

- import the local-first page-data helper
- initialize page `data` from the helper instead of hardcoded arrays
- remove or gate the forced `loadHomepageHeader({ forceRefresh: true })` path
- make `onServiceBtnTap`, `onShareAppMessage`, and `onShareTimeline` read from local page data

In `pages/index/index.wxml`:

- keep card rendering but bind to derived arrays
- pass footer and customer-service settings into components or bind conditionally as needed

In `homepage-header-remote.ts`:

- stop being authoritative for normal page refresh
- if retained, make it explicit fallback-only behavior

**Step 4: Run test to verify it passes**

Run: `npm.cmd test`
Expected: local-first regression passes and prior tests stay green.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/pages/index/index.ts AI智能体/miniprogram/pages/index/index.wxml AI智能体/miniprogram/utils/homepage-header-remote.ts
git commit -m "feat: make homepage use local-first config"
```

### Task 4: Make footer and floating customer service configurable

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\components\footer\footer.ts`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\components\footer\footer.wxml`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\components\floating-cs\floating-cs.ts`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\components\floating-cs\floating-cs.wxml`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\AI智能体\miniprogram\pages\index\index.wxml`

**Step 1: Write the failing test**

Add or extend a transformer-driven regression check that expects footer groups and service button properties to appear in the page/component contract.

**Step 2: Run test to verify it fails**

Run: `npm.cmd test`
Expected: fail because footer and floating customer-service components are currently hardcoded.

**Step 3: Write minimal implementation**

- Add component `properties` for footer payload and service-button payload.
- Render footer text/groups from properties.
- Make floating customer-service button hide when disabled and navigate using configured route.
- Update homepage WXML to pass the derived values into the components.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test`
Expected: component contract assertions pass and homepage page data stays consistent.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/components/footer/footer.ts AI智能体/miniprogram/components/footer/footer.wxml AI智能体/miniprogram/components/floating-cs/floating-cs.ts AI智能体/miniprogram/components/floating-cs/floating-cs.wxml AI智能体/miniprogram/pages/index/index.wxml
git commit -m "feat: drive homepage components from synced config"
```

### Task 5: Verify end-to-end desktop apply behavior

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\desktop-app\tests\admin-window-smoke.js`
- Test: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\desktop-app\tests\project-sync.test.js`
- Test: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\desktop-app\tests\homepage-page-data.test.js`

**Step 1: Write the failing test**

Add one end-to-end oriented assertion path that:

- fetches a sample homepage config
- applies it into a temp mini-program workspace
- verifies the generated local config module contains the applied values used by the homepage transformer

**Step 2: Run test to verify it fails**

Run: `npm.cmd test`
Expected: fail until the transformer and sync output align.

**Step 3: Write minimal implementation**

- Reuse existing helpers instead of adding a second config format.
- Keep the smoke check focused on the contract: apply -> generated module -> transformer output.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test`
Expected: all `desktop-app` tests pass.

Then run the Electron smoke check:

Run: `electron.exe desktop-app/tests/admin-window-smoke.js`
Expected: smoke output shows rendered root content and no load errors.

**Step 5: Commit**

```bash
git add desktop-app/tests/admin-window-smoke.js desktop-app/tests/project-sync.test.js desktop-app/tests/homepage-page-data.test.js
git commit -m "test: cover local-first homepage apply flow"
```
