import React, { useState, useEffect, useRef } from 'react';
import { Scene } from '../motion/MotionStage.jsx';
import { Reveal } from '../motion/Motion.jsx';

export function PresentationControl({ href, children, className = '', ...props }) {
  const classes = ['beast-control', className].filter(Boolean).join(' ');
  if (href !== undefined) return <a href={href} className={classes} {...props}>{children}</a>;
  return <button type="button" className={classes} {...props}>{children}</button>;
}

export function MilestoneTimeline({ items, value, onChange, label }) {
  function navigate(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    event.stopPropagation();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
    onChange(items[next].id);
    buttons[next].focus();
  }
  return <ol onKeyDown={navigate} className="beast-milestones" aria-label={label}>
    {items.map(item => <li key={item.id} data-current={item.current || undefined}>
      <PresentationControl aria-current={item.current ? 'date' : undefined} aria-pressed={item.id === value}
        onClick={() => onChange(item.id)}>{item.label}</PresentationControl>
    </li>)}
  </ol>;
}

export function FlowConnector({ fork = false }) {
  const route = fork ? 'M1 12 H18 Q22 12 25 8 L32 3 H39 M34 1 L39 3 L36 7 M18 12 Q22 12 25 16 L32 21 H39 M34 17 L39 21 L35 23'
    : 'M1 12 H39 M33 6 L39 12 L33 18';
  return <svg className="beast-connector" aria-hidden="true" viewBox="0 0 42 24">
    <path className="motion motion-draw" pathLength="1" d={route} />
  </svg>;
}

// Each destination owns its incoming arrow. The first frame contains only the source.
// Within the newly revealed scene the arrow finishes drawing before the node enters.
export function StageFlow({ stages, label }) {
  return <div className="beast-flow" role="group" aria-label={label}>
    {stages.map((stage, index) => <Scene as="div" key={stage.id} index={index + 1} style={{ display: 'contents', '--motion-scene-index': Math.max(0, index - 1) }}>
      {index > 0 && <FlowConnector fork={stage.fork} />}
      <Reveal variant={index ? 'fade' : 'none'} className="beast-flow-node"
        style={index ? { animationDelay: 'calc(var(--motion-delay) + var(--motion-duration-draw))' } : undefined}>
        {stage.content}
      </Reveal>
    </Scene>)}
  </div>;
}

// Keep the animation tied to the selected marker across wrapping and viewport changes.
// Timings come from CSS animations. Cancelling the effect cancels both phases.
export function EvidenceCollector({ items, label, target, active = true, autoAdvance = false }) {
  const [selected, setSelected] = useState(items[0]?.id);
  const [pinned, setPinned] = useState(false);
  const [cycle, setCycle] = useState(0);
  const root = useRef(null);
  const current = items.find(item => item.id === selected) || items[0];
  const currentId = current?.id;
  const nextId = items.length ? items[(items.indexOf(current) + 1) % items.length].id : undefined;
  useEffect(() => {
    if (!active || !currentId) return;
    const element = root.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function layout() {
      element.removeAttribute('data-phase');
      if (preference.matches) return;
      const marker = element.querySelector('[aria-pressed="true"]').getBoundingClientRect();
      const core = element.querySelector('.beast-processor').getBoundingClientRect();
      element.style.setProperty('--collect-x', (marker.left + marker.width / 2 - core.left - core.width / 2) + 'px');
      element.style.setProperty('--collect-y', (marker.top + marker.height / 2 - core.top - core.height / 2) + 'px');
      // Commit the resting frame before replay, including a second click on the same marker.
      element.getBoundingClientRect();
      element.dataset.phase = 'collect';
    }
    function advance(event) {
      if (event.animationName === 'beast-transfer') element.dataset.phase = 'process';
      if (event.animationName === 'beast-process') {
        element.dataset.phase = 'ready';
        if (autoAdvance && !pinned && nextId !== currentId) setSelected(nextId);
      }
    }
    const observer = new ResizeObserver(layout);
    observer.observe(element);
    preference.addEventListener('change', layout);
    element.addEventListener('animationend', advance);
    layout();
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', layout);
      element.removeEventListener('animationend', advance);
      element.removeAttribute('data-phase');
    };
  }, [active, currentId, nextId, autoAdvance, pinned, cycle]);
  const choose = id => {
    setPinned(true);
    setSelected(id);
    setCycle(value => value + 1);
  };
  return <div ref={root} className="beast-evidence">
    <MilestoneTimeline items={items} label={label} value={currentId} onChange={choose} />
    <div className="beast-processor"><i aria-hidden="true" />{target}</div>
    <div className="beast-overlay" key={currentId}>{current?.content}</div>
  </div>;
}

export function PresenterNotes({ id, open, title, children, clocks = [], controls }) {
  return <aside id={id} hidden={!open} aria-label={title}>
    <div className="beast-media-grid">
      <div className="beast-flow-node"><strong>{title}</strong><div>{children}</div></div>
      <div className="beast-flow-node">
        {clocks.map(clock => {
          const seconds = Math.max(0, Math.floor(clock.elapsed));
          const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
          return <div key={clock.id}>
            <span>{clock.label} </span><time dateTime={'PT' + seconds + 'S'}>{time}</time>
            {clock.limit > 0 && <progress aria-label={clock.label} max={clock.limit} value={Math.min(seconds, clock.limit)} />}
          </div>;
        })}
        {controls}
      </div>
    </div>
  </aside>;
}

export function OverlaySequence({ frames, label, intervalMs, active = true }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const selected = Math.min(index, frames.length - 1);
  useEffect(() => {
    if (!active || paused || frames.length < 2 || !(intervalMs > 0)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    function schedule() {
      clearInterval(timer);
      if (!preference.matches) timer = setInterval(() => setIndex(value => (value + 1) % frames.length), intervalMs);
    }
    preference.addEventListener('change', schedule);
    schedule();
    return () => { clearInterval(timer); preference.removeEventListener('change', schedule); };
  }, [active, paused, frames.length, intervalMs]);
  if (!frames.length) return null;
  return <div role="group" aria-label={label}>
    <div className="beast-overlay">{frames.map((frame, i) => <div key={frame.id} hidden={i !== selected}>
      {frame.content}
    </div>)}</div>
    <div className="beast-control-group">{frames.map((frame, i) =>
      <PresentationControl key={frame.id} aria-pressed={i === selected} onClick={() => { setPaused(true); setIndex(i); }}>
        {frame.label}
      </PresentationControl>)}</div>
  </div>;
}
