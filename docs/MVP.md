# Roadmap

The first product test is whether collecting images across pages and reviewing them together feels easier than managing tabs. [Status](STATUS.md) identifies the current task. Each row is a user outcome, not a requirement for a separate branch or release.

| Stage | Outcome | Ready to move on when |
| --- | --- | --- |
| M0 | Desktop scaffold | The placeholder opens after authenticated Java startup and closes cleanly. |
| M0.1 | Reliable development handoff | Startup fails on a busy renderer port. A fresh contributor can find the current state, checks and next task. |
| M1 | Browse in an isolated window | Prove native view composition and isolation first. Then add address entry, back, forward, reload, a collapsible tray and a Gallery placeholder. Switching views preserves the page. |
| M2 | Collect public images | One context-menu action on an ordinary public HTML image adds a thumbnail with source page and direct URL. Unsupported items fail visibly without disrupting browsing. |
| M3 | Use the gallery | Review images from multiple pages in a grid and fullscreen viewer, step through them, remove one, clear all and return to the same page. Try this before polishing. |
| M4 | Keep or clear a session | Restore one file-backed Quick Session after quit, crash and restart. Honor keep, clear and cancel. Verify deletion and failure handling independently of browser storage. |
| M5 | Evaluate the MVP | Run the comparison in [Testing](TESTING.md). Record friction and decide whether to improve the core flow or expand media support. |
| M6 | Explore video | Use feasibility results to choose a small supported playback case or defer it. Define acceptance criteria before implementation. |
| M7 | Explore saved galleries | Test reopening a movable user-owned collection. Decide the format only when needed. |

## Scope boundaries

M1 starts with a bounded proof using controlled pages. Complete the [browser checks](TESTING.md#browser-and-tray) before enabling general browsing. If the native tray fails, document the observed issue and settle composition before building controls.

M2–M3 may hold the collection in memory to get a usable prototype sooner. Clearly disclose loss on quit or crash. This does not make the browser profile disposable. Reuse the same item model at M4. If disk storage or protected endpoints are needed earlier, meet the corresponding [architecture prerequisites](ARCHITECTURE.md) first.

During M2, record representative examples of ordinary, dynamic, login-dependent and expiring images, direct video and source-only items. Note whether each is viewable, collectible or unsupported using non-sensitive samples. Keep this short and observational. Do not build adapters, export cookies or bypass access controls.

M3 is the personal prototype. M5 is the recoverable image MVP. Video, saved galleries, cross-platform qualification, packaging, AI, vaults, extensions and a permanent library are outside the MVP. macOS is the first validation platform. Keep shared logic portable.
