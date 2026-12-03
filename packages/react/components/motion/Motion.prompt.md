Reveal and Stagger: entrances, ambient loops and hover feedback from `tokens/motion.css` on any element.

```jsx
<Reveal as="h2" variant="rise">Data First</Reveal>
<Reveal variant="pop" loop="pulse" order={3}>IA</Reveal>
<Reveal variant="none" hover="lift" className="card">Saídas confiáveis</Reveal>
<div style={{ display: 'flex', gap: 'var(--space-2)' }}>
  <Stagger variant="rise" from={1}><Card>Fontes</Card><Card>Integração</Card><Card>Modelo</Card></Stagger>
</div>
```

- `variant`: rise (default) | fade | left | right | pop | grow-x | grow-y | draw | none. `draw` needs `pathLength="1"` on the svg path.
- `order`: place in the stagger; each step waits `--motion-stagger` (90ms). `scene`: sub-scene 1–12 of the enclosing `MotionStage`.
- `loop`: pulse | pulse-primary | float | march | blink. With an entrance it combines only with `pop` (float, pulse, pulse-primary); otherwise use `variant="none"`.
- `hover`: lift | tint. At most one or two loops per view, on the element that carries the message.
- `Stagger` clones its children instead of wrapping them; each child must accept `className` and `style`.
- Motion is short eases without bounce and is switched off under `prefers-reduced-motion`.

Use `<DotField />` inside a positioned container for a decorative background.
Set its color with the CSS `color` property and layer content above it. Two
offset grids drift while their dots grow and shrink out of phase. The field
is static in print and when reduced motion is requested. Standalone HTML can
use `<span class="motion-dot-field" aria-hidden="true"></span>` with the same tokens.

The two drifting layers each paint a gradient cloud and a dot group. Set
`--beast-dot-max-radius` on the field to enlarge the 3px pulse peak, and
`--beast-dot-cloud-first` and `--beast-dot-cloud-second` to change the cloud colors.
Each layer keeps its cloud and dots together as it moves. Print and reduced
motion show the same composition without drift or pulses.

Use `<DotField variant="organic" />` for irregular groups of drifting lights.
The organized variant remains the default. In standalone HTML add
`motion-dot-field-organic` alongside `motion-dot-field`. Both variants use
the same finite cloud mask and respect reduced motion and print.

Add `interactionWave` to the React organic variant for a traveling pulse on
clicks and keydowns that reach the field's parent. Keyboard input must bubble
through that parent. The decorative field itself never receives pointer input.

For the canvas effect from the closing slide use
`<CloudLights cloudSelector=".closing-cloud" />` inside the positioned scene.
The selector matches cloud elements within that scene. Their live geometry
drives the density and radius of the lights. Keep the scene mounted only while
in use. Clicks and keydowns within it launch the vertical wave.
