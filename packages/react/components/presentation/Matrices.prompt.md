# Comparações e indicadores

Use `StateComparison` quando o mesmo critério puder ser lido nas duas situações.
Use `HorizonMetrics` para três períodos comparáveis. Informe a unidade no rótulo
da linha e mantenha os valores na mesma ordem dos períodos. Formate os valores
antes de passá-los ao componente. Não há soma ou extrapolação automática.

Carregue `styles.css` e use os componentes do bundle ou importe-os de
`./Matrices.jsx`. Passe um título em `caption`, uma descrição da primeira coluna
em `rowHeader` e um texto em `missing` para lacunas representadas por `null` ou
`undefined`. Zero permanece visível. Use IDs estáveis e únicos. Uma coleção vazia
omite a tabela. Envolva a tabela em `Reveal` se a apresentação tiver entrada animada.

Veja os dois exemplos de uso no [cartão de matrizes](../../../design-system/guidelines/matrices.html).
