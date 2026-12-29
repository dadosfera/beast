const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const sass = require('sass');

for (const exportMode of [false, true]) {
  test(`theme registration shares state and preserves inheritance (export=${exportMode})`, () => {
    const { css } = sass.compileString(
      `
      @use 'sass:map';
      @use 'src/framework/theme/styles/theming-variables' as state with (
        $nb-theme-export-mode: ${exportMode},
        $nb-enable-css-custom-properties: false
      );
      @use 'src/framework/theme/styles/theming' as *;
      @use 'src/framework/theme/styles/themes/default';
      @use 'src/framework/theme/styles/core/theming/register';

      $registered: nb-register-theme((test-color: rebeccapurple), test-parent, default);
      $registered: nb-register-theme((test-size: 17px), test-child, test-parent);
      state.$nb-theme-name: test-child;

      .probe {
        color: nb-theme(test-color);
        width: nb-theme(test-size);
        registered: map.has-key(state.$nb-themes, test-child);
        exported: map.has-key(state.$nb-themes-export, test-child);
      }
    `,
      { loadPaths: [path.resolve(__dirname, '../..')], logger: sass.Logger.silent },
    );

    assert.match(css, /color: rebeccapurple/);
    assert.match(css, /width: 17px/);
    assert.match(css, /registered: true/);
    assert.match(css, new RegExp(`exported: ${exportMode}`));
  });
}
