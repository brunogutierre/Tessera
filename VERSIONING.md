# Versioning, deprecation and support

Tessera follows [Semantic Versioning](https://semver.org/). Changes are listed in [CHANGELOG.md](projects/brunogutierre/tessera/CHANGELOG.md).

## What is public API

These are covered by SemVer:

- Everything exported from `@brunogutierre/tessera` (components, directives, services, tokens, types)
- Component selectors, inputs, outputs and models
- Semantic tokens (`--tes-color-*`, `--tes-space-*`, …) and documented component tokens (`--tes-button-radius`, …)
- The styling API for theme packages: host classes (`tes-*`), documented state attributes and `data-tes-part` names
- Stylesheet entry points under `@brunogutierre/tessera/styles/*`

These are **not** public and may change in any release: primitives (`--tes-palette-*`, `--tes-size-*`), internal variables (`--_*`), internal class names, DOM structure outside documented parts, and anything not listed above.

## Before 1.0

While the version is `0.x`, a minor release (`0.3.0`) may contain breaking changes, and a patch release (`0.2.1`) never does. Every breaking change is listed in the changelog with a migration note.

## From 1.0

- **Breaking changes only in major releases**, at most about twice a year.
- **Deprecation first.** An API is marked `@deprecated` (with the replacement in the message) at least one minor release before it is removed, and a dev-mode warning is logged where possible.
- **Support window.** The latest major gets features and fixes. The previous major gets security and accessibility fixes for six months after the new one ships.

## Framework support

Each Tessera major supports the Angular major it was built against and the next one once it is released. The `peerDependencies` of the package are the source of truth.

## Accessibility fixes

Accessibility bugs are treated as bugs, not features: they ship in patch releases whenever the fix is not breaking.
