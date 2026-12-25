# Product

## Thesis

The freeform image board is the primary experience. Users can compose a layout from images found across websites and local files, then reopen it with the same framing. The browser helps find images. Gallery helps manage and select them.

## Workflow

**Browse → Collect → Arrange → View → Save or Clear**

Collect a linked image or choose a local image. Place it on the board, move and resize its frame, and crop by adjusting the image inside the frame. Save the composition with original links or include local copies. A user can also work temporarily and clear the session.

## Concepts

- **Quick Session (planned):** one active, intentionally temporary collection. It is intended to survive crashes and restarts until explicitly cleared; this is not implemented in the scaffold.
- **Board (planned)** — A freeform arrangement of image frames. The layout belongs to the active session and survives recovery once implemented.
- **Saved board (planned)** — A portable, user-owned snapshot of a composition and its image sources. Reopening it should work independently of the original Quick Session. See [storage choices](PRIVACY_AND_STORAGE.md#saved-boards-planned).

## Platform direction

Vision Board targets macOS and Windows from one shared codebase. Core domain and storage formats remain platform-neutral; platform-specific behavior belongs behind narrow boundaries such as app-data path resolution, process launching/termination, native integration, and distribution. macOS is the primary development and validation platform. Windows is a target, but is not yet tested or fully supported. Future distribution may produce separate platform artifacts. Application-data paths come from platform APIs; any OS-specific path shown in documentation is an example, not a portable contract.

## Implementation status

M1.1 runs a controlled browser fixture in an isolated profile alongside the native tray and Gallery placeholder. Java exposes a token-gated health endpoint. General browsing, image collection, Board, Viewer, recovery and saving are planned.

## Future directions

The initial capture slice targets ordinary HTML images. Video and additional capture methods can wait until the board workflow is proven. The app must respect access controls, including DRM and paywalls.

## What makes the prototype useful

Collecting a web image should require no naming, folder choice or decision about permanent storage. Show feedback immediately and keep browsing uninterrupted. Judge the complete workflow by how easily a user can compose a board and return to it later.

Future options include drag and drop or paste from another browser, source-only references, mixed image and video viewing, selected exports and optional local analysis. Keep ordinary browser credentials separate. These ideas can wait until the image workflow earns repeat use.
