const { isIP } = require('node:net');

// Default web ports only. This excludes Vite and Java even through host aliases.
function isPage(value) {
  let url;
  try { url = new URL(value); } catch { return false; }
  const host = url.hostname.replace(/\.$/, '');
  return ['http:', 'https:'].includes(url.protocol) &&
    !url.port && !url.username && !url.password &&
    host.includes('.') && !isIP(host) && !host.startsWith('[') &&
    !/(^|\.)(localhost|local|internal)$/.test(host);
}

function address(value) {
  const input = value.trim();
  if (!input || /[\x00-\x1f\\]/.test(input)) return null;
  const url = /^[a-z][\w+.-]*:/i.test(input) ? input : 'https://' + input;
  return isPage(url) ? new URL(url).href : null;
}

function bounds(width, height, expanded) {
  const rail = 48;
  const toolbar = 56;
  return {
    browser: { x: rail, y: toolbar, width: width - rail, height: height - toolbar },
    tray: { x: 0, y: 0, width: expanded ? 360 : rail, height }
  };
}

function validCommand(event, sender, url, args, toolbar = false) {
  if (event.sender !== sender || event.senderFrame !== sender.mainFrame ||
      event.senderFrame?.url !== url) return false;
  if (toolbar && args[0] === 'go') {
    return args.length === 2 && typeof args[1] === 'string' && args[1].length <= 8192;
  }
  const actions = toolbar ? ['state', 'back', 'forward', 'reload']
    : ['state', 'expand', 'collapse', 'browse', 'gallery'];
  return args.length === 1 && actions.includes(args[0]);
}

module.exports = { address, isPage, bounds, validCommand };
