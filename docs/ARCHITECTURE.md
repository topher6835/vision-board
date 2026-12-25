# Architecture

## Processes and responsibilities

```mermaid
flowchart LR
  Web[Remote web content] -->|unprivileged Chromium view| Electron[Electron main process]
  Renderer[React renderer] -->|narrow preload IPC when needed| Electron
  Electron -->|localhost HTTP + per-launch token| Java[Spring Boot application]
  Java --> Session[Temporary Session directory]
```

Electron owns Chromium/WebContentsView, browser navigation, browser sessions/cookies, browser events, and browser-context media acquisition. Java is the trusted application layer for Quick Session domain behavior, temporary session state, metadata, media validation/storage, and future package services. Keep capture metadata/provenance distinct from byte acquisition: Java may initially fetch ordinary public HTTP(S) media; Electron may later acquire bytes through the relevant Chromium session when request context is required, then provide them for Java to accept, validate, and store. Do not export normal-browser cookies or expose arbitrary privileged fetch IPC to remote content. Authenticated, blob, and video capture are future work.

The product targets macOS and Windows from one shared codebase. Keep core domain and storage formats platform-neutral and isolate OS-specific paths, process launching/tree termination, native integration, and distribution behind narrow boundaries. Resolve app-data paths through platform APIs and pass resolved paths to the owning layer. macOS is the primary development and validation platform; Windows is a target but is not yet tested or fully supported. Future distribution may produce separate artifacts from the shared source tree.

`desktop/main.cjs` launches Maven in development, creates a random token, passes it via environment to Spring Boot, and checks the authenticated health endpoint before creating the window. Startup fails closed if Maven exits, authentication fails, or the health check times out. The current scaffold filter requires a token on `/api/**`; before protected data endpoints are added, harden authentication to cover every backend HTTP request and verify path handling through a real server. Remote pages must never receive API access or the token.

The current development scaffold uses fixed loopback port `8765`; it may remain for browser-shell work. Before persistence, Java should bind a backend-selected dynamic loopback port; Electron must use the actual bound port rather than selecting and releasing a port in advance. Establish single-instance/session-writer ownership, stale/dead backend handling, and bounded behavior when the backend is lost before persistent writes. The readiness protocol remains open. On macOS, closing the last window leaves the app active and `activate` recreates the window without relaunching Maven. The Maven process runs in a separate process group so app quit can terminate the Maven/Spring process tree; cross-platform process behavior remains to be validated.

## Security boundaries

All three renderers use context isolation and sandboxing with Node integration disabled. Only the trusted toolbar and tray have a preload. Each command handler is scoped to its WebContents and checks sender, top frame, exact URL, action and arguments. Trusted documents use a nonce-based CSP. Both sessions deny permissions and downloads. All views deny new windows.

The persistent browser partition checks requests, frame navigations and redirects against the same HTTP(S) address policy used for address entry. Only HTTP port 80 and HTTPS port 443 are allowed. Direct requests and redirects to Vite (5173) or Java (8765) are rejected regardless of hostname. A permitted hostname may still resolve to a private or loopback server on a standard web port. Reject embedded credentials, literal IPs, single-label hosts and common local suffixes. This check does not resolve DNS or guarantee public IP destinations. Revisit the port boundary if application endpoints change. The browser receives no preload or backend credentials. Avoid sensitive sites during development.

## Native browser composition (M1.2)

The trusted BrowserWindow renders the navigation bar, start and error screens and Gallery. Electron main uses Chromium navigation history and sends current state to the toolbar. The page starts below the 56 DIP toolbar and beside the 48 DIP rail. Expanding to 360 DIP overlays the page without resizing it. Gallery hides the browser to retain page state. A hidden page may still run. F6 switches focus in Browse.

Closing a window closes both child WebContents. Session policy stays registered across macOS window reopens. The owner confirmed correct pointer routing with the tray expanded and collapsed on macOS. Keep BaseWindow as a fallback only if a concrete limitation emerges.

The integrated browser profile is persistent and separate from trusted UI state and Quick Session files. Its cookies, logins, and site storage may persist across Vision Board restarts. Quick Session clearing does not clear browser traces. Do not add an application-maintained browsing-history database. Clear Browsing Data, which may clear cookies/site storage/cache and sign users out, is a separate future capability from Clear Session.

## Future capture flow

When capture is implemented, browser-specific detection and capture metadata/provenance should pass through a small normalized request to Java, which owns session/domain behavior. Keep this abstraction small until more than one capture source exists. Standard images are the first planned source; adapters, drag/drop, paste, and extensions are future possibilities.

## Repository modules

- `desktop/`: Electron main/preload and Vite React/TypeScript renderer.
- `backend/`: Spring Boot Maven application.
- `docs/`: product and implementation constraints.

Production backend bundling, runtime packaging, and installers are not configured or decided. macOS and Windows may eventually have separate build artifacts from the shared codebase. Mutable application data must live outside packaged/read-only resources. Signing, notarization, installer design, and runtime packaging remain future decisions.

## First image prototype

The same Java-owned collection can start in memory and gain file recovery at M6. Keep item identity, provenance and capture status independent of storage. Do not build two storage frameworks. If Java fetches public images, restrict destinations to public HTTP(S) on every redirect, bound time, bytes and decoded dimensions, and validate image content before display. Keep sensitive URLs out of logs. Handle unavailable items without blocking the browser.

Before Java-dependent interactions, surface backend loss and stop affected operations. Apply the all-request authentication and live-server checks before any protected route, even if the collection is still in memory.

## Board and image sources (planned)

Keep image identity and provenance separate from presentation. An image can have an original URL, a source page and available local bytes. A placement refers to an image and records frame position and size plus the visible region within it. Changing the crop must leave source bytes intact. Recovery and portable saves must reproduce the same layout even if the image is loaded from a different copy.

The trusted UI handles direct manipulation. Java owns session state, validation and persistence. Keep local file access behind trusted user actions. Treat saved links and file references as untrusted input and apply the same acquisition checks on reopen. Rendering technology, coordinate representation and package format remain open.
