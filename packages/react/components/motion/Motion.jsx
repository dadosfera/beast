import React from 'react';

// Motion primitives over tokens/motion.css. Reveal puts an entrance, an ambient loop or hover feedback on any element;
// Stagger gives consecutive children their place in the stagger without wrapping them (flex and grid stay intact).
const COMBINED = { float: 'pop-float', pulse: 'pop-pulse', 'pulse-primary': 'pop-pulse-primary' };
const names = (...parts) => parts.filter(Boolean).join(' ');

export function Reveal({ as: Tag = 'div', variant = 'rise', order = 0, scene, loop, hover, className, style, children, ...rest }) {
  const entrance = Boolean(variant) && variant !== 'none';
  // An entrance and a loop both own `animation`; only pop has combined classes. Any other pair keeps the entrance.
  const entranceName = entrance && variant === 'pop' && COMBINED[loop] ? COMBINED[loop] : variant;
  return (
    <Tag
      className={names(
        entrance && 'motion', entrance && `motion-${entranceName}`, !entrance && loop && `motion-loop-${loop}`,
        scene && `motion-scene-${scene}`, hover && `motion-hover-${hover}`, className,
      )}
      style={entrance && order ? { '--motion-order': order, ...style } : style} {...rest}>
      {children}
    </Tag>
  );
}

export function Stagger({ children, variant = 'rise', from = 0, step = 1, scene }) {
  let position = 0;
  return React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    const order = from + step * position;
    position += 1;
    return React.cloneElement(child, {
      className: names('motion', `motion-${variant}`, scene && `motion-scene-${scene}`, child.props.className),
      style: order ? { '--motion-order': order, ...child.props.style } : child.props.style,
    });
  });
}

/** Decorative drifting dots with alternating radius pulses. Position the parent. */
export function DotField({ className, style, variant = 'organized', interactionWave = false } = {}) {
  const field = React.useRef(null);
  React.useEffect(() => {
    if (variant !== 'organic' || !interactionWave) return;
    const element = field.current;
    const scene = element.parentElement;
    const preference = window.matchMedia('screen and (prefers-reduced-motion: no-preference)');
    let wave;
    const cancelWave = () => wave?.cancel();
    const startWave = event => {
      if (!preference.matches || event.repeat) return;
      cancelWave();
      wave = element.animate(
        [{ '--beast-dot-wave-row': '-15' }, { '--beast-dot-wave-row': '115' }],
        { duration: 1250, easing: 'linear' },
      );
    };
    scene.addEventListener('click', startWave);
    scene.addEventListener('keydown', startWave);
    preference.addEventListener('change', cancelWave);
    return () => {
      cancelWave();
      scene.removeEventListener('click', startWave);
      scene.removeEventListener('keydown', startWave);
      preference.removeEventListener('change', cancelWave);
    };
  }, [variant, interactionWave]);
  return <span ref={field} aria-hidden="true" className={names('motion-dot-field', variant === 'organic' && 'motion-dot-field-organic', className)} style={style} />;
}

/** Canvas lights driven by the actual positions of moving background clouds. */
export function CloudLights({ cloudSelector, width = 1600, height = 900, maxRadius = 3, className, style }) {
  const canvas = React.useRef(null);
  React.useEffect(() => {
    const element = canvas.current;
    const scene = element.parentElement;
    const ctx = element.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia('screen and (prefers-reduced-motion: no-preference)');
    let frame;
    let wave = -Infinity;
    const excite = event => {
      if (motion.matches && !event.repeat) wave = performance.now();
    };
    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      const bounds = element.getBoundingClientRect();
      if (bounds.width && bounds.height) {
        const clouds = [...scene.querySelectorAll(cloudSelector)].map(cloud => {
          const rect = cloud.getBoundingClientRect();
          return {
            x: (rect.left + rect.width / 2 - bounds.left) * width / bounds.width,
            y: (rect.top + rect.height / 2 - bounds.top) * height / bounds.height,
            radius: rect.width * width / bounds.width * .42,
          };
        }).filter(cloud => cloud.radius > 0);
        for (let y = 0; y < height; y += 26) {
          for (let x = 0; x < width; x += 26) {
            let density = 0;
            for (const cloud of clouds) {
              const distance = Math.hypot(x - cloud.x, y - cloud.y) / cloud.radius;
              if (distance < 1) {
                density += Math.exp(-((distance / .62) ** 2) / 2) * Math.min(1, (1 - distance) * 5);
              }
            }
            if (!density) continue;
            const shimmer = Math.sin(x * .012 + time * .0016) * Math.sin(y * .015 - time * .0014);
            const pulse = Math.exp(-(((y - (time - wave) * .9) / 70) ** 2));
            const intensity = Math.max(0, (Math.min(density, 1.2) * (1 + .12 * shimmer + .6 * pulse) - .18) / .82);
            if (!intensity) continue;
            ctx.beginPath();
            ctx.arc(x, y, Math.min(maxRadius, intensity * 2.6), 0, 2 * Math.PI);
            ctx.fillStyle = `rgba(42,30,170,${.06 + intensity * .3})`;
            ctx.fill();
          }
        }
      }
    }
    function animate(time) {
      draw(time);
      frame = requestAnimationFrame(animate);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      wave = -Infinity;
      if (motion.matches) frame = requestAnimationFrame(animate);
      else draw(0);
    }
    const observer = new ResizeObserver(() => { if (!motion.matches) draw(0); });
    observer.observe(element);
    motion.addEventListener('change', refresh);
    scene.addEventListener('click', excite);
    scene.addEventListener('keydown', excite);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', refresh);
      scene.removeEventListener('click', excite);
      scene.removeEventListener('keydown', excite);
    };
  }, [cloudSelector, width, height, maxRadius]);
  return <canvas
    ref={canvas} aria-hidden="true" width={width} height={height}
    className={names('motion-cloud-lights', className)} style={style}
  />;
}
