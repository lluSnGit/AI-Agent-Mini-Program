# Desktop App Backend Rebuild Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the desktop app backend flow so `ops-config-api` is launched from source-derived artifacts and the Electron app can start its bundled backend successfully.

**Architecture:** The implementation restores the desktop runtime features into `ops-config-api/src`, regenerates `dist` from that source, and keeps the Electron app on its current bundled-backend model. The key stability fix is removing the runtime dependency on `uuid` during Electron run-as-node startup and making backend startup diagnostics deterministic.

**Tech Stack:** Electron, Node.js, NestJS, TypeORM, sqlite3, MySQL, Zod, Windows PowerShell.

---

### Task 1: Lock in the failing backend launch path

**Files:**
- Test: `desktop-app/tests/backend-process.test.js`
- Reference: `desktop-app/services/backend-process.js`

**Step 1: Write the failing test**

Create a new Node test file that exercises the backend launcher contract with a mocked child-process layer or a focused helper. The test must prove the current implementation does not surface an early child-process exit correctly.

Test target:

```js
test("startBackendProcess rejects quickly when the backend child exits before becoming healthy", async () => {
  // mock spawn() so the child exits immediately
  // mock fetch() so health never becomes ready
  // expect the launcher to reject because the child died
})
```

**Step 2: Run the test to verify it fails**

Run: `node --test desktop-app/tests/backend-process.test.js`

Expected: FAIL because the current implementation only times out and does not fail fast on child exit.

**Step 3: Record the real runtime failure separately**

Run the known diagnostic that launches the backend via Electron run-as-node and captures the `ERR_REQUIRE_ESM` failure.

Expected: failure mentioning `require() of ES Module ... uuid ... not supported`.

**Step 4: Do not change implementation yet**

Keep the test red while moving to source repair.

### Task 2: Restore desktop runtime behavior in backend source

**Files:**
- Modify: `ops-config-api/src/common/env.ts`
- Modify: `ops-config-api/src/app.module.ts`
- Modify: `ops-config-api/src/auth/guards/jwt-auth.guard.ts`
- Modify: `ops-config-api/src/assets/assets.service.ts`
- Modify: `ops-config-api/package.json`

**Step 1: Write or extend backend-focused tests first where practical**

If the backend does not already have a test harness, add focused Node tests at minimum for pure behavior:

- env parsing accepts desktop runtime fields
- auth guard allows `local_trust`
- asset service uses `randomUUID()` and local storage path without `uuid`

Suggested file:

`ops-config-api/tests/runtime-behavior.test.js`

**Step 2: Run the tests to verify they fail**

Run the narrowest possible command for the new tests.

Expected: FAIL because source does not yet support the desktop runtime fields and behaviors.

**Step 3: Implement minimal source changes**

Apply these minimal behaviors:

- add `DB_TYPE`, `SQLITE_PATH`, `AUTH_MODE`, OSS fields to `env.ts`
- switch `app.module.ts` between sqlite and mysql based on env
- add `local_trust` bypass to `jwt-auth.guard.ts`
- replace `uuid.v4()` with `randomUUID()` in `assets.service.ts`
- add OSS branch with lazy `ali-oss` loading
- align `ops-config-api/package.json` so the backend can be built from source

**Step 4: Run the backend tests again**

Run the same narrow test command.

Expected: PASS.

**Step 5: Build the backend**

Run: `npm.cmd run build`
Workdir: `ops-config-api`

Expected: build succeeds and regenerates `ops-config-api/dist`.

### Task 3: Tighten the desktop backend launcher

**Files:**
- Modify: `desktop-app/services/backend-process.js`
- Test: `desktop-app/tests/backend-process.test.js`

**Step 1: Keep the launcher test red for the right reason**

Re-run:

`node --test desktop-app/tests/backend-process.test.js`

Expected: still FAIL before the code change.

**Step 2: Implement the smallest launcher fix**

Update `startBackendProcess()` so it:

- rejects immediately if the child exits before health is reached
- keeps stdout/stderr forwarding
- uses a stricter readiness condition than "status < 500"
- preserves the current packaged Electron launch model

Prefer extracting a helper if it makes the failure path testable without spawning Electron in unit tests.

**Step 3: Re-run the launcher test**

Run: `node --test desktop-app/tests/backend-process.test.js`

Expected: PASS.

**Step 4: Re-run existing desktop tests**

Run: `npm.cmd test`
Workdir: `desktop-app`

Expected: all desktop tests pass. If the environment still blocks process spawning in the test runner, capture the exact failure and keep the narrow test evidence.

### Task 4: Rebuild packaging inputs

**Files:**
- Verify: `ops-config-api/dist/**/*`
- Verify: `ops-config-api/package.json`
- Verify: `desktop-app/package.json`

**Step 1: Verify rebuilt backend artifacts exist**

Run:

`Test-Path ops-config-api\\dist\\main.js`

Expected: `True`

**Step 2: Verify the rebuilt output no longer depends on `uuid` in the startup path**

Run:

`rg -n "\"uuid\"|require\\(\"uuid\"\\)|from 'uuid'" ops-config-api\\src ops-config-api\\dist`

Expected: no runtime-critical `uuid` import remains in the rebuilt backend path.

**Step 3: Verify desktop packaging inputs are still present**

Run:

`@(Test-Path 'ops-admin-web\\dist\\index.html'), @(Test-Path 'ops-config-api\\dist\\main.js'), @(Test-Path 'ops-config-api\\node_modules')`

Expected: all `True`.

### Task 5: Run the real end-to-end smoke test

**Files:**
- Verify: `desktop-app/services/backend-process.js`
- Verify: `ops-config-api/dist/main.js`

**Step 1: Write the smoke test script**

Use an inline Node script that:

- creates a temp runtime directory
- calls `startBackendProcess()`
- fetches both public and admin config endpoints
- prints a compact JSON success payload
- calls `stopBackendProcess()`

**Step 2: Run the smoke test outside the sandbox if needed**

Run the real launcher path with:

- `desktop-app/node_modules/electron/dist/electron.exe`
- `desktop-app/services/backend-process.js`
- an isolated temp sqlite path
- a non-default port such as `3210` or `3213`

Expected:

- backend reaches healthy state
- `/v1/public/config/homepage` returns success
- `/v1/admin/config/homepage/current` returns success under `local_trust`
- process shuts down cleanly

**Step 3: Record the exact success evidence**

Capture and keep the final stdout payload, for example:

```json
{"ok":true,"baseUrl":"http://127.0.0.1:3210","hasHeader":true}
```

### Task 6: Final verification and review

**Files:**
- Verify: changed files only

**Step 1: Run final targeted verification**

Run:

- `node -c desktop-app/main.js`
- `node -c desktop-app/preload.js`
- `node -c desktop-app/services/backend-process.js`
- backend test command
- desktop launcher test command
- backend build command
- end-to-end smoke test command

Expected: all commands pass.

**Step 2: Review the final diff**

Run:

`git diff -- desktop-app ops-config-api docs/plans`

Expected: only the planned backend-source, desktop launcher, test, and documentation changes appear.

**Step 3: Do not claim success without fresh evidence**

Use the exact command outputs from Step 1 and the smoke test output as the basis for the final report.
