# Proposta: Multi-tenancy (Marketplace multi-lojista)

> Estado: proposta para discussão — nada aqui está implementado.
> Objetivo: transformar a MoiaxCusas de "uma loja" em "uma plataforma onde várias lojas/vendedores independentes vendem", mantendo um catálogo de produtos e categorias partilhado entre todos.

---

## 1. O que está a ser pedido

- Além da conta de cliente atual, um link **"Vender"** onde qualquer pessoa cria uma conta de vendedor.
- Criar conta de vendedor implica criar uma **empresa** — pode ser fictícia/qualquer nome para quem é independente; para lojas reais os dados devem ser verdadeiros, mas o preenchimento continua **opcional/não verificado** (mesmo espírito do sistema de faturação atual, que não é certificado pela AT).
- **Produtos e categorias são globais**: qualquer lojista pode reutilizar um produto/categoria que já existe (vem "limpo", sem stock/preço) ou criar um novo (que passa a estar disponível para todos usarem também).
- **Tudo o resto é uma instância única por conta** (stock, preço, variantes, encomendas, cupões, envios, newsletter, etc.).
- Pergunta central: **1 base de dados ou N bases de dados** (uma por tenant)? Dado que o catálogo é partilhado, qual é viável?

---

## 2. Decisão arquitetural: 1 BD partilhada, com `tenant_id`

**Recomendação: manter uma única base de dados Postgres, schema único, com uma coluna discriminadora `tenant_id` nas tabelas que precisam de isolamento.** Não usar BD-por-tenant nem schema-por-tenant.

### Porquê

O argumento de fundo não é uma limitação técnica do Postgres — é que **o domínio tem dados globais e dados por-tenant que precisam de participar das mesmas transações e queries**: uma `ProductListing` referencia um `Product` por FK, um `JOIN` entre "o que a loja vende" e "o que o produto é" acontece em quase todo o pedido à API. Uma BD física separada por tenant fragmenta exatamente essa relação, forçando o catálogo a viver numa 3ª BD partilhada de qualquer forma (o que já é, na prática, admitir que "1 BD partilhada" é necessária) — a limitação de o Postgres não fazer `JOIN` cross-database é só o sintoma mais visível disso, não a razão principal.

| | 1 BD partilhada (`tenant_id`) | N BDs (uma por tenant) |
|---|---|---|
| Catálogo partilhado (produtos/categorias) | Natural — é só mais uma tabela sem `tenant_id`, com `JOIN`/FK normais, na mesma transação | **Problema real**: o catálogo teria de viver numa 3ª BD partilhada à parte (voltando, na prática, a ter uma BD partilhada) ou ser duplicado e sincronizado em cada BD de tenant — complexidade e risco de inconsistência sem benefício |
| Operação (backup, migrações Flyway, monitorização) | 1 BD para gerir — mesma operação de hoje | N BDs para gerir, N históricos de migração a manter sincronizados |
| Escala | Postgres lida bem com dezenas de milhões de linhas com um índice em `tenant_id`; só se torna um problema a uma escala muito maior do que esta plataforma tem hoje | Escala melhor por tenant individualmente, mas é overkill aqui |
| Isolamento de dados | Lógico (depende de filtrar sempre por `tenant_id`) — mitigável, ver secção 6 | Físico e forte — mas não é um requisito aqui (não há exigência legal/compliance a isolar fisicamente um lojista dos outros) |
| Custo de mudar de plano depois | Mais fácil migrar de "1 BD" para "N BDs" mais tarde, tenant a tenant, se algum cliente grande vier a exigir isolamento físico | Difícil voltar atrás; e mais difícil ainda introduzir o catálogo partilhado depois de já estar fragmentado |
| Consistência com o resto do projeto | Mesma filosofia usada em tudo (faturação interna, email, entregas): sistema simples agora, evoluir depois se for preciso | Salto de infraestrutura desproporcional ao estado atual (1 `docker-compose`, 1 Postgres) |

O único motivo forte para preferir N BDs seria isolamento físico obrigatório por lojista (ex.: exigência contratual/legal de um cliente enterprise) — não é o caso aqui, e mesmo que viesse a ser, dá para isolar **um** tenant específico nesse dia sem reescrever a arquitetura toda.

**Trade-off a assumir conscientemente**: numa BD partilhada, um filtro `tenant_id` esquecido num query é uma fuga de dados entre lojas. A secção 6 propõe como mitigar isto tecnicamente, não só "ter cuidado".

---

## 3. Atores e papéis

Hoje `User.role` é `CUSTOMER` ou `ADMIN`. Passa a:

```
UserRole { CUSTOMER, SELLER, ADMIN }
```

- **CUSTOMER** — compra em qualquer loja da plataforma. Sem alterações de fundo.
- **SELLER** — dono de uma loja (`Tenant`). Só vê e gere os seus próprios produtos/encomendas/cupões/envios/newsletter. Equivalente ao que hoje é "o admin", mas isolado ao seu tenant.
- **ADMIN** — administrador da **plataforma** MoiaxCusas (a equipa dona do marketplace). Vê tudo, todos os tenants, resolve disputas, gere o catálogo global ao nível de moderação (ex.: apagar um produto duplicado/abusivo).

Para já, **1 utilizador = 1 loja** (dono único). Fica documentado como extensão futura (Nível 3) suportar múltiplos funcionários por loja com papéis diferentes, via uma tabela de associação `tenant_members` — não é preciso para o MVP.

Um `CUSTOMER` existente pode tornar-se `SELLER` sem criar uma conta nova: o mesmo email/password passa a ter `role = SELLER` e um `tenant_id`, tal como acontece hoje com o registo normal — só que o formulário de "Vender" pede também os dados da empresa.

---

## 4. Modelo de dados: o que é global vs. o que é por tenant

### 4.1 `Tenant` (nova entidade — "a loja")

```
Tenant
  id
  ownerUserId        -> User (dono)
  slug                -- usado na storefront: /loja/{slug}
  displayName          -- nome da loja/marca, o que aparece ao cliente
  accountType          -- INDIVIDUAL | COMPANY
  legalName   (nullable) -- razão social — opcional mesmo para empresas reais
  taxId       (nullable) -- NIF da empresa — opcional, não verificado
  address     (nullable)
  status                -- ACTIVE | SUSPENDED
  createdAt
```

Nada disto é verificado automaticamente (sem chamada à AT/Finanças) — mesma filosofia do `app.invoice.company-*` atual, só que passa a ser um dado por loja em vez de configuração global fixa. Fica registado como um risco consciente (secção 8).

### 4.2 Catálogo global — fica **sem** `tenant_id`

- **`Category`** — já não tem nenhum campo específico de loja hoje (nome, slug, hierarquia). **Não precisa de nenhuma alteração de schema.** Só muda a permissão: em vez de só `ADMIN` poder criar categorias, qualquer `SELLER` também pode (com verificação de nome duplicado, case-insensitive, para não gerar "Eletrónica" e "eletrónica" como duas categorias).
- **`Product`** passa a ser **só a identidade do catálogo**: nome, descrição "de fábrica", categoria, imagens de referência. **Deixa de ter `price`, `stock`, `status`, `featured`** — esses campos são por loja.

```
Product (global, sem tenant_id)
  id
  name
  description   (nullable — descrição genérica/de fábrica, opcional)
  category
  images        (imagens de referência partilhadas, opcionais)
  status         -- ACTIVE | PENDING_REVIEW | SUSPENDED
  createdAt
```

`status` existe para moderação do catálogo (ver secção 10), mas **não bloqueia quem o criou**: um `Product` novo entra logo `PENDING_REVIEW`, e o `ProductListing` do vendedor que o criou fica `ACTIVE` desde o primeiro minuto — ele já pode vender. `PENDING_REVIEW` só significa "ainda não confirmado pela plataforma como entrada de catálogo de confiança para outros reutilizarem" (ex.: não aparece já sugerido em autocomplete a outros vendedores até um `ADMIN` validar ou o sistema o promover automaticamente ao fim de X vendas/dias sem denúncias). Bloquear a venda até revisão manual seria má UX de onboarding — nem a Amazon nem o Mercado Livre fazem isso.

### 4.3 Oferta de cada loja — nova entidade, **com** `tenant_id`

```
ProductListing (por tenant)
  id
  tenantId
  productId          -> Product (o catálogo global)
  price
  stock
  status              -- ACTIVE | INACTIVE
  featured
  descriptionOverride (nullable — a loja pode escrever a sua própria descrição)
  imagesOverride      (nullable — a loja pode ter fotos próprias do produto)
  createdAt
```

`ProductVariant` passa a pendurar-se em `ProductListing` (não em `Product`), porque variante+stock+preço são sempre da loja, nunca do catálogo.

Isto responde exatamente ao pedido: **"vem limpo sem stock nem preço"** — um lojista escolhe um `Product` do catálogo global e cria o seu `ProductListing` a zeros; outro lojista pode escolher o mesmo `Product` e ter o seu próprio stock/preço completamente independente. Se ninguém tiver esse produto do catálogo ainda, o lojista cria um `Product` novo (que passa a ficar disponível para outros reutilizarem também) e o seu `ProductListing` ao mesmo tempo.

> Nota sobre o nome do ficheiro/entidades: isto é o mesmo padrão que a Amazon ("catálogo" vs. "oferta/vendedor") ou o Mercado Livre usam — não é uma invenção de raiz, é um problema já bem resolvido noutros marketplaces.

### 4.4 Tudo o resto — passa a ter `tenant_id` (direto ou por herança da relação)

| Entidade | Como fica tenant-scoped |
|---|---|
| `Order` / `OrderItem` | `Order.tenantId` direto. Ver decisão importante na secção 5. |
| `Payment`, `Shipment`, `OrderStatusHistory`, `ReturnRequest` | Já são 1:1 (ou 1:N) com `Order` — herdam o isolamento automaticamente, sem precisar de coluna própria. |
| `Coupon` | `tenant_id` direto — cada loja gere os seus próprios cupões. |
| `Review` | Passa a referenciar `ProductListing` em vez de `Product` (a avaliação é sobre comprar aquele produto **daquela loja**) — tenant-scoped indiretamente. |
| `WishlistItem`, `StockNotification` | Passam a referenciar `ProductListing` em vez de `Product` — o utilizador está a pedir para ser avisado sobre o stock/preço **de uma loja específica**, não do catálogo em abstrato. |
| `NewsletterSubscriber`, `NewsletterCampaign` | `tenant_id` **nullable**: `NULL` = subscrição à newsletter da MoiaxCusas (a plataforma); preenchido = subscrição à newsletter de uma loja específica. Permite as duas coisas coexistirem na mesma tabela. |
| `Address` | Fica **sem** `tenant_id` — é do cliente, não da loja, e um cliente usa a mesma morada para comprar em lojas diferentes. |
| `User` (wishlist, reviews, encomendas do cliente) | Sem `tenant_id` — o cliente é sempre da plataforma inteira, não de uma loja. |

---

## 5. Decisão importante: carrinho/checkout multi-loja

Se um cliente tiver no carrinho produtos de 2 lojas diferentes, o que acontece no checkout?

**Recomendação: dividir automaticamente em 1 `Order` por loja no momento do checkout** (mesmo padrão que Amazon/Etsy/Mercado Livre usam). Um "carrinho" pode ter itens de várias lojas, mas ao confirmar a compra isso gera N encomendas independentes — uma por `tenant_id` presente no carrinho — cada uma com o seu próprio total, o seu próprio `Shipment` (já é 1:1 hoje), a sua própria fatura (cada loja fatura o que vendeu).

Isto encaixa sem fricção no que já existe: `OrderService.create()` só precisa de agrupar os itens do carrinho por `tenantId` antes do loop que já existe hoje, e tudo o resto (`Shipment`, `Invoice`, `OrderStatusHistory`) continua a funcionar exatamente como está, porque já assume "1 encomenda = 1 vendedor".

### 5.1 Pagamento e comissão da plataforma — desenhar já, implementar depois

Dividir `Order` por loja resolve o checkout, mas não resolve sozinho **o dinheiro**: se um cliente paga 130€ (80€ à Loja A + 50€ à Loja B), alguém tem de saber quanto é para cada loja e quanto fica de comissão para a MoiaxCusas. Isto não é implementável já — o projeto ainda não tem gateway de pagamento real (`Pagamento real` já está no `TASKS.md`, Backlog) — mas vale a pena desenhar o modelo agora para não ser preciso redesenhar `Order`/`Payment` outra vez quando o gateway (ex.: Stripe Connect) chegar.

```
PaymentAllocation (novo — 1 por Order dentro de um pagamento maior)
  id
  paymentId       -> Payment
  orderId         -> Order
  tenantId
  grossAmount      -- o que o cliente pagou por esta encomenda
  platformFee      -- comissão da MoiaxCusas
  sellerAmount     -- grossAmount - platformFee, o que a loja recebe
  currency
  status            -- PENDING | SETTLED | REFUNDED | PARTIALLY_REFUNDED
```

Um `Payment` (hoje já 1:1 com `Order`) passa a poder cobrir várias `Order`s de lojas diferentes feitas no mesmo checkout, com uma `PaymentAllocation` por loja a fazer a divisão. Reembolsos/estornos ficam mais simples de raciocinar porque já nascem por loja, não como um valor único a repartir manualmente depois. Isto fica como **desenho de dados no Nível 1** (schema pronto, mesmo sem uso real), com a comissão a ser efetivamente cobrada só no Nível 2, quando houver gateway.

---

## 6. Isolamento de dados numa BD partilhada

O risco real de "1 BD só" é esquecer um filtro `tenant_id` num query e uma loja ver dados de outra. Três camadas de mitigação, da mais importante para a mais avançada:

1. **`tenant_id` vem sempre do JWT, nunca de um parâmetro do pedido.** Tal como hoje o `userId` do cliente autenticado vem de `@AuthenticationPrincipal` e nunca de um campo enviado pelo browser, o `tenantId` do vendedor autenticado passa a vir do token (novo claim `tenantId` no JWT emitido no login de um `SELLER`). Um lojista nunca consegue "pedir" dados de outro tenant nem por engano.

   Para já isto chega (1 utilizador = 1 loja), mas é melhor não espalhar `jwt.getTenantId()` por todo o código: centralizar a resolução num único sítio (um `TenantContext`/resolver de request, preenchido uma vez a partir do JWT no início do pedido) faz com que, quando `tenant_members` existir (secção 9, Nível 3) e um utilizador puder pertencer a mais do que uma loja, só esse resolver precise de mudar para passar a olhar para uma associação `user → tenant` em vez do claim direto — nada mais no código muda.

2. **Hibernate `@TenantId`** — o projeto já corre em **Hibernate ORM 7** (confirmado nos logs de arranque do backend), que suporta nativamente a estratégia de multi-tenancy por discriminador: anota-se o campo `tenantId` nas entidades tenant-scoped com `@TenantId`, configura-se um `CurrentTenantIdentifierResolver` que lê o tenant do `TenantContext` do ponto 1, e o Hibernate **passa a adicionar automaticamente `WHERE tenant_id = ?` a todos os queries dessa entidade** — mesmo os que um developer escreva sem pensar nisso. Isto transforma "esquecer o filtro" de um bug silencioso em algo que só pode acontecer se explicitamente se desligar a proteção.

3. **Postgres Row-Level Security (RLS) já no Nível 1, nas tabelas financeiras** (`Order`, `Payment`/`PaymentAllocation`, `Coupon`) — não é só uma rede de segurança teórica: o backend **já tem queries nativas hoje** (`OrderRepository.findDailyRevenueSince`, usada no analytics, com `@Query(nativeQuery = true)`), que passam ao lado do `@TenantId` porque este só intercepta queries feitas através da sessão do Hibernate (HQL/Criteria), não SQL nativo nem `EntityManager.createNativeQuery`. Nas tabelas de menor risco (newsletter, wishlist, stock notifications) o RLS pode ficar para uma vaga de robustez mais tarde (Nível 3); nas tabelas com dinheiro envolvido, não vale a pena esperar.

---

## 7. Fluxo de registo de vendedor ("Vender")

- Link público `/vender` (landing simples a explicar o programa) → `/vender/registar`.
- Formulário: dados de login (nome, email, password — como o registo normal) **+** dados da loja:
  - Tipo de conta: *Pessoa independente* ou *Empresa*.
  - Nome da loja (obrigatório — pode ser fictício se for pessoa independente).
  - Dados fiscais (NIF, morada) — **sempre opcionais**, com um aviso claro: "estes dados aparecem nas tuas faturas aos clientes; para uma empresa real, usa dados verdadeiros" — sem qualquer validação automática (mesmo aviso que já existe hoje sobre a faturação não ser certificada pela AT).
- Ao submeter: cria `User(role=SELLER)` + `Tenant` numa única transação, faz login automático, e redireciona para o painel do vendedor.

---

## 8. Impacto no que já existe

Boa notícia: quase tudo o que foi construído nas últimas sessões (cupões, newsletter, entregas, faturação, analytics) já foi desenhado como "uma instância de cada coisa por loja" mesmo sem multi-tenancy existir ainda — só precisa de ganhar a coluna `tenant_id` e passar a ler o tenant do JWT em vez de assumir que só existe uma loja:

- **Faturação** — hoje `app.invoice.company-name/nif/address` vêm de `application.properties`, fixos para a app inteira. Passam a vir de `Tenant.displayName/legalName/taxId/address`. É a mudança mais direta de todas — o `InvoiceService` já gera 1 fatura por encomenda, só troca a fonte dos dados da empresa.
- **Entregas** — `Shipment` já é 1:1 com `Order`; ao `Order` ganhar `tenant_id`, o envio já fica automaticamente isolado por loja, sem tocar no `ShipmentService`.
- **Newsletter/marketing** — como descrito na secção 4.4, só precisa do `tenant_id` opcional.
- **Cupões, analytics, exportação CSV, operações em massa** — todos já filtram por parâmetros; só precisam de acrescentar `tenant_id` ao filtro.

### Frontends

- **`adminfrontweb`** passa a servir dois públicos: o `SELLER` (só vê os dados da sua loja — reaproveita praticamente todas as páginas já construídas: produtos, pedidos, cupões, newsletter, entregas) e o `ADMIN` de plataforma (vista agregada entre lojas, gestão de tenants, moderação do catálogo global). Evita construir um terceiro frontend do zero.
- **`clientfrontweb`** ganha uma página de storefront por loja (`/loja/{slug}`), e a ficha de produto do catálogo passa a poder mostrar "quem vende isto" quando mais do que uma loja tem o mesmo `Product` — isto pode ficar simples no Nível 1 (lista simples de ofertas) e evoluir para um "buy box" com comparação de preço no Nível 2.

---

## 9. Plano faseado

### Nível 1 — fundação (torna o multi-tenant possível)
- `Tenant`, `UserRole.SELLER`, `tenantId` no JWT, `TenantContext` centralizado.
- Split `Product` → catálogo global (com `status` de moderação) + `ProductListing` por loja (com migração dos dados existentes: a loja atual vira o primeiro `Tenant`, todos os produtos atuais ganham um `ProductListing`).
- `tenant_id` em `Order`, `Coupon`, `NewsletterSubscriber/Campaign` (nullable), `Shipment`/etc. herdado via `Order`.
- Hibernate `@TenantId` + resolver a partir do `TenantContext`.
- RLS no Postgres em `Order`, `Payment`, `Coupon` (defesa em profundidade nas tabelas financeiras, ver secção 6).
- Desenho de `PaymentAllocation` (schema pronto, sem uso real ainda — ver secção 5.1).
- Fluxo `/vender` de registo.
- `adminfrontweb` a filtrar por tenant para `SELLER`; vista de plataforma para `ADMIN`.

### Nível 2 — experiência de marketplace real
- Storefront pública por loja (`/loja/{slug}`).
- Comparação de ofertas na ficha de produto do catálogo ("3 lojas vendem isto, a partir de X€").
- Checkout multi-loja com split automático em N encomendas.
- Comissão da plataforma efetivamente cobrada (a MoiaxCusas fica com X% de cada venda, via `PaymentAllocation` já desenhado no Nível 1) — depende de haver gateway de pagamento real (backlog).
- Newsletter/branding próprios por loja.

### Nível 3 — maturidade e confiança
- Verificação opcional de NIF de empresas reais (API das Finanças, se/quando fizer sentido).
- Sistema de reputação/avaliação de lojas (separado da avaliação de produtos).
- Múltiplos funcionários por loja (`tenant_members`) — é quando o `TenantContext` do Nível 1 passa a resolver por associação em vez de claim direto.
- Row-Level Security no Postgres alargado às restantes tabelas tenant-scoped (newsletter, wishlist, stock notifications) — já cobrimos as financeiras no Nível 1.
- Fluxo de disputas/resolução entre cliente e loja, mediado pela plataforma.

---

## 10. Riscos a assumir conscientemente

- **Dados de empresa não verificados** — alguém pode registar uma "empresa" fictícia e emitir faturas com dados falsos. É uma extensão direta do que já existe hoje (faturação interna não certificada), mas o risco cresce quando há várias entidades a fazê-lo, não só a própria MoiaxCusas. Vale a pena, no mínimo, mostrar um aviso claro no registo e considerar KYC no Nível 3 antes de aceitar pagamentos reais.
- **Fuga de dados entre tenants** — mitigado tecnicamente na secção 6, mas nunca é zero; requer disciplina em testes (um teste de integração por entidade tenant-scoped a confirmar que o tenant A nunca vê dados do tenant B é um bom investimento no Nível 1).
- **Catálogo partilhado pode ficar poluído** — nomes de produtos duplicados/mal escritos por lojistas diferentes. Mitigado desde o Nível 1 pelo `Product.status` (secção 4.2): entradas novas ficam `PENDING_REVIEW` para efeitos de moderação/reutilização por outros, sem bloquear quem as criou de vender já.

---

## 11. Resumo

- **1 base de dados, schema partilhado, `tenant_id` como discriminador** — é viável e é a escolha certa aqui, não porque o Postgres tenha alguma limitação, mas porque o catálogo global e os dados por-loja precisam de participar das mesmas transações e queries (FKs, `JOIN`s) o tempo todo.
- `Category` fica exatamente como está. `Product` divide-se em catálogo global (sem `tenant_id`, com `status` de moderação) + `ProductListing` por loja (com `tenant_id`, preço, stock, variantes).
- Tudo o resto (encomendas, cupões, envios, faturação, newsletter, avaliações, wishlist) ganha isolamento por tenant, na maior parte dos casos só acrescentando uma coluna — a arquitetura dos sistemas já construídos (entregas, marketing, faturação) já estava desenhada de forma compatível com isto sem se saber.
- O maior risco técnico (fuga de dados entre lojas) tem três camadas de mitigação desde o Nível 1: `tenant_id` sempre vindo do JWT, Hibernate `@TenantId` a filtrar automaticamente, e RLS nas tabelas financeiras para cobrir os casos (já existentes no código) em que uma query nativa passa ao lado do Hibernate.
- O modelo de pagamento/comissão (`PaymentAllocation`) fica desenhado já no Nível 1, mesmo sem gateway real, para o checkout multi-loja não ter de ser redesenhado quando o pagamento real chegar.
