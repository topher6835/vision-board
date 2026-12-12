# Validation guide

Use non-sensitive fixtures. Run checks affected by the change and record the platform, observed result, failures and skipped checks. The following procedures describe expected behavior, not recorded passes.

## Development baseline

From the repository root with the [prerequisites](../README.md#prerequisites) installed, run `npm ci` on a fresh checkout or after lockfile changes. Run `npm run typecheck`, `npm run build` and `(cd backend && mvn test)` for integrated changes. For launcher edits also run `node --check desktop/electron-dev.cjs` and `node --check desktop/main.cjs`.

On macOS, run `npm run dev`. Check that the placeholder opens after backend readiness. Close the window and reopen from the Dock. Confirm one backend remains. Test Cmd+Q and terminal Ctrl+C in separate runs. After each quit, check both ports with `lsof -nP -iTCP:5173 -iTCP:8765 -sTCP:LISTEN`. Expect no remaining app listeners.

With the app stopped, start a temporary listener in another terminal using `node -e "require('net').createServer().listen(5173,'127.0.0.1')"`. Run `npm run dev`. Expect a nonzero exit, no Electron launch and no backend. Stop only the test listener with Ctrl+C. Retry normal startup.

## Browser and tray

For M1 use a controlled page with an input, link and scrollable content. Check the following before general browsing.

- Type and scroll, expand and collapse the tray, resize to minimum width, then switch Browse → Gallery → Browse. Verify clicks land on the visible control, keyboard focus returns predictably and the page retains input and scroll position.
- Verify remote content has its own profile and no privileged preload, Node, filesystem, app token, backend access or trusted IPC. Check trusted navigation restrictions and content security policy. Confirm unimplemented permissions, downloads, popups and external protocols are denied.
- Repeat view switches, close and reopen the window and quit. Check that views are disposed of and no hidden page continues after disposal.

## Collection and recovery

- M2–M3 — Add images from two pages. Check thumbnail feedback, provenance, unavailable images, fullscreen navigation, removal and clear. A failed or late capture must not resurrect a cleared item. Verify the stated retention behavior on quit.
- M4 — Test keep, cancel, clear, normal restart, forced interruption, corrupt manifest, missing session folder, failed deletion and a second launch. Check that completed media remains consistent, failures are visible and cleared items stay gone. Confirm clearing the collection leaves browser state separate. Test authentication against a live backend before adding protected data.

## Usability trial

At M3, try collecting 20 public images across several pages, reviewing them together and removing unwanted items. Repeat with ordinary tabs. Note missed captures, delays, excess clicks and which workflow you would use again. At M5 repeat with recovery and clear, then record the most important improvement in [Status](STATUS.md).

## Change review

Run `git status --short --untracked-files=all`, `git diff --check`, `git diff --cached --check` and inspect both diffs. Inspect new files separately, including whitespace. For docs, verify relative links and ensure planned behavior is distinct from current behavior.
