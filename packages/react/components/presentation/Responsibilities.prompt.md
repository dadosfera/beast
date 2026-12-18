# Camadas de serviço e responsabilidades

Use `ServiceStack` para separar módulos visíveis de serviços de apoio. Descreva
a finalidade de cada serviço. Preencha `equivalent` somente quando houver uma
referência funcional útil e indique o critério em `equivalentLabel`.
Uma função semelhante não garante a mesma capacidade ou compatibilidade.
O componente omite camadas vazias e serviços sem equivalente continuam visíveis.

Use `PartnerRoles` para associar cada participante a um papel e a entregas concretas.
Uma lista vazia de entregas mantém o papel visível. O nome acessível do conjunto
vem de `label`. Use identificadores estáveis e únicos em cada lista.

Carregue `styles.css` e use o bundle ou importe de `./Responsibilities.jsx`.
Para revelar as camadas e os papéis em momentos distintos, envolva cada componente
em uma `Scene` da biblioteca de movimento.
Veja o [exemplo de uma oficina fictícia](../../../design-system/guidelines/responsibilities.html).
