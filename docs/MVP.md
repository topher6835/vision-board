# Roadmap

The goal is to arrange images from multiple sources and reopen the composition with the intended framing. [Status](STATUS.md) identifies the current task. These stages describe outcomes and can span multiple changes.

| Stage | Outcome | Ready to move on when |
| --- | --- | --- |
| M0 | Desktop scaffold | The placeholder opens after authenticated Java startup and closes cleanly. |
| M0.1 | Reliable development handoff | Startup fails on a busy renderer port. A fresh contributor can find the current state, checks and next task. |
| M1 | Browse in an isolated window | Prove native view composition and isolation first. Then add address entry, back, forward, reload, a collapsible tray and a Gallery placeholder. Switching views preserves the page. |
| M2 | Collect public images | One context-menu action on an ordinary public HTML image adds a thumbnail with source page and direct URL. Unsupported items fail visibly without disrupting browsing. |
| M3 | Use the gallery | Review images from multiple pages in a grid and fullscreen viewer, step through them, remove one, clear all and return to the same page. Try this before polishing. |
| M4 | Arrange a board | Choose collected images from Gallery or load a local image. Place, move and resize frames independently on a freeform canvas. Switching views preserves the layout. |
| M5 | Adjust framing | Crop, zoom in and out, and pan the image inside a fixed frame without modifying the original. |
| M6 | Keep or clear a session | Restore the collection and board after quit, crash and restart. Verify keep, clear and cancel independently of browser storage and saved boards. |
| M7 | Save and reopen portable boards | Preserve the layout with original links or include image copies for offline use. Verify missing sources, relocation and independence from Quick Session. |
| M8 | Evaluate the board MVP | Run the [usability trial](TESTING.md#usability-trial) and record friction from collection through reopening. |

## Scope boundaries

M1 starts with a bounded proof using controlled pages. Complete the [browser checks](TESTING.md#browser-and-tray) before enabling general browsing. If the native tray fails, document the observed issue and settle composition before building controls.

M2–M5 may keep the collection and layout in memory. Clearly disclose loss on quit or crash. Browser data can persist independently. Meet the [architecture prerequisites](ARCHITECTURE.md) before protected routes or persistent writes, even if needed earlier.

During M2, record representative examples of ordinary, dynamic, login-dependent and expiring images, direct video and source-only items. Note whether each is viewable, collectible or unsupported using non-sensitive samples. Keep this short and observational. Do not build adapters, export cookies or bypass access controls.

M3 tests collection and review. M5 is the interactive board prototype. The board MVP includes recovery and both save options. Explicit layer controls, canvas zoom, hybrid saving and the physical file format remain open. Video, packaging, AI, vaults, extensions and a permanent library remain outside the MVP. Validate on macOS first and keep shared logic portable.
