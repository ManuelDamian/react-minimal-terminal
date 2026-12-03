# Changelog

## Unreleased

### Changed
- **Breaking:** the minimum supported Node.js version is now 20 (was 18).

### Fixed
- The default progress bar is drawn as one solid block, with no seams between characters, and fits narrow windows.
- Only one animation runs at a time; it is cancelled on unmount and restarts when the lines change.
- `ref.current.clear()` no longer crashes a running animation.
- Declarative lines keep their order, are no longer dropped when similar, and follow updates and removals.
- Text children made of several parts (`Hello {name}`) are no longer rendered empty.
- Lines after a `clear` line are now animated.
- `theme` colors such as `green`, `red` or `yellow` no longer turn transparent.
- `0` is respected for delays and percentages; progress stops exactly at its target and honors `typeDelay`.
- `autoExpanding={false}` scrolls the content instead of clipping it.

### Added
- `'use client'` directive, `react-minimal-terminal/style.css` export, and `TerminalProps`, `TerminalSize` and `TerminalHandle` types.
- Reduced-motion and forced-colors support.

## 0.1.3

### Fixed
- Drop the unused `react-dom` peer dependency; the library only imports `react`.
- Raise the `react` peer range to `>=17.0.0`, which the `react/jsx-runtime` build already required.

## 0.1.2

### Security
- Publish to npm with provenance (`npm publish --provenance`) via npm Trusted Publishing (OIDC); no long-lived token.
- Pin GitHub Actions to commit SHAs and install with a frozen lockfile.
- Add Dependabot for npm and GitHub Actions.

### Fixed
- `exports` now lists `types` first and no longer advertises a CommonJS entry that pointed to an ES module.
- Stop publishing the demo entry's `main.d.ts`.
- Emit the stylesheet as `dist/style.css`, matching the `exports` map.

### Added
- `repository`, `homepage`, `bugs`, `keywords`, `sideEffects` and `engines` metadata.
- `typecheck` script and CI workflow for `develop` and pull requests.
- `SECURITY.md`, `CONTRIBUTING.md` and this changelog.
