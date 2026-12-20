# Copy as File 1.1

Use the official sample's TypeScript and CommonJS build layout. Filter public menu events to local files. Keep the active-file command independent of explorer selection. Use system clipboard helpers because the installed Electron 43 runtime needs a portable fallback.

Acceptance requires a reproducible build, lint, tests for path handling and selection, and native clipboard smoke checks where available. Check paste in Finder, Explorer and Linux file managers, then verify the release assets before submitting to the directory. Track untested environments in the README.

## Verification and release

The [first CI run](https://github.com/G-JW/obsidian-copy-as-file/actions/runs/49575697173) passed on macOS, Windows and Linux X11. macOS uses an isolated pasteboard. Menus are tested with a mock workspace. Wayland and destination apps still need manual checks.

For a release, update the manifest, package version, lockfile and compatibility map. Run the README checks, push main and verify CI. From a clean checkout publish with the plain version number as tag, attaching main.js and manifest.json separately. Download both and compare their hashes with the build. Submit the repository through the Obsidian Community profile for initial review.

## 1.1 checks

On macOS with Obsidian 1.15.1, verified the settings controls, the default menu location above Copy path and a successful copy notice after Option-click and Command+C. The keyboard selection comes from the internal file tree. Check its behavior after app upgrades. Verify alternate sections, mixed selections, shortcut opt-out and editable fields with the bundled tests. Windows and Linux CI test the clipboard helper independently of Obsidian.

## 1.2 device checks

On both iOS and Android, enable the release in a test vault. Long-press a PNG, check paste in a compatible app, then repeat with a PDF and a Markdown note. Confirm the share sheet offers the original file when clipboard transfer is unavailable. Cancel, enable Always use the share sheet, and retry from the command palette. Verify multi-selection is shared together or explicitly declined, never partially copied. Test an offline file and a single file over 32 MiB. These device checks remain pending.
