# Current checkpoint

**Next task — M1 native browser and tray proof on macOS.** Use controlled test pages to verify the bounded tray, input routing, view lifecycle and browser isolation in [Testing](TESTING.md#browser-and-tray). Record the result before building navigation controls. Leave capture and persistence out of this task.

## What exists

- M0 has a placeholder React window and an Electron-managed Java health endpoint. No integrated browsing, collection, gallery, recovery or saved galleries exist.
- M0.1 adds the [roadmap](MVP.md), [handoff](WORKFLOW.md), test procedures and a development launcher that waits for Vite to bind the expected port.
- Launcher syntax and simulated startup, occupied-port failure, exit and signal handling passed during M0.1 review. Offline npm dry runs checked lockfile resolution only. Full dependency installation, frontend build and backend tests were not run for this update.
- The scaffold includes MockMvc tests for health authentication. They do not exercise a live HTTP server. Native startup, occupied-port and shutdown checks still need confirmation on macOS. Run them at the start of M1. Windows is unverified.

## Outstanding risks

- Backend exit after startup currently leaves the renderer open. Define a visible failure state before operations depend on Java.
- Before protected routes, authenticate all requests and test through a real server. Before persistence, resolve dynamic backend readiness, single-writer ownership and interrupted writes. See [Architecture](ARCHITECTURE.md).
- Browser profile data can outlive a cleared collection. Before personal use, verify the UI explains retention and test with non-sensitive data.

This checkpoint describes the repository revision being read. Verify branch, SHA, local changes and approval separately. Update this page when implementation, evidence or the next action changes. Keep one current handoff.
