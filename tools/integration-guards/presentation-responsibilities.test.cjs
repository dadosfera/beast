const test = require('node:test');
const assert = require('node:assert/strict');
const render = require('./render-bundle.cjs');

const stack = {
  label: 'Oficina',
  modulesLabel: 'Módulos',
  servicesLabel: 'Serviços',
  equivalentLabel: 'Referência',
  modules: [{ id: 'x', name: 'Pedidos' }],
  services: [
    { id: 'a', name: 'Agenda', purpose: 'Planejar', equivalent: 'Calendário' },
    { id: 'b', name: 'Fila', purpose: 'Ordenar' },
  ],
};

test('an equivalent is qualified and stays with its service', () => {
  const html = render('ServiceStack', stack);
  assert.match(html, /<figcaption>Oficina<\/figcaption>.*Pedidos.*Serviços/);
  assert.match(
    html,
    /<dt>Agenda<\/dt><dd>Planejar<\/dd>.*Referência.*Calendário.*<dt>Fila<\/dt><dd>Ordenar<\/dd><\/div>/,
  );
  assert.equal(html.match(/Referência/g).length, 1);
});

test('empty layers and empty groups are omitted', () => {
  assert.doesNotMatch(render('ServiceStack', { ...stack, modules: [] }), /Módulos|<ul/);
  assert.doesNotMatch(render('ServiceStack', { ...stack, services: [] }), /Serviços|<dl/);
  assert.equal(render('ServiceStack', { modules: [], services: [] }), '');
  assert.equal(render('PartnerRoles', { partners: [] }), '');
});

test('partner roles survive missing tasks and rich content stays with its owner', () => {
  const html = render('PartnerRoles', {
    label: 'Participantes',
    dir: 'rtl',
    className: 'demo',
    partners: [
      { id: 'a', name: 'Escola', role: 'Triagem', responsibilities: [] },
      {
        id: 'b',
        name: 'Oficina',
        role: 'Reparo',
        responsibilities: [{ id: 'task', content: require('react').createElement('em', null, '<ajuste>') }],
      },
    ],
  });
  assert.match(html, /aria-label="Participantes"/);
  assert.match(html, /beast-partners demo/);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /<dt>Escola<\/dt><dd><strong>Triagem<\/strong><\/dd><\/div>/);
  assert.match(html, /<dt>Oficina<\/dt>.*Reparo.*<li><em>&lt;ajuste&gt;<\/em><\/li>/);
});
