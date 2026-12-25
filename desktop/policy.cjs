const home = 'board-test://fixture/';
const pages = [home, home + 'second'];

function isPage(url) {
  return pages.includes(url);
}

function bounds(width, height, expanded) {
  const trayWidth = expanded ? 360 : 48;
  return {
    browser: { x: 0, y: 0, width, height },
    tray: { x: 0, y: 0, width: trayWidth, height }
  };
}

function validCommand(event, tray, url, args) {
  return event.sender === tray && event.senderFrame === tray.mainFrame &&
    event.senderFrame?.url === url && args.length === 1 &&
    ['state', 'expand', 'collapse', 'browse', 'gallery'].includes(args[0]);
}

module.exports = { home, isPage, bounds, validCommand };
