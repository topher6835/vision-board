# Validation guide

Use non-sensitive fixtures. Run checks affected by the change and record the platform, observed result, failures and skipped checks. The following procedures describe expected behavior, not recorded passes.

## Development baseline

From the repository root with the [prerequisites](../README.md#prerequisites) installed, run `npm ci` on a fresh checkout or after lockfile changes. Run `npm run typecheck`, `npm run build` and `(cd backend && mvn test)` for integrated changes. For launcher edits also run `node --check desktop/electron-dev.cjs` and `node --check desktop/main.cjs`.

On macOS, run `npm run dev`. Check that the local Browse screen opens after backend readiness. Close the window and reopen from the Dock. Confirm one backend remains. Test Cmd+Q and terminal Ctrl+C in separate runs. After each quit, check both ports with `lsof -nP -iTCP:5173 -iTCP:8765 -sTCP:LISTEN`. Expect no remaining app listeners.

With the app stopped, start a temporary listener in another terminal using `node -e "require('net').createServer().listen(5173,'127.0.0.1')"`. Run `npm run dev`. Expect a nonzero exit, no Electron launch and no backend. Stop only the test listener with Ctrl+C. Retry normal startup.

## Browser and tray

Run `node --test desktop/policy.test.cjs` and launch with `npm run dev`. Use non-sensitive samples only.

1. Start offline or without navigating. Expect Browse with a focused address field. With connectivity, type `example.com`, press Return and check the HTTPS address.
2. Use Cmd+L to enter `example.org`. Check Back, Forward, Reload and the displayed address. Follow a same-window link on a non-sensitive site.
3. Try `file:///tmp`, `http://127.0.0.1:8765` and `http://localhost:5173`. Expect rejection. A missing site such as `https://vision-board.invalid` should show an error and permit another address. Check terminal output for URL leakage.
4. On a scrollable page with an input, enter sample text. Expand and collapse the tray, use F6, resize to minimum and switch to Gallery and back. Verify placement, clicks, text and scroll position.
5. Close and reopen via the Dock. Expect a fresh Browse screen and one backend. Verify both quit paths above.

For redirect regression checks, use an isolated test profile with a temporary loopback HTTP proxy that also handles loopback destinations. Serve HTTP 302 responses from a test hostname to both 127.0.0.1 and a dotted alias on ports 5173 and 8765. Try each through main-frame navigation and browser-session fetch. Expect eight blocked redirects and zero follow-up requests at the proxy. Close the test profile and proxy.

For navigation changes, independently check the following.

- Type and scroll, expand and collapse the tray, resize to minimum width, then switch Browse → Gallery → Browse. Verify clicks land on the visible control, keyboard focus returns predictably and the page retains input and scroll position.
- Verify remote content has its own profile and no privileged preload, Node, filesystem, app token, backend access or trusted IPC. Check trusted navigation restrictions and content security policy. Confirm unimplemented permissions, downloads, popups and external protocols are denied.
- Repeat view switches, close and reopen the window and quit. Check that views are disposed of and no hidden page continues after disposal.

## Collection and recovery

- M2–M3 — Add images from two pages. Check thumbnail feedback, provenance, unavailable images, fullscreen navigation, removal and clear. A failed or late capture must not resurrect a cleared item. Verify the stated retention behavior on quit.
- M4–M5 — Place a linked image and a local image. Move and resize one frame without changing the other. Zoom in and out and pan within a fixed frame. Switch views and verify framing and original files remain intact.
- M6 — Restore the layout as well as the collection. Test keep, cancel, clear, normal restart, forced interruption, corrupt manifest, missing session folder, failed deletion and a second launch. Verify saved boards, originals and browser state survive clearing. Test authentication against a live backend before adding protected data.
- M7 — Save a linked board, reopen it online and verify framing. Make one test URL unavailable and verify its frame remains. Try a local-only image in link mode and check the warning. Save with images, clear the session, move the board and reopen offline without access to the originals. Compare layout and crops. Simulate a failed download and verify the app reports incomplete offline coverage.

## Usability trial

At M3, compare collecting and reviewing 20 public images across pages with using ordinary tabs. At M8, build a composition from a selection, adjust framing and reopen both save variants. Include a local image in the offline trial. Record lost work, unexpected changes, extra steps and the most important improvement in [Status](STATUS.md).

## Change review

Run `git status --short --untracked-files=all`, `git diff --check`, `git diff --cached --check` and inspect both diffs. Inspect new files separately, including whitespace. For docs, verify relative links and ensure planned behavior is distinct from current behavior.
