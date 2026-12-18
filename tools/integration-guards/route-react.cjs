const path = require('node:path');

// Keep the card's integrity check while serving the pinned React files offline.
module.exports = async function routeReact(page) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:4174') return route.continue();
    const dependency = url.pathname.match(/^\/(react|react-dom)@18\.3\.1\/umd\//);
    if (url.hostname !== 'unpkg.com' || !dependency) return route.abort();
    const name = dependency[1];
    return route.fulfill({
      path: path.join(__dirname, 'node_modules', name, 'umd', name + '.development.js'),
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
    });
  });
};
