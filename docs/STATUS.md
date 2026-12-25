# Current checkpoint

**M1.1 passed the controlled macOS proof.** Independent diff review found no publication blockers. M1 remains open. Next, scope M1.2 navigation controls and verify HTTP(S) isolation before enabling general browsing.

The [product goal](PRODUCT.md) is now an interactive image board with link-based and offline saves. The [roadmap](MVP.md) puts arrangement and framing at M4–M5, recovery at M6 and portable saves at M7. This planning change leaves the implemented M1.1 scope unchanged.

## Current evidence

- The trusted Gallery placeholder sits behind a controlled two-page browser and bounded native tray. No media collection or Quick Session storage exists.
- The owner previously reported M0.1 typecheck, build, startup, normal shutdown, listener cleanup and a clean npm audit.
- M1.1 on macOS with Electron 44.12.2 passed typecheck, build, CommonJS syntax, three Node policy tests and two Maven tests. Maven required running outside the sandbox. Occupied port 5173 stopped startup. Development startup and Ctrl+C cleanup passed. The current npm audit reports one moderate advisory for semver 7.8.5 via @electron/get. Dependencies are unchanged.
- A temporary Electron harness exercised separate persistent browser state, controlled navigation, minimum bounds, four Gallery round trips retaining text and scroll, F6 focus, child disposal, simulated activation and programmatic quit. It observed denial of unauthorized navigation, a dummy external protocol, popups, notification permission, download, invalid IPC action and backend requests. The fixture lacked Node and tray globals.
- The owner reported passing the [macOS manual checks](TESTING.md#browser-and-tray) for tray and browser clicks, Gallery round trips retaining page, text and scroll, minimum and maximized layouts, Dock reopening, Cmd+Q and cleanup of ports 5173 and 8765. F6 was exercised by the harness only. Windows remains unverified.

## Outstanding risks

- Backend exit after startup currently leaves the renderer open. Define a visible failure state before operations depend on Java.
- Before protected routes, authenticate all requests and test through a real server. Before persistence, resolve dynamic backend readiness, single-writer ownership and interrupted writes. See [Architecture](ARCHITECTURE.md).
- Browser profile data can outlive a cleared collection. Before personal use, verify the UI explains retention and test with non-sensitive data.

This checkpoint describes the repository revision being read. Verify branch, SHA, local changes and approval separately. Update this page when implementation, evidence or the next action changes. Keep one current handoff.
