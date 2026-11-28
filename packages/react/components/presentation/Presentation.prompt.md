# Controles e diagramas de apresentação

A [galeria interativa](../../../design-system/guidelines/presentation.html) carrega os componentes do bundle. O HTML estático também pode importar `packages/design-system/styles.css` e usar as mesmas classes.

| Elemento | Contrato |
|---|---|
| Visões com URLs | Dentro de um `nav` nomeado, passe `href` a `PresentationControl`. Marque o destino atual com `aria-current="page"`. Coloque a descrição e a indicação de padrão em `small`. A visão padrão pode diferir da atual. |
| Comandos | Use o mesmo componente sem `href`. Para alternância use `aria-pressed`. Para notas use `aria-expanded` e `aria-controls`. Ações imediatas usam um botão simples. Atalhos e dados pertencem ao aplicativo. |
| Layout da barra | `.beast-controls` contém grupos `.beast-control-group`. Em HTML, aplique `.beast-control` diretamente ao link ou botão. `data-pinned` fixa a barra ao topo do seu contêiner de rolagem. |
| Slides e passos | Use `Deck`, `Slide`, `DeckNav` e `MotionStage` da família motion. Delimite cada grupo com `Scene`. O deck controla teclado, retorno, posição, limites e replay. |
| Painel de notas | Passe o conteúdo a `PresenterNotes`. O aplicativo controla abertura, atalhos, cronômetros e zeragem. Cada relógio recebe segundos decorridos e limite opcional. |
| Timeline | `MilestoneTimeline` recebe identificadores estáveis, rótulos e seleção controlada. `current` identifica o marco atual independentemente da seleção. Setas circulam entre marcos, Home/End saltam aos extremos. |
| Coleta e processamento | `EvidenceCollector` recebe os mesmos marcos com conteúdo e um destino. As fases seguem de coleta para processamento e repouso. `autoAdvance` opcional percorre os marcos até seleção manual. Passe `active={false}` ao ocultar um slide mantido no DOM. Movimento reduzido mantém o conteúdo selecionável. |
| Entrada, setas e resultados | Coloque `StageFlow` em um `MotionStage` ou `Slide` com `scenes` igual ao número de etapas (1–12 por estágio). Cada etapa tem `id` e `content`. A partir da segunda, o conector entra antes do conteúdo. Use `fork` para saídas em paralelo e `.beast-media-grid` para seus cartões. |
| Painéis, KPIs, comparações e camadas | Componha `CardHeader`, `CardBody`, `CardFooter`, `Badge`, `Tag`, `ProgressBar` e `Checkbox` com `.beast-media-grid`. Use `Reveal` por fora de `Card` para animar o conjunto. |
| Imagens com estados e chamadas | `.beast-overlay` empilha imagem, contorno e legenda. Use `OverlaySequence` com quadros identificados e intervalo opcional. A escolha manual pausa a sequência. Movimento reduzido desliga o avanço automático. Para contornos SVG, use `.beast-contour.motion.motion-draw` com `pathLength="1"`. |
| Ambiente e ênfase | Em camada decorativa, use `.beast-highlight` para brilho, `.beast-unveil` para máscara, `.beast-scan` para varredura e `.beast-collect` para sinal de entrada. Para fluxo tracejado, flutuação, pulsação e respiração, use os laços `march`, `float`, `pulse` e `blink` de motion. |
| Listas, revisões e rodapé | `List`, `Checkbox`, `Tag`, `Icon`, `Slide.footer` e links nativos recebem os dados do consumidor. Guarde regras de visibilidade, aprovação, persistência e publicação na aplicação. |

Em React, importe os componentes de `Presentation.jsx` e `MotionStage.jsx`, ou use os exports do bundle versionado.

```jsx
<MotionStage mode="scenes" scenes={3}>
  <StageFlow label="Fluxo de dados" stages={[
    { id: 'in', content: 'Entrada' },
    { id: 'process', content: 'Processamento' },
    { id: 'out', fork: true, content: <div className="beast-media-grid"><span>Resumo</span><span>Detalhes</span></div> },
  ]} />
</MotionStage>
```
