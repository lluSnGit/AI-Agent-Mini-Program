# Homepage Local-First Sync Design

**Problem**

`desktop-app` currently applies homepage config into local mini-program files, but the mini-program homepage still refreshes its header from the local backend on every `onShow`. Most homepage content is also still hardcoded in page/component files instead of being read from the synced config. The result is inconsistent behavior: local changes appear briefly, then remote data or hardcoded defaults take over again.

**Decision**

Adopt a local-first configuration model for the mini-program homepage:

- The desktop app remains the producer of homepage configuration for the local mini-program workspace.
- The mini-program homepage reads a single local config artifact as its primary source of truth.
- Remote homepage config becomes optional and non-authoritative in the mini-program runtime.
- Homepage cards, header, share metadata, customer-service button visibility/text, and footer content all derive from the same local config payload.

**Approach**

1. Extend the desktop sync output so it generates a mini-program-consumable local config module rather than only `homepage-header.ts` plus an unused JSON file.
2. Replace homepage page-level hardcoded arrays and share strings with data derived from the local config module.
3. Remove forced remote overwrite on `onShow`; if remote loading remains, it must not override the local synced config by default.
4. Update homepage-adjacent components that currently hardcode footer/customer-service content so they can accept config-driven data.

**Why This Approach**

- It matches the user-facing meaning of the desktop button: "apply to mini-program" should make the checked-out mini-program behave according to the applied config.
- It makes local development stable without requiring the local backend to stay authoritative.
- It removes the current split-brain state between page source, generated header file, and backend data.

**Scope**

In scope:

- `desktop-app` homepage sync output
- mini-program homepage page data loading
- footer component configuration
- floating customer-service button visibility/text/route configuration
- share title/image configuration
- tests covering the local-first behavior

Out of scope:

- redesigning homepage visual structure
- adding a runtime mode switch
- changing backend schema
- making every mini-program page configurable

**Data Flow**

1. Desktop app fetches current homepage config from `ops-config-api`.
2. Desktop app writes a generated local config module into the mini-program workspace.
3. Mini-program homepage imports and normalizes that local config.
4. Homepage page state is built from local config on load/show.
5. Optional remote fetch, if retained, is treated as fallback or ignored in local-first mode rather than overriding local state.

**Component Impact**

- `pages/index/index.ts`: build page data from generated config instead of hardcoded arrays and forced remote refresh.
- `pages/index/index.wxml`: bind footer/customer-service visibility and content from page data.
- `components/footer/*`: accept footer payload instead of rendering fixed text.
- `components/floating-cs/*`: accept visibility/text/route payload instead of fixed behavior.
- `desktop-app/services/project-sync.js`: generate a complete mini-program config module used by the page.

**Testing Strategy**

- Add a failing desktop sync regression test proving the generated local config module contains the homepage sections and share/service/footer data.
- Add a mini-program-side unit-style test or Node-based smoke fixture for the config normalization helper, verifying page data derives from local config and does not require remote fetch.
- Keep existing desktop sync rollback test green.

**Risks**

- Existing user changes in `AI智能体/miniprogram/pages/index/*` must be preserved while rewiring data sources.
- Footer and floating customer-service components are currently static, so introducing properties must remain backward-compatible.
- The repo currently mixes generated and hand-written config files; the fix should consolidate without breaking existing imports.
