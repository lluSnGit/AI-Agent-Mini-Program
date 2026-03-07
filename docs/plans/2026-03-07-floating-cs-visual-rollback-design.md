# Floating CS Visual Rollback Design

**Problem**

The mini-program floating customer-service component currently keeps the newer configuration-driven contract, but its visible copy and icon presentation no longer match the earlier UI the user wants. The requested change is narrow: restore the previous visual style and user-facing text while keeping the current configuration-driven behavior for visibility and routing.

**Decision**

Restore the old floating customer-service visual treatment and default copy, but keep the current `serviceButton`-driven API.

- Keep `hidden` and `serviceButton` as component inputs.
- Keep `serviceButton.enabled` controlling visibility.
- Keep `serviceButton.route` controlling the "智能客服" navigation target.
- Keep `serviceButton.text` as an optional override for the first action label.
- Restore the old toggle icon, action icons, and QR modal copy.

**Approach**

1. Update `floating-cs.wxml` so the entry icon returns to the old `💬 / ✕` style.
2. Restore the two action rows to the old presentation:
   - `🤖` plus configurable or default "智能客服"
   - `📱 人工客服`
3. Restore the QR modal title and hint to the earlier copy.
4. Preserve the current TypeScript behavior that reads `serviceButton.route` and `serviceButton.enabled`.
5. Keep the rest of the homepage local-first and drag-sort work untouched.

**Why This Approach**

- It matches the requested rollback exactly without undoing the new homepage configuration contract.
- It keeps the component maintainable because the interface does not fork back to a hardcoded route-only implementation.
- It minimizes regression risk by limiting the change to one component chain.

**Scope**

In scope:

- `AI智能体/miniprogram/components/floating-cs/floating-cs.ts`
- `AI智能体/miniprogram/components/floating-cs/floating-cs.wxml`
- `AI智能体/miniprogram/components/floating-cs/floating-cs.wxss`
- component contract regression coverage

Out of scope:

- homepage card ordering
- Electron admin drag-sort behavior
- backend homepage schema
- footer or other homepage components

**Component Contract**

The component continues to accept:

- `hidden`
- `serviceButton`

`serviceButton` keeps these responsibilities:

- `enabled`: whether the component should render
- `route`: where the intelligent customer-service entry navigates
- `text`: optional override for the first row label

The component does not reintroduce hardcoded routing. If `serviceButton.text` is missing, the first row falls back to the old default label `智能客服`.

**UI Behavior**

- Entry toggle icon: `💬` when collapsed, `✕` when expanded
- First expanded row: `🤖` icon and configurable/default "智能客服"
- Second expanded row: `📱 人工客服`
- QR modal title: restore the old "扫码添加微信"
- QR modal hint: restore the old "长按识别二维码添加好友"

The placement, sidebar animation, and modal structure stay the same unless required for visual parity.

**Testing Strategy**

- Update component contract tests to assert the restored icons and QR modal copy.
- Keep assertions that verify the component still references `serviceButton.text` and `serviceButton.route`.
- Run the existing `desktop-app` test suite to verify no homepage contract regressions leak beyond this component.

**Risks**

- The old visual style used emoji icons; these should only be restored if they already existed in the previous component version, which they did.
- If tests assert exact old copy, future wording tweaks will need corresponding contract updates.
- This change intentionally creates a mixed model: configurable route and optional first-label override, but fixed QR copy. That is acceptable for this rollback request and should be documented.
