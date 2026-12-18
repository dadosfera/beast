# Timers de apresentação

Use um relógio por apresentação. A duração do slide vem do roteiro escolhido. A duração total corresponde à soma das metas da visão ativa. A hora de início planejada serve apenas para mostrar o horário do roteiro.

## Dois modos para o mesmo ensaio

- **SlideTimer** é o padrão. O anel avança com o tempo usado no slide. As duas linhas mostram o tempo decorrido e o previsto para o slide e para a apresentação. `0:18 / 0:30` significa que a pessoa já usou 18 dos 30 segundos previstos. Ao ultrapassar a meta, `0:30 +0:04` indica quatro segundos de acréscimo.
- **TimerPanel** substitui o círculo quando a pessoa ativa **Configurações → Timer avançado**. Reserve espaço abaixo do palco para o painel. Ele mostra as duas barras, o intervalo previsto do slide, o saldo da apresentação e os controles **Pausar**, **Retomar** e **Zerar**.

O aviso começa em 80% da meta do slide e em 90% da meta total. O acréscimo é informado em texto assim que se completa o primeiro segundo além da meta. Ambos os componentes ficam ocultos na impressão.

## Integração com HTML

Abra `packages/design-system/guidelines/presentation-timers.html` para experimentar os dois modos. Para integrar, carregue `styles.css`, `presentation/timers.css` e `presentation/timers.js` do diretório `packages/design-system`. O JavaScript não depende de framework. Use a mesma revisão dos dois arquivos ao incorporá-los a um HTML autônomo.

```js
const { createClock, SlideTimer, TimerPanel } = window.BeastPresentationTimers;
const clock = createClock();
const compact = document.querySelector('#round');
const panel = document.querySelector('#panel');
const mode = document.querySelector('#advanced');
const renderCompact = SlideTimer(compact);
const renderPanel = TimerPanel(panel, {
  onPause: value => render(clock.setPaused(value)),
  onReset: () => render(clock.reset())
});

function render(state) {
  renderCompact(state);
  renderPanel(state);
  compact.hidden = mode.checked || !state.slide.limit;
  panel.hidden = !mode.checked;
}

mode.onchange = () => render(clock.read());
render(clock.enter({ id: 'demo', slideSeconds: 30, totalSeconds: 180, plannedStart: 32400 }));
const task = setInterval(() => render(clock.read()), 250);
// Ao desmontar o palco, chame clearInterval(task) e remova os elementos.
```

Monte os componentes uma vez em dois elementos vazios. Use uma caixa de seleção identificada como `advanced` com rótulo visível. O exemplo completo inclui navegação e controle de visibilidade.

### Navegação e tempo

- Em cada entrada, chame `enter` com o ID estável do slide, duração e total em segundos. O campo opcional `plannedStart` indica segundos desde a meia-noite no horário do roteiro. Uma troca de visão atualiza os valores planejados. Preserve o ID se o slide for o mesmo.
- Um novo ID zera apenas o contador do slide. Avançar uma cena, voltar dentro da mesma cena, abrir notas ou ocultar os timers preserva ambos os tempos. Uma página com duração zero suspende a contagem até o próximo slide cronometrado.
- `read()` consulta o tempo monotônico. O intervalo de renderização serve apenas para atualizar a tela. `read().clocks` contém os campos `id`, `label`, `elapsed` e `limit` que uma visão de notas pode consumir.
- `setPaused(true)` pausa os dois tempos. `reset()` zera ambos e preserva a pausa, a página e as metas. A hora planejada nunca altera o tempo medido.
- A aplicação controla a visibilidade e os atalhos. A convenção de teclado é **T** para mostrar ou ocultar e **R** para zerar. Preserve os atalhos nativos ao digitar e a ativação por teclado dos botões.

## Verificação

Teste o acesso direto pelo índice, a troca de visão, um slide sem meta, cenas, acréscimo, pausa, impressão e tela estreita. Mantenha o anel fora dos títulos, dos controles de mídia e das miniaturas. Ao usar a barra inferior, recalcule o espaço do palco e preserve a proporção original.

Na raiz do repositório, execute `node --test tools/integration-guards/presentation-timers.test.cjs`. Os testes de interface rodam em `tools/integration-guards` com `npm test` após instalar as dependências e o Chromium.
