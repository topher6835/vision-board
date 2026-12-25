const test = require('node:test');
const assert = require('node:assert/strict');
const { address, isPage, bounds, validCommand } = require('./policy.cjs');

test('addresses default to HTTPS and accept ordinary web links', () => {
  assert.equal(address(' example.org/path?q=1 '), 'https://example.org/path?q=1');
  assert.equal(address('http://example.org:80'), 'http://example.org/');
  assert.equal(address('file:///tmp'), null);
  assert.equal(address('javascript:alert(1)'), null);
  assert.equal(address('hello world'), null);
});

test('deny local literals, credentials, app ports and non-web protocols', () => {
  for (const url of ['http://localhost.', 'https://a.localhost/', 'http://127.1',
    'http://[::1]/', 'http://0x7f000001', 'https://user@example.org', 'file:///tmp/',
    'mailto:test@example.invalid', 'http://127.0.0.1:8765/api/health',
    'http://alias.example:5173/', 'https://alias.example:8765/', 'ws://localhost:8765'])
    assert.equal(isPage(url), false);
});

test('tray overlays a stable canvas down to minimum width', () => {
  for (const width of [640, 1100]) {
    const open = bounds(width, 450, true);
    const closed = bounds(width, 450, false);
    assert.deepEqual(open.browser, closed.browser);
    assert.equal(open.browser.width, width - 48);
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
  assert.ok(!validCommand(event, tray, "wrong", ['state']));
});

test('navigation and tray actions stay separate', () => {
  const url = 'http://127.0.0.1:5173/';
  const sender = { mainFrame: { url } };
  const event = { sender, senderFrame: sender.mainFrame };
  const valid = args => validCommand(event, sender, url, args, true);
  assert.ok(valid(['go', 'example.org']));
  for (const args of [['go'], ['go', {}], ['go', 'a', 'b'], ['expand'], ['reload', 1]]) {
    assert.ok(!valid(args));
  }
  assert.ok(!validCommand(event, sender, url, ['go', 'example.org']));
});

test('redirect targets cannot use application ports even through hostname aliases', () => {
  const start = 'https://example.org/';
  assert.ok(isPage(start));
  for (const host of ['127.0.0.1', 'alias.test']) {
    for (const port of [5173, 8765]) {
      const target = new URL(`//${host}:${port}/`, start);
      assert.equal(isPage(target.href), false);
    }
  }
});
