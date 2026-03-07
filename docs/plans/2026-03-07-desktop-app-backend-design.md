# Desktop App Backend Rebuild Design

**Goal**

Make the Electron desktop app start its bundled `ops-config-api` backend reliably from source, with a reproducible build path from `ops-config-api/src` to the packaged Electron app.

**Scope**

- Treat `ops-config-api/src` as the single source of truth.
- Restore runtime features currently only present in the historical `ops-config-api/dist` output:
  - `sqlite` vs `mysql` database selection
  - `local_trust` auth mode for the desktop runtime
  - OSS-enabled asset uploads with local-file fallback
- Remove the current Electron startup failure caused by the backend runtime graph.
- Keep the desktop app architecture of bundling and launching its own backend.
- Add verification that proves the rebuilt backend can be launched by the desktop app flow.

**Non-goals**

- Redesign the desktop app UI.
- Redesign the backend API surface.
- Replace the Electron-managed backend with an external system `node` dependency.
- Close every existing security concern in the desktop-local architecture. The goal here is to make the existing model run correctly and reproducibly.

## Current Problem

The project currently has a split-brain backend:

- `ops-config-api/src` is missing runtime features the desktop app depends on.
- `ops-config-api/dist` already contains those features, but it is not rebuildable from the recovered source tree.
- The desktop app packages and launches that historical `dist`, so source and runtime behavior have diverged.

The concrete launch failure was reproduced under `electron.exe + ELECTRON_RUN_AS_NODE`. The bundled backend exits during module loading with `ERR_REQUIRE_ESM` when `dist/assets/assets.service.js` executes `require("uuid")`. That means the current packaged backend is not stable under the Electron-embedded Node runtime.

## Chosen Approach

Use the recovered `ops-config-api/src` as the canonical backend, backport the desktop-runtime features from the historical `dist`, and remove the unstable `uuid` dependency by switching to the Node standard library (`crypto.randomUUID()`).

This is the most stable option because:

- it eliminates the source/runtime drift
- it preserves the existing Electron packaging model
- it avoids requiring system Node on user machines
- it removes the known ESM/CJS compatibility fault instead of working around it

## Backend Source Changes

### 1. Environment schema

`ops-config-api/src/common/env.ts` will be extended to include the runtime knobs already present in the historical compiled output:

- `DB_TYPE`
- `SQLITE_PATH`
- `AUTH_MODE`
- `OSS_ENABLED`
- `OSS_REGION`
- `OSS_BUCKET`
- `OSS_ENDPOINT`
- `OSS_ACCESS_KEY_ID`
- `OSS_ACCESS_KEY_SECRET`

This makes desktop runtime behavior explicit in source instead of hidden in stale compiled files.

### 2. Database bootstrap

`ops-config-api/src/app.module.ts` will stop hardcoding MySQL and will build a TypeORM config from `env.DB_TYPE`.

Rules:

- desktop runtime uses `sqlite`
- packaged desktop runtime enables `synchronize: true` for the local sqlite database
- server-style runtime can still use `mysql`

### 3. Auth guard

`ops-config-api/src/auth/guards/jwt-auth.guard.ts` will gain the `local_trust` bypass currently only available in `dist`.

Behavior:

- `AUTH_MODE=local_trust` injects a synthetic local admin user and allows requests through
- any other mode keeps the JWT guard behavior

This preserves the current desktop-local workflow without depending on stale build artifacts.

### 4. Asset upload service

`ops-config-api/src/assets/assets.service.ts` will be expanded to match the historical runtime:

- local file storage when `OSS_ENABLED=false`
- OSS upload path when `OSS_ENABLED=true`
- lazy `ali-oss` loading so local mode does not require the OSS path to execute

The ID generation will change from `uuid.v4()` to `randomUUID()` from `node:crypto`. That removes the startup-breaking `ERR_REQUIRE_ESM` path while keeping unique file naming.

### 5. Package definition

`ops-config-api/package.json` will be aligned with the source tree:

- restore build/lint/dev scripts needed to regenerate `dist`
- keep runtime dependencies needed by the rebuilt backend
- remove the `uuid` dependency if the source no longer uses it

## Desktop App Changes

### 1. Backend launcher

`desktop-app/services/backend-process.js` will stay on the current architecture:

- launch the bundled backend with `electron.exe`
- set `ELECTRON_RUN_AS_NODE=1`
- point the backend at the packaged `dist/main.js`

But the implementation will be tightened so startup failures are diagnosable:

- fail fast if the child process exits before health is reached
- keep forwarding stdout/stderr
- use a stricter health check than "any status below 500"
- keep the isolated sqlite/uploads runtime directories under Electron `userData`

### 2. Packaging contract

`desktop-app/package.json` will continue packaging:

- `ops-admin-web/dist`
- `ops-config-api/dist`
- `ops-config-api/node_modules`
- `ops-config-api/package.json`

The difference is that these files will now be generated from the repaired backend source rather than inherited from a stale state.

## Verification Plan

Verification must prove both rebuildability and runtime behavior.

### Source-level verification

- `node -c` on changed desktop files
- backend build command completes successfully
- rebuilt `dist` contains the expected runtime behavior

### Regression verification

- a desktop-side test covers the backend launch path or the child-process failure handling logic
- a backend-side test covers the `local_trust` and/or environment-driven behavior where practical

### End-to-end smoke verification

Run the real desktop launch path for the backend:

1. use `desktop-app/services/backend-process.js`
2. launch `ops-config-api/dist/main.js` through Electron run-as-node
3. wait for readiness
4. fetch `/v1/public/config/homepage`
5. fetch `/v1/admin/config/homepage/current`
6. shut the child process down cleanly

This smoke test is the final acceptance gate for "the Electron app can run its bundled backend".

## Risks And Tradeoffs

- The current worktree already contains unrelated changes. Implementation must avoid disturbing them.
- The desktop app still uses a local-trust admin model. That is intentionally preserved for this task; security hardening can be handled separately.
- Rebuilding `ops-config-api/dist` can expose additional source/runtime drift beyond the already known `uuid` issue. If so, the rebuilt source remains the correct place to fix those gaps.
