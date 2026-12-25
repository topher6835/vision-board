const { app, session, WebContentsView } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { address, isPage, bounds, validCommand } = require('./policy.cjs');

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
  return profile;
}

function restrict(contents, allowed, remote = false) {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const check = event => {
    if ((!remote && !event.isMainFrame) || !allowed(event.url)) event.preventDefault();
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
  const bar = window.webContents;
  const history = page.navigationHistory;
  let error = '';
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
  restrict(page, isPage, true);
  page.on('will-prevent-unload', event => event.preventDefault());
  page.on('login', (event, _details, _auth, callback) => {
    event.preventDefault();
    callback();
  });

  function snapshot() {
    const url = page.getURL();
    return {
      browsing, expanded, error, url: isPage(url) ? url : '',
      back: history.canGoBack(), forward: history.canGoForward(),
      loading: page.isLoadingMainFrame()
    };
  }

  function update() {
    if (window.isDestroyed() || page.isDestroyed() || bar.isDestroyed()) return;
    const state = snapshot();
    browser.setVisible(browsing && !!state.url && !error);
    if (bar.getURL() === ui) bar.send('board:navigation', state);
  }

  function focusCanvas() {
    if (browser.getVisible()) page.focus();
    else bar.focus();
  }

  page.on('did-navigate', (_event, _url, responseCode) => {
    // Only a committed HTTP response supersedes an earlier navigation failure.
    if (responseCode > 0) error = '';
    update();
  });
  page.on('did-navigate-in-page', update);
  page.on('did-stop-loading', update);
  page.on('did-start-navigation', details => {
    if (details.isMainFrame) {
      error = '';
      update();
    }
  });
  page.on('did-fail-load', (_event, code, _description, _url, main) => {
    if (!main || code === -3) return;
    error = 'Page unavailable. Check the address or try again.';
    update();
  });

  bar.ipc.handle('board:command', (event, ...args) => {
    if (!validCommand(event, bar, ui, args, true)) throw new Error('Invalid navigation command');
    const [action, input] = args;
    if (action === 'state' || !browsing) return snapshot();
    if (action === 'go') {
      const target = address(input);
      if (!target) return { ...snapshot(), invalid: true };
      // did-fail-load reports errors without exposing the URL in UI diagnostics.
      void page.loadURL(target).catch(() => {});
    }
    if (action === 'back' && history.canGoBack()) history.goBack();
    if (action === 'forward' && history.canGoForward()) history.goForward();
    if (action === 'reload' && isPage(page.getURL())) page.reload();
    return snapshot();
  });

  for (const contents of [bar, controls, page]) {
    contents.on('before-input-event', (event, input) => {
      if (!browsing || input.type !== 'keyDown') return;
      if ((process.platform === 'darwin' ? input.meta : input.control) && input.key.toLowerCase() === 'l') {
        event.preventDefault();
        bar.focus();
        bar.send('board:address');
      } else if (input.key === 'F6') {
        event.preventDefault();
        if (contents === controls) focusCanvas();
        else controls.focus();
      }
    });
  }
  controls.ipc.handle('board:command', (event, ...args) => {
    if (!validCommand(event, controls, trayUrl, args)) throw new Error('Invalid tray command');
    const [action] = args;
    if (action === 'expand' || action === 'collapse') {
      expanded = action === 'expand';
      layout();
      update();
      if (!expanded && browsing) focusCanvas();
    } else if (action !== 'state') {
      browsing = action === 'browse';
      update();
      if (browsing) focusCanvas();
      else controls.focus();
    }
    return { expanded, browsing };
  });

  window.contentView.addChildView(browser);
  window.contentView.addChildView(tray);
  window.on('resize', layout);
  layout();
  browser.setVisible(false);
  await Promise.all([window.loadURL(ui), controls.loadURL(trayUrl)]);
  if (!window.isDestroyed()) {
    window.show();
    bar.focus();
  }
}

module.exports = { configureProfiles, mountShell };
