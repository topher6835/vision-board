const test = require('node:test');
const assert = require('node:assert/strict');
const { home, isPage, bounds, validCommand } = require('./policy.cjs');

test('only exact fixture pages are allowed', () => {
  assert.ok(isPage(home));
  assert.ok(isPage(home + 'second'));
  for (const url of [home + '?x', home + 'other', 'board-test://fixture.invalid/',
    'file:///tmp/', 'mailto:test@example.invalid', 'http://127.0.0.1:8765/api/health',
    'http://127.0.0.1:5173/', 'https://example.invalid/']) assert.equal(isPage(url), false);
});

test('tray overlays a stable canvas down to minimum width', () => {
  for (const width of [640, 1100]) {
    const open = bounds(width, 450, true);
    const closed = bounds(width, 450, false);
    assert.deepEqual(open.browser, closed.browser);
    assert.equal(open.browser.width, width);
    assert.deepEqual(open.tray, { x: 0, y: 0, width: 360, height: 450 });
    assert.equal(closed.tray.width, 48);
  }
});

test('commands require the registered tray, top frame, URL and one known action', () => {
  const url = 'http://127.0.0.1:5173/?tray';
  const tray = { mainFrame: { url } };
  const event = { sender: tray, senderFrame: tray.mainFrame };
  assert.ok(validCommand(event, tray, url, ['expand']));
  for (const args of [[], ['open'], [{}], ['expand', 1]]) assert.ok(!validCommand(event, tray, url, args));
  assert.ok(!validCommand({ ...event, sender: {} }, tray, url, ['state']));
  assert.ok(!validCommand({ ...event, senderFrame: { url } }, tray, url, ['state']));
  assert.ok(!validCommand(event, tray, home, ['state']));
});
