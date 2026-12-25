const { app, session, WebContentsView } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { readFile } = require('node:fs/promises');
const { home, isPage, bounds, validCommand } = require('./policy.cjs');

const isolated = { sandbox: true, contextIsolation: true, nodeIntegration: false };

function denyCapabilities(profile) {
  profile.setPermissionCheckHandler(() => false);
  profile.setPermissionRequestHandler((_contents, _permission, respond) => respond(false));
  profile.setDevicePermissionHandler(() => false);
  profile.setDisplayMediaRequestHandler((_request, respond) => respond(null));
  profile.on('will-download', event => event.preventDefault());
}

// Session handlers live for the app lifetime, including macOS window reopens.
function configureProfiles() {
  const profile = session.fromPartition('persist:vision-board-browser');
  denyCapabilities(session.defaultSession);
  denyCapabilities(profile);
  profile.webRequest.onBeforeRequest(({ url }, respond) => respond({ cancel: !isPage(url) }));
  profile.protocol.handle('board-test', async request => {
    if (!isPage(request.url)) return new Response(null, { status: 404 });
    const html = await readFile(path.join(__dirname, 'fixture.html'));
    return new Response(html, { headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"
    } });
  });
  return profile;
}

function restrict(contents, allowed) {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const check = event => {
    if (!event.isMainFrame || !allowed(event.url)) event.preventDefault();
  };
  contents.on('will-frame-navigate', check);
  contents.on('will-redirect', check);
}

async function mountShell(window, profile) {
  const ui = app.isPackaged
    ? pathToFileURL(path.join(__dirname, 'dist/index.html')).href
    : 'http://127.0.0.1:5173/';
  const trayUrl = ui + '?tray';
  const browser = new WebContentsView({ webPreferences: {
    ...isolated, session: profile, devTools: false, disableDialogs: true
  } });
  const tray = new WebContentsView({ webPreferences: {
    ...isolated, preload: path.join(__dirname, 'preload.cjs')
  } });
  const page = browser.webContents;
  const controls = tray.webContents;
  let expanded = false;
  let browsing = true;

  function layout() {
    const [width, height] = window.getContentSize();
    const rects = bounds(width, height, expanded);
    browser.setBounds(rects.browser);
    tray.setBounds(rects.tray);
  }

  window.once('closed', () => {
    window.off('resize', layout);
    for (const contents of [controls, page]) {
      if (!contents.isDestroyed()) contents.close();
    }
  });
  restrict(window.webContents, url => url === ui);
  restrict(controls, url => url === trayUrl);
  restrict(page, isPage);
  // F6 moves between native surfaces without exposing a browser preload.
  for (const contents of [page, controls]) {
    contents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown' || input.key !== 'F6' || !browsing) return;
      event.preventDefault();
      if (contents === page) controls.focus();
      else page.focus();
    });
  }
  controls.ipc.handle('board:command', (event, ...args) => {
    if (!validCommand(event, controls, trayUrl, args)) throw new Error('Invalid tray command');
    const [action] = args;
    if (action === 'expand' || action === 'collapse') {
      expanded = action === 'expand';
      layout();
      if (!expanded && browsing) page.focus();
    } else if (action !== 'state') {
      browsing = action === 'browse';
      browser.setVisible(browsing);
      if (browsing) page.focus();
      else controls.focus();
    }
    return { expanded, browsing };
  });

  window.contentView.addChildView(browser);
  window.contentView.addChildView(tray);
  window.on('resize', layout);
  layout();
  await Promise.all([window.loadURL(ui), page.loadURL(home), controls.loadURL(trayUrl)]);
  if (!window.isDestroyed()) {
    window.show();
    page.focus();
  }
}

module.exports = { configureProfiles, mountShell };
