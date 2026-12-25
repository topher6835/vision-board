# UX direction

## Visual principles

Use Apple Photos on macOS as a visual reference: clean, premium, dark, discreet, minimal chrome, generous spacing, media-dominant, few visible borders, restrained animation, and a native-feeling appearance. Avoid an obvious downloader aesthetic.

There is no traditional permanent sidebar. A collapsible utility tray is intended to overlay the canvas and return its space when collapsed. Future target widths are approximately 48px (rail), 340–380px (normal), and 460–500px (wide); it never becomes fullscreen or permanently shrinks the canvas. M1.1 tests a bounded native overlay with a 48 DIP rail and 360 DIP tray.

## Canvas modes

- **Browse:** isolated integrated browser.
- **Gallery:** review the collected images and select images for placement.
- **Board:** arrange and frame images on the primary freeform canvas.
- **Viewer:** focus on an individual item.

The canvas stays visually dominant. The contextual tray may eventually show the active session, controls, thumbnail board, options, filters/sorting, and source/media information.

## Board interactions (planned)

Moving a frame changes its position on the board. Resizing changes its displayed width and height. Within a fixed frame, zoom in to show a detail, zoom out to show more of the image, and pan to choose the visible region. The frame clips the result. Reframing never overwrites the original.

For example, place a landscape photo in a square frame. Zoom in on a tree and move it to the left edge. Moving the frame across the board should keep that same crop. Returning from Browse or reopening the saved board should retain the composition.

If a source becomes unavailable, keep its frame in place and show which image is missing. The exact gestures, stacking controls and whole-board zoom remain open.

## Session decisions

Save Board should explain the difference between links that depend on available sources and copies that work offline. The planned quit choices are **Keep Session & Quit**, **Clear Session & Quit**, and **Cancel**. Keeping the active session supports recovery. Saving a board creates a separate user-owned copy. Clear Browsing Data is independent and may sign the user out.

Browse starts locally with a focused address field. The toolbar shows the current URL and provides Back, Forward and Reload. Gallery remains a placeholder. Board, session decisions and Viewer are future work.

## First prototype

Start with one page and a visible collection count. After an add, show a pending thumbnail promptly and allow browsing to continue. Show failures on the affected item. Returning from Gallery should preserve the page and scroll position. Support arrow keys in the viewer and Escape to return to the grid.

Explain retention before the first capture. For a memory-only build, state that the collection disappears on quit or crash and browser data may remain. For a recoverable build, explain that the collection stays until cleared. Distinguish closing a macOS window from quitting the app.
