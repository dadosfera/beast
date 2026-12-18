/* Portable timers for HTML presentations. All public durations are in seconds. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BeastPresentationTimers = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function seconds(value) {
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function format(value) {
    const s = seconds(value);
    return Math.floor(s / 60) + ':' + pad(s % 60);
  }

  function timeOfDay(value) {
    const s = seconds(value) % 86400;
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }

  function metric(id, label, ms, limit, warnAt) {
    const elapsed = seconds(ms / 1000);
    const ratio = limit ? elapsed / limit : 0;
    const extra = limit ? Math.max(0, elapsed - limit) : 0;
    return {
      id, label, elapsed, limit, extra,
      remaining: Math.max(0, limit - elapsed),
      progress: Math.min(1, ratio),
      state: !limit ? 'untimed' : extra ? 'over' : ratio >= warnAt ? 'warning' : 'normal'
    };
  }

  // Sample a monotonic source. Paint frequency, hidden tabs and scene changes
  // cannot change elapsed time. The host owns navigation and scheduling.
  /**
   * @param {{now?: () => number}} [options] Clock source in milliseconds.
   * @returns {{enter: Function, read: Function, setPaused: Function, reset: Function}}
   */
  function createClock({ now = () => performance.now() } = {}) {
    let last = now();
    let current = null;
    let slideMs = 0;
    let totalMs = 0;
    let paused = false;
    let limit = 0;
    let total = 0;
    let start = null;

    function sample() {
      const next = Math.max(last, now());
      if (!paused && limit) {
        slideMs += next - last;
        totalMs += next - last;
      }
      last = next;
    }

    function read() {
      sample();
      const slide = metric('slide', 'Slide', slideMs, limit, 0.8);
      const deck = metric('total', 'Total', totalMs, total, 0.9);
      return {
        id: current, paused, running: !paused && limit > 0,
        slide, total: deck, clocks: [slide, deck],
        planned: start === null || !limit ? null : { start, end: start + limit }
      };
    }

    function enter({ id, slideSeconds, totalSeconds, plannedStart }) {
      if (id == null) throw new TypeError('A slide id is required');
      sample();
      if (id !== current) slideMs = 0;
      current = id;
      limit = seconds(slideSeconds);
      total = seconds(totalSeconds);
      start = Number.isFinite(plannedStart) && plannedStart >= 0 ? seconds(plannedStart) : null;
      return read();
    }

    function setPaused(value) {
      sample();
      paused = Boolean(value);
      return read();
    }

    function reset() {
      last = now();
      slideMs = totalMs = 0;
      return read();
    }

    return { enter, read, setPaused, reset };
  }

  function text(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }

  function line(item) {
    if (!item.limit) return item.id === 'slide' ? 'Sem meta' : format(item.elapsed);
    if (item.extra) return format(item.limit) + ' +' + format(item.extra);
    return format(item.elapsed) + ' / ' + format(item.limit);
  }

  function describe(item) {
    return item.label + ' ' + format(item.elapsed) +
      (item.limit ? ', previsto ' + format(item.limit) : ', sem meta') +
      (item.extra ? ', acréscimo ' + format(item.extra) : '');
  }

  function renderTime(node, item) {
    node.dateTime = 'PT' + item.elapsed + 'S';
    node.setAttribute('aria-label', describe(item));
    node.dataset.state = item.state;
    text(node, line(item));
  }

  // Both components mount once and return an update function. Only static
  // markup is parsed. Host data is always written through DOM properties.
  /** @param {HTMLElement} element Empty mount point for the compact clock. */
  function SlideTimer(element) {
    element.classList.add('beast-slide-timer');
    element.setAttribute('role', 'timer');
    element.setAttribute('aria-live', 'off');
    element.innerHTML =
      '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
        '<circle cx="24" cy="24" r="21" stroke="currentColor" stroke-opacity=".15" stroke-width="4"/>' +
        '<circle class="bt-arc" cx="24" cy="24" r="21" pathLength="100" stroke="currentColor" ' +
        'stroke-width="4" stroke-linecap="round" stroke-dasharray="100" transform="rotate(-90 24 24)"/>' +
        '<g stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path class="bt-watch" d="M21 12h6m-3 0v3m0 5v5l4 2m4-9 2-2M34 25a10 10 0 1 1-20 0 10 10 0 1 1 20 0"/>' +
          '<path class="bt-stop" d="M20 17v14m8-14v14"/>' +
        '</g>' +
      '</svg>' +
      '<div><div><span>Slide</span> <time></time></div><div><span>Total</span> <time></time></div></div>';
    const arc = element.querySelector('.bt-arc');
    const times = element.querySelectorAll('time');
    return function update(state) {
      element.hidden = !state.slide.limit;
      if (element.hidden) return;
      element.dataset.state = state.slide.state;
      element.dataset.paused = String(state.paused);
      arc.setAttribute('stroke-dashoffset', String(100 * (1 - state.slide.progress)));
      arc.style.opacity = state.slide.progress ? '1' : '0';
      state.clocks.forEach((item, i) => renderTime(times[i], item));
      const label = (state.paused ? 'Pausado. ' : '') + state.clocks.map(describe).join('. ');
      element.setAttribute('aria-label', label);
      element.title = label;
    };
  }

  /**
   * @param {HTMLElement} element Empty mount point for the full panel.
   * @param {{onPause: (paused: boolean) => void, onReset: () => void}} actions
   */
  function TimerPanel(element, { onPause, onReset }) {
    element.classList.add('beast-timer-panel');
    element.setAttribute('role', 'region');
    element.setAttribute('aria-label', 'Timer avançado');
    element.innerHTML =
      '<div class="bt-meter"><div>Slide <time></time></div><progress aria-label="Slide"></progress></div>' +
      '<div class="bt-meter"><div>Total <time></time></div><progress aria-label="Total"></progress></div>' +
      '<div class="bt-plan"><span>Horário previsto do slide</span><strong></strong></div>' +
      '<div class="bt-budget"><span></span><strong></strong></div>' +
      '<div class="bt-actions"><button type="button">Pausar</button><button type="button">Zerar</button></div>';
    const meters = Array.from(element.querySelectorAll('.bt-meter'), node => ({
      time: node.querySelector('time'), progress: node.querySelector('progress')
    }));
    const plan = element.querySelector('.bt-plan');
    const range = plan.querySelector('strong');
    const budget = element.querySelector('.bt-budget span');
    const balance = element.querySelector('.bt-budget strong');
    const [pause, reset] = element.querySelectorAll('button');
    let paused = false;
    pause.onclick = () => onPause(!paused);
    reset.onclick = () => onReset();
    reset.title = 'Zerar o tempo do slide e o tempo total';
    return function update(state) {
      state.clocks.forEach((item, i) => {
        const { time, progress } = meters[i];
        renderTime(time, item);
        progress.hidden = !item.limit;
        progress.max = item.limit || 1;
        progress.value = Math.min(item.elapsed, progress.max);
        progress.dataset.state = item.state;
      });
      plan.hidden = !state.planned;
      if (state.planned) text(range, timeOfDay(state.planned.start) + ' – ' + timeOfDay(state.planned.end));
      const total = state.total;
      text(budget, state.paused ? 'Pausado' : !state.slide.limit ? 'Aguardando' :
        total.extra ? 'Acréscimo total' : total.limit ? 'Tempo restante' : 'Tempo decorrido');
      text(balance, total.extra ? '+' + format(total.extra) : format(total.limit ? total.remaining : total.elapsed));
      balance.dataset.state = total.state;
      paused = state.paused;
      text(pause, paused ? 'Retomar' : 'Pausar');
      pause.disabled = !state.slide.limit && !state.paused;
    };
  }

  return { createClock, SlideTimer, TimerPanel, format, timeOfDay };
});
