# Vision Board

Vision Board is a private, local-first desktop project for arranging images on a freeform board. The goal is to collect images, move and resize their frames, crop and zoom within each frame, then save the layout with original links or included images for offline use.

The macOS M1.1 proof combines an isolated two-page browser fixture, a native overlay tray and a Gallery placeholder. General browsing, collection, board editing, recovery and saving remain planned.

Vision Board targets macOS and Windows from one shared codebase. macOS is the primary development and validation platform; Windows is not yet tested or fully supported. Future builds may produce separate platform artifacts. Application-data paths will come from platform APIs rather than hardcoded OS paths.

Start with [current status and next task](docs/STATUS.md), then see the [roadmap](docs/MVP.md), [workflow](docs/WORKFLOW.md) and [validation guide](docs/TESTING.md).

Design references include [product](docs/PRODUCT.md), [UX](docs/UX.md), [architecture](docs/ARCHITECTURE.md), [privacy and storage](docs/PRIVACY_AND_STORAGE.md) and [decisions](docs/DECISIONS.md).

## Stack

- Desktop: Electron, React, TypeScript, Vite, Tailwind CSS
- Backend: Java 21, Spring Boot, Maven

## Repository

```text
desktop/   Electron main/preload and React renderer
backend/   Spring Boot application and tests
docs/      Product, architecture, privacy, UX, MVP, and decisions
```

## Prerequisites

Install Java 21, Maven 3.9+, Node.js 22.12.0 or newer, and npm. The project pins Electron 44.12.2, Vite 8.4.2 and `@vitejs/plugin-react` 6.1.1. The current development commands are set up for macOS/Linux shells; Windows has not yet been validated.

## Development

From the repository root:

```sh
npm ci
cd backend && mvn test && cd ..
npm run typecheck
npm run build
npm run dev
```

`npm run dev` starts Electron only after Vite binds to `127.0.0.1:5173`. If that port is occupied, startup stops. Electron starts `mvn -f backend/pom.xml spring-boot:run`, generates a per-launch random token, passes it to the backend, and waits for the authenticated health endpoint on `127.0.0.1:8765` before opening the renderer. If the backend exits, rejects authentication, or misses the 30-second deadline, Electron shows a native startup error and exits without opening the renderer. On macOS the app remains active when its last window closes; activating it again recreates the window without starting another backend. On macOS the Maven process is started in its own process group; app quit or the first `SIGINT`/`SIGTERM` (including Ctrl+C during development) sends that group `SIGTERM` and escalates to `SIGKILL` after two seconds if it remains. A second termination signal force-exits the desktop process and backend group. Maven logs appear in the terminal. The API currently exposes only `GET /api/health`; the scaffold filter requires `X-App-Token` on `/api/**`. Before protected data endpoints are added, harden this to authenticate every backend HTTP request and verify path handling through the real server. Do not expose the server on a public interface.

After quitting the development app, check both ports for remaining listeners.

```sh
lsof -nP -iTCP:5173 -iTCP:8765 -sTCP:LISTEN
```

Expect no output for either port.

`npm run build` compiles the renderer into `desktop/dist`. Production Java packaging and installer bundling are not configured yet; development startup is the supported integrated path for this scaffold.

## Status

Use the top left button to toggle the tray and the second to switch between Browse and Gallery. F6 moves focus between the page and tray in Browse. Use sample text only. The isolated Chromium profile can retain site data across launches.

Run `node --test desktop/policy.test.cjs` for the policy checks. See [manual acceptance](docs/TESTING.md#browser-and-tray) and [current evidence](docs/STATUS.md) before enabling general browsing.
