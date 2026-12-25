# Privacy and storage

## Quick Session

There is one active Quick Session in the MVP. It is intended to survive accidental closure, crashes, and machine restarts, while remaining temporary and explicitly user-cleared; persistence is not implemented in the scaffold. Use recoverable application-data storage, not OS disposable temp storage. Resolve the application root through platform APIs, then pass the resolved path to the appropriate application layer. For example, `~/Library/Application Support/Vision Board/Temporary Session/` is a macOS path illustration only, not a portable contract. Keep a versioned manifest, thumbnails, and cached media beneath the session directory where practical. Removing that directory manually should result in cleared restored state. The app may later offer **Reveal Temporary Session Folder**.

When implemented, use relative internal paths and generated portable local filenames; retain original filenames and URLs as metadata where useful. Finish media writes before committing manifest references. Use a safe replacement/atomic-move strategy where filesystem support permits, and define recovery for interrupted writes, corrupt manifests, and orphaned media. Serialize clearing with capture and writes. Surface deletion and write failures honestly. Do not build a generic storage framework for these requirements.

Do not put active Quick Session state in persistent SQLite or another hidden application database. SQLite is not required for this product direction. Future quit behavior should offer **Keep Session & Quit**, **Clear Session & Quit**, and **Cancel** when a session is active.

Clearing deletes app-managed session data. It is not a promise of forensic secure deletion; OS, filesystem, backup, or storage-device artifacts may exist outside app control.

**Clear Session** removes Quick Session manifest, media, and thumbnails. **Clear Browsing Data** clears the separate Vision Board Chromium profile and may remove cookies, site storage, and cache, signing the user out. Clearing the Quick Session does not clear browser traces. The complete browsing-data UI is future work. Do not maintain an application browsing-history database.

## Integrated browser profile

The M1.1 controlled browser uses a dedicated persistent Chromium profile, isolated from the user's normal browsers, trusted UI state, and Quick Session files. Site cookies, logins, and storage may persist across Vision Board restarts. Never import cookies from the user's normal browser.

## Saved boards (planned)

Saved boards are portable, user-owned and independent of the recoverable Quick Session. Users should be able to move, rename, reopen or delete them without a hidden permanent catalog. Avoid OS Recent Documents integration and hidden recent-board history by default. Clearing a session must leave saved boards and original local files untouched.

Both modes preserve frame positions, sizes, crop and in-frame zoom and pan. Retain provenance where available. Explain that saved URLs can contain sensitive information and that loading them contacts remote sites. Never include browser credentials.

- **References only** — Save original image links and layout. Remote content can change, expire or require access. If a local-only image lacks a remote link, explain the limitation and offer inclusion before saving. The policy for external local references remains open.
- **Include images** — Save copies of selected local originals and downloaded images within the portable board using relative internal references. Use included copies offline. Report any missing copies before claiming offline availability.

Per-image hybrid saving is a possible extension. Neither recovery nor a saved board may depend on the browser cache for offline copies.

The package format is future work; it is not implemented here.

## Future protection

Encrypted/protected packages are only a future possibility. No encryption or secure-deletion guarantee is implemented or promised by this scaffold.

## Prototype and privacy checks

M2–M5 may keep the collection and layout in memory before recovery ships. In that case do not write a session manifest or app-managed media cache, and disclose loss on quit or crash. Chromium can still retain website data. A disposable collection does not promise a trace-free browser.

Use non-sensitive fixtures during development. Keep media, full URLs, credentials and tokens out of diagnostic logs and crash reports. Leave telemetry off. Before personal use, review thumbnail locations, OS previews, clipboard behavior and background page activity. Ensure pending work cannot recreate cleared files. A combined disposable browsing mode remains an open product choice.
