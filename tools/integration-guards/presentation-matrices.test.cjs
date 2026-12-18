const test = require('node:test');
const assert = require('node:assert/strict');
const render = require('./render-bundle.cjs');

const common = { caption: 'Leitura', rowHeader: 'Critério', missing: 'A medir' };

test('state descriptions stay paired and user text is escaped', () => {
  const html = render('StateComparison', {
    ...common,
    currentLabel: 'Hoje',
    futureLabel: 'Depois',
    className: 'demo',
    dir: 'rtl',
    rows: [
      { id: 'a', label: 'Registro', current: '<cartão>', future: 'Senha' },
      { id: 'b', label: 'Entrega', current: 'Balcão', future: null },
    ],
  });
  assert.match(html, /beast-matrix--states demo/);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /<caption>Leitura<\/caption>/);
  assert.match(html, /<th scope="col">Hoje<\/th><th scope="col">Depois<\/th>/);
  assert.match(html, /<th scope="row">Registro<\/th><td>&lt;cartão&gt;<\/td><td>Senha<\/td>/);
  assert.match(html, /<td>Balcão<\/td><td>A medir<\/td>/);
});

test('metrics preserve zero, null gaps and caller formatting in horizon order', () => {
  const html = render('HorizonMetrics', {
    ...common,
    horizons: ['Primeiro', 'Segundo', 'Terceiro'],
    rows: [{ id: 'a', label: 'Fila', values: [0, undefined, '1,5 min'] }],
  });
  assert.equal((html.match(/scope="col"/g) || []).length, 4);
  assert.match(html, /Primeiro.*Segundo.*Terceiro/);
  assert.match(html, /<td>0<\/td><td>A medir<\/td><td>1,5 min<\/td>/);
});

test('empty data does not leave orphan headings', () => {
  for (const name of ['StateComparison', 'HorizonMetrics']) assert.equal(render(name, { rows: [] }), '');
});
