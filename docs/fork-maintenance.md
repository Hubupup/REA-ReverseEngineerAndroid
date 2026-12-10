# Android fork maintenance

This repository is an Android-only hard fork of REA 7.0.0. It keeps the
`rea`, `rea-agents`, and `reverse-engineer-anything` identifiers for local
installation compatibility, but it is not updated from the upstream npm
package.

## Scope rules

Retain these MCP families:

`android`, `apktool`, `artifact`, `flutter`, `adb`, `frida`, `jeb`, `native`,
`direct`, `enhanced`, `application`, and `session`.

Do not restore a removed family, provider, CLI command, MCP tool, fixture, or
documentation claim without an explicit Android-specific scope decision and
the required verification.

## Selective upstream review

When reviewing an upstream change, inspect the actual diff before applying
anything. Prefer a small, path-scoped port. The [upstream sync manifest](../upstream-sync.json)
records the automated allowlist, Android support-analysis paths, and disabled
public-surface paths.

Paths under `android_support_analysis` may remain available to Android
workflows, tests, documentation, and fixtures, but they do not add a public MCP
family or CLI command by themselves. Paths under `disabled_public_surface`
must not be registered or advertised without a new scope decision.

The per-path restoration and deletion decisions are recorded in
[android-content-audit.json](maintenance/android-content-audit.json), checked by
`scripts/check-android-content-audit.mjs`.

For a ported change, update the Android contracts, provider composition,
tests, generated skill/catalog, and documentation together. Do not copy a
non-Android provider implementation into the tree merely to preserve an
internal helper.

## Android-only convergence points

An upstream sync overwrites source files, so the Android-only decisions that
live inside shared modules must be re-checked after every port. These are the
current convergence points:

| Area                  | Owner                                               | Android-only decision                                                        |
| --------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------- |
| Deep providers        | `src/composition/binary.ts`                         | `AnalysisProviderRegistry` candidates are exactly Ghidra and IDA             |
| Artifact operations   | `src/composition/binary.ts`                         | Only `inspect_artifact` and `extract_artifact` are served                    |
| Installer             | `src/cli/setupCommands.ts`                          | No `--install-hopper`, `--desktop-build` or `--install-agentenv`             |
| Update command        | `src/cli/setupCommands.ts`                          | `rea update` reports `source_managed` and never runs the npm updater         |
| CI test inventory     | `scripts/lib/test-projects.mjs`, `vitest.config.ts` | `REA_ANDROID_CI=1` selects `ANDROID_TEST_INCLUDES` / `ANDROID_TEST_EXCLUDES` |
| CI test report        | `scripts/ci/test-report.mjs`                        | `REA_ANDROID_CI=1` filters the expected inventory the same way               |
| Documentation surface | `docs/maintenance/android-content-audit.json`       | Every `docs/` and `website/` path carries a recorded decision                |
| Documentation routes  | `scripts/verify-documentation-routes.mjs`           | The route baseline lists exactly the published Android pages                 |

`tests/composition/androidProviderCandidates.test.ts` fails when a later sync
widens the deep-provider candidates, so the most consequential regression is
caught by a source test rather than by review alone.

## Retained upstream compatibility paths

Non-Android source directories, verification entry points, and workflows stay in
the tree to keep upstream ports small and reviewable. They are not part of the
public surface and the Android CI lanes do not run them:

- `src/` directories for removed providers and formats;
- `npm run verify:*` entry points such as `verify:browser`, `verify:apple-dispatch`,
  `verify:hopper`, `verify:kuna`, `verify:evm:interface` and `verify:harmony`;
- `.github/workflows/real-*.yml` lanes for those same providers.

Keeping a path is not a capability claim. Registering or advertising one
requires the scope decision, contracts, tests, package inventory, and
documentation described above.

## Lockfile

`npm-shrinkwrap.json` is not shipped. This fork is distributed from a source
checkout and `npm ci` resolves `package-lock.json`, so a published lock would
describe a package this fork does not build.

## Required checks

At minimum, run the checks affected by the change and:

```sh
npm run docs:check
npm run check:fast
npm run verify:module-boundaries
npm run verify:test-discovery
node scripts/check-android-content-audit.mjs
```

Run the matching real-provider lane when a change affects JADX, ADB, Apktool,
APK signatures, Flutter, Frida, JEB, Ghidra, or IDA. Record unavailable
prerequisites rather than treating a source-only review as provider
verification.

The generated MCP catalog must remain at or below the catalog limit and must not
reintroduce a removed family or tool name.

## Local build

This fork is distributed from a source checkout:

```sh
npm ci
npm run build:cached
```

`rea update` reports the source-managed status and never replaces this fork
with the upstream package.
