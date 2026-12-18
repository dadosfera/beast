const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const root = path.resolve(__dirname, '../../packages/design-system');
const { namespace } = JSON.parse(fs.readFileSync(path.join(root, '_ds_manifest.json'), 'utf8'));
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(root, '_ds_bundle.js'), 'utf8'), { window, React });
const components = window[namespace];
assert.equal(components.__errors.length, 0, 'The bundle failed to initialize');

module.exports = (name, props) => renderToStaticMarkup(React.createElement(components[name], props));
