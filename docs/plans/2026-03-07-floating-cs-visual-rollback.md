# Floating CS Visual Rollback Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restore the floating customer-service component to its earlier visual style and user-facing copy while preserving the current configuration-driven visibility and routing behavior.

**Architecture:** Limit the change to the `floating-cs` component chain. Keep the current `serviceButton` data contract intact in TypeScript, but swap the rendered icons and QR modal copy back to the earlier version, with `serviceButton.text` remaining an optional override for the first action label. Verify the rollback through existing homepage component contract tests rather than broader homepage or backend changes.

**Tech Stack:** WeChat mini-program component TS/WXML/WXSS, Node.js `node:test` contract tests in `desktop-app`

---

### Task 1: Lock the rollback behavior in component contract tests

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app\tests\homepage-component-contract.test.js`

**Step 1: Write the failing test**

Extend `desktop-app/tests/homepage-component-contract.test.js` so it asserts the floating customer-service component shows the restored visual copy while still keeping config hooks:

```js
assert.match(floatingCsWxml, /💬/);
assert.match(floatingCsWxml, /✕/);
assert.match(floatingCsWxml, /🤖/);
assert.match(floatingCsWxml, /📱/);
assert.match(floatingCsWxml, /扫码添加微信/);
assert.match(floatingCsWxml, /长按识别二维码添加好友/);
assert.match(floatingCsWxml, /serviceButton\\.text/);
assert.match(floatingCsTs, /serviceButton\\?\\.route/);
```

Keep the existing assertions that the homepage still passes `serviceButton` into the component.

**Step 2: Run test to verify it fails**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: FAIL because the current `floating-cs` copy uses the newer text/icons instead of the restored ones.

**Step 3: Write minimal implementation**

Do not change production code yet. Stop after the red test is confirmed.

**Step 4: Run test to verify it still fails for the expected reason**

Run the same command again if needed after adjusting the assertions.

Expected: FAIL specifically on the restored icon/copy expectations, not on missing files or unrelated homepage behavior.

**Step 5: Commit**

```bash
git add desktop-app/tests/homepage-component-contract.test.js
git commit -m "test: cover floating cs visual rollback"
```

### Task 2: Restore the old floating-cs markup and copy while keeping config-driven behavior

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\AI智能体\miniprogram\components\floating-cs\floating-cs.ts`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\AI智能体\miniprogram\components\floating-cs\floating-cs.wxml`

**Step 1: Write the failing test**

Use the failing contract test from Task 1 as the red state. Do not add another overlapping test.

**Step 2: Run test to verify it fails**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: FAIL on the old icon/text expectations.

**Step 3: Write minimal implementation**

In `floating-cs.ts`:

- keep `hidden`
- keep `serviceButton`
- keep `serviceButton.route` as the navigation target
- keep the fallback route to `/pages/customer-service/customer-service?openChat=1`

In `floating-cs.wxml`:

- restore:

```xml
<text class="toggle-icon">{{expanded ? '✕' : '💬'}}</text>
```

- restore the first action row icon to `🤖`
- restore the second action row icon to `📱`
- render the first row label as:

```xml
<text class="sidebar-item-text">{{serviceButton.text || '智能客服'}}</text>
```

- restore QR modal copy:

```xml
<text class="qr-title">扫码添加微信</text>
<text class="qr-hint">长按识别二维码添加好友</text>
```

Do not remove the `serviceButton.enabled` gate.

**Step 4: Run test to verify it passes**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: PASS. The component contract test now sees the restored visual copy and the route binding still exists.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/components/floating-cs/floating-cs.ts AI智能体/miniprogram/components/floating-cs/floating-cs.wxml
git commit -m "feat: restore floating cs copy"
```

### Task 3: Restore the old visual styling in WXSS without changing component layout logic

**Files:**
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\AI智能体\miniprogram\components\floating-cs\floating-cs.wxss`
- Modify: `D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app\tests\homepage-component-contract.test.js`

**Step 1: Write the failing test**

Add one narrow assertion in `homepage-component-contract.test.js` that checks the restored sidebar entry style still exists, for example:

```js
assert.match(floatingCsWxml, /sidebar-toggle/);
assert.match(floatingCsWxml, /qr-mask/);
assert.match(floatingCsWxml, /人工客服/);
```

If that is already covered by Task 1’s assertions, keep the existing red/green cycle and do not add redundant tests.

**Step 2: Run test to verify it fails**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: FAIL if the required restored copy/style markers are still missing.

**Step 3: Write minimal implementation**

In `floating-cs.wxss`:

- keep the current sidebar/toggle/modal structure
- restore the older color and visual treatment if it drifted
- do not introduce new positioning rules or interaction states unless needed to match the earlier UI

The goal is visual rollback, not a layout redesign.

**Step 4: Run test to verify it passes**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: PASS with the component contract still green.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/components/floating-cs/floating-cs.wxss desktop-app/tests/homepage-component-contract.test.js
git commit -m "style: restore floating cs visuals"
```

### Task 4: Run final regression verification for the rollback

**Files:**
- Verify only: no new source files required

**Step 1: Write the verification checklist**

Use this exact checklist:

```txt
1. cd .worktrees/homepage-card-drag-sort/desktop-app && npm.cmd test
```

This rollback is intentionally local to the floating-cs component chain, so the desktop-app contract suite is the required proof.

**Step 2: Run verification**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: PASS with 0 failures.

**Step 3: Inspect git diff**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort
git status --short
git diff -- AI智能体/miniprogram/components/floating-cs desktop-app/tests/homepage-component-contract.test.js
```

Expected: only the floating-cs component files and intended contract test are changed for this rollback.

**Step 4: Re-run verification after any cleanup**

Run:

```bash
cd D:\dev\微信小程序\new_ai_program\AI-Agent-Mini-Program\.worktrees\homepage-card-drag-sort\desktop-app
npm.cmd test
```

Expected: PASS again.

**Step 5: Commit**

```bash
git add AI智能体/miniprogram/components/floating-cs desktop-app/tests/homepage-component-contract.test.js
git commit -m "test: verify floating cs rollback"
```
