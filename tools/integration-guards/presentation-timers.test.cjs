const test = require('node:test');
const assert = require('node:assert/strict');
const { createClock, format, timeOfDay } = require('../../packages/design-system/presentation/timers.js');

function setup() {
  let ms = 0;
  const clock = createClock({ now: () => ms });
  const enter = (id, limit = 60, total = 180) =>
    clock.enter({ id, slideSeconds: limit, totalSeconds: total, plannedStart: 86380 });
  return { clock, enter, wait: duration => { ms += duration; } };
}

test('a cover and other untimed slides do not consume the budget', () => {
  const { clock, enter, wait } = setup();
  enter('cover', 0);
  wait(85000);
  assert.equal(enter('b').total.elapsed, 0);
  wait(2400);
  assert.equal(enter('hold', 0).planned, null);
  wait(60000);
  assert.equal(clock.read().total.elapsed, 2);
  assert.equal(enter('a').slide.elapsed, 0);
  wait(600);
  assert.equal(clock.read().total.elapsed, 3);
});

test('a direct jump starts the clock and another scene keeps the current slide', () => {
  const { clock, enter, wait } = setup();
  enter('c');
  wait(8500);
  assert.equal(enter('c').slide.elapsed, 8);
  wait(500);
  assert.equal(enter('b').slide.elapsed, 0);
  wait(1000);
  assert.deepEqual(clock.read().clocks.map(c => [c.id, c.elapsed]), [['slide', 1], ['total', 10]]);
});

test('a view change replaces targets without charging or erasing the elapsed time', () => {
  const { enter, wait } = setup();
  enter('talk');
  wait(42000);
  const state = enter('talk', 30, 90);
  assert.equal(state.slide.limit, 30);
  assert.equal(state.total.limit, 90);
  assert.equal(state.total.elapsed, 42);
  assert.equal(state.slide.extra, 12);
  assert.equal(state.slide.progress, 1);
  assert.equal(state.total.remaining, 48);
  assert.equal(timeOfDay(state.planned.end), '00:00:10');
});

test('manual pause survives slide changes and reset preserves pause', () => {
  const { clock, enter, wait } = setup();
  enter('first');
  wait(4000);
  clock.setPaused(true);
  wait(5000);
  enter('second');
  wait(3000);
  assert.equal(clock.read().total.elapsed, 4);
  assert.equal(clock.read().slide.elapsed, 0);
  assert.equal(clock.reset().paused, true);
  wait(2000);
  assert.equal(clock.setPaused(false).total.elapsed, 0);
  wait(2000);
  assert.equal(clock.read().slide.elapsed, 2);
  assert.equal(clock.reset().slide.elapsed, 0);
  assert.equal(clock.read().total.elapsed, 0);
  wait(1000);
  assert.equal(clock.read().total.elapsed, 1);
});

test('independent warning thresholds and additional time with no negative values', () => {
  const { clock, enter, wait } = setup();
  enter('summary', 100, 100);
  wait(80000);
  assert.deepEqual(clock.read().clocks.map(c => c.state), ['warning', 'normal']);
  wait(10000);
  assert.equal(clock.read().total.state, 'warning');
  wait(10000);
  assert.equal(clock.read().slide.extra, 0);
  wait(6200);
  for (const c of clock.read().clocks) {
    assert.equal(c.state, 'over');
    assert.equal(c.remaining, 0);
    assert.equal(c.extra, 6);
    assert.equal(c.progress, 1);
  }
});

test('slow renders, stale clock readings and empty targets are safe', () => {
  const { clock, enter, wait } = setup();
  enter('example');
  wait(120900);
  assert.equal(clock.read().slide.elapsed, 120);
  wait(-2000);
  assert.equal(clock.read().slide.elapsed, 120);
  assert.equal(clock.enter({ id: 'break', slideSeconds: NaN }).running, false);
  assert.throws(() => clock.enter({}), TypeError);
  assert.equal(format(59.999), '0:59');
  assert.equal(format(3600), '60:00');
  assert.equal(format(-4), '0:00');
});
