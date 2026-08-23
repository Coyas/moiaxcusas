# MoiaxCusas — Task Board

> Formato Kanban: **A Fazer** → **Recomendado** → **Backlog**
> Mover itens entre colunas conforme avançam. Concluídos podem ser marcados com ✅ e arquivados no final do ficheiro.
> Plano de arquitetura e deployment em produção (Vercel + AWS): ver [`ecommerceStore.md`](./ecommerceStore.md).

---

## 🔴 A Fazer

_Necessário antes de considerar a plataforma funcional para utilizadores reais._

### Lançamento em produção

- [x] **Faturação** — sistema interno simples: fatura-recibo em PDF gerada automaticamente ao confirmar a encomenda, numeração sequencial, IVA 23%, NIF opcional do cliente. Não certificado pela AT — substituir por InvoiceXpress/Moloni/faturação eletrónica quando houver conta.

### Qualidade & Robustez

- [x] **Páginas de erro** — `not-found.tsx` e `error.tsx` criados nos dois frontends
- [x] **Validação de stock no checkout** — decremento atómico de stock (`UPDATE ... WHERE stock >= :qty`) no `ProductRepository`/`OrderService`, evita overselling em concorrência; erro claro "Stock insuficiente" quando falha
- [x] **Testes do backend** — testes unitários (services) e de integração (Auth, Products, Orders) com Testcontainers/MockMvc; 23 testes a passar
- [x] **Rate limiting no login** — `LoginRateLimiter` em memória, 5 tentativas/minuto por IP, `POST /api/auth/login` protegido (429 ao exceder)

### Produção

- [x] **Mudar `REFRESH_MS` de 5 s → 30 s** — `clientfrontweb/app/conta/layout.tsx` e `adminfrontweb/app/dashboard/layout.tsx`

### Storefront (cliente)

- [x] **Rating médio nos cards de produto** — média/contagem calculadas em bulk no backend (`ProductResponse.avgRating/reviewCount`) e mostradas com estrelas no `ProductCard`
- [x] **Ordenação da listagem de produtos** — dropdown (mais recente, preço asc/desc, nome A-Z) usa o `sort` do `Pageable` já suportado pelo Spring Data
- [x] **Filtro de preço** — inputs min/max na sidebar de `/produtos`, via `Specification` no `ProductRepository`
- [x] **Histórico de estados da encomenda** — nova tabela `order_status_history` (migração V5), gravada a cada `updateStatus`; timeline visual em `/conta/pedidos/[id]`
- [x] **Aviso de expiração de sessão** — `ContaLayout` distingue "sem token" de "token expirado" e redireciona para `/auth/entrar?expired=1` com aviso
- [x] **Stock visível no produto** — já existia na página de detalhe ("Em stock" / "Apenas X unidades" / "Esgotado")

### Admin

- [x] **Filtrar encomendas por estado** — dropdown na listagem `/dashboard/pedidos`, filtro `status` passado ao `GET /api/admin/orders`
- [x] **Pesquisa de produtos no admin** — campo de pesquisa por nome em `/dashboard/produtos` (usa `GET /api/products/search`)
- [x] **Paginação na lista de utilizadores** — já estava implementada em `/dashboard/utilizadores`
- [x] **Confirmações com modal** — `ConfirmButton` (React, não bloqueante) substitui `confirm()` nativo em `deleteProduct`, `deleteCategory` (admin) e `deleteAddress` (cliente)

### Backend

- [x] **Endpoint de reviews por utilizador** — `GET /api/users/{id}/reviews`
- [x] **Validar unicidade de review** — check a nível de aplicação (já existia) + constraint `UNIQUE(user_id, product_id)` na BD (migração V5) para cobrir condições de corrida

### Funcionalidades de utilizador

- [x] **Lista de desejos (wishlist)** — `wishlist_items` (V6), endpoints em `/api/users/{id}/wishlist`, botão "Guardar para depois" na ficha do produto e página `/conta/wishlist`
- [x] **Comparação de produtos** — seleção até 3 produtos via `CompareProvider` (localStorage), barra flutuante e página `/produtos/comparar`
- [x] **Moderação de reviews** — coluna `approved` (V6, default `false` para novas reviews); listagem pública e rating filtram por aprovadas; fila `/dashboard/reviews` no admin com aprovar/rejeitar
- [x] **Notificações por email** — sistema interno simples (`LoggingEmailService`, regista a mensagem em vez de enviar por SMTP, que o projeto ainda não tem configurado): confirmação ao criar encomenda, aviso em SHIPPED/DELIVERED
- [x] **Sistema de entregas — Nível 1** — entidade `Shipment` própria (V12, substitui o antigo `trackingNumber`/`carrier` solto na encomenda), fila "Por despachar"/"Envios em curso" em `/dashboard/entregas`, despacho com escolha de transportadora (MANUAL/CTT/UBER_DIRECT) que avança a encomenda para SHIPPED, progressão de estado (em trânsito/entregue/falhou) com cascata automática para DELIVERED
- [x] **Sistema de marketing — Nível 1** — newsletter (subscrição pública + campanhas no admin, com opção de anexar cupão), lembrete de carrinho abandonado (job agendado), aviso de "voltou ao stock", aviso de descida de preço na wishlist
- [x] **Fluxo de devoluções** — `return_requests` (V6): cliente pede devolução em encomendas entregues, admin aprova (→ estado REFUNDED) ou rejeita em `/dashboard/devolucoes`

### Funcionalidades de admin

- [x] **Analytics com gráficos** — `/dashboard/analytics`: receita por dia (gráfico de área com tooltip), produtos mais vendidos, KPIs, filtro 7/30/90 dias (SVG nativo, sem dependência extra)
- [x] **Operações em massa** — seleção de produtos em `/dashboard/produtos` com mudança de estado/categoria em lote (`POST /api/products/bulk-update`)
- [x] **Exportar encomendas** — botão "Exportar CSV" em `/dashboard/pedidos` (`GET /api/admin/orders/export`, respeita o filtro de estado)
- [x] **Gestão de banners/destaques** — flag `featured` no produto (V7), toggle ⭐ na lista de produtos, secção "Em destaque" da homepage usa `GET /api/products/featured` (com fallback para os mais recentes se nada estiver marcado)

### Produto

- [x] **Variantes de produto** — tabela `product_variants` (V9, nome + preço opcional + stock próprios), gestão no admin (`/dashboard/produtos/{id}`), seletor na ficha do produto e no carrinho/checkout; decremento de stock e preço usam a variante quando escolhida
- [x] **Códigos de desconto / cupões** — `coupons` (V8): percentagem ou valor fixo, usos máximos, validade; aplicação no checkout com preview antes de confirmar; gestão em `/dashboard/cupoes`
- [x] **SEO** — `generateMetadata` na ficha do produto (título, descrição, Open Graph/Twitter card) e na listagem (título por categoria/pesquisa); `metadataBase` configurado no layout raiz

### Plataforma

- [x] **Modo escuro** — toggle no `clientfrontweb` (Header), preferência guardada em localStorage + deteção do tema do sistema, sem flash no primeiro carregamento; classe `.dark` remapeia as variáveis CSS e as cores base do Tailwind usadas pelos componentes
- [x] **Multi-idioma** — toggle PT/EN no `clientfrontweb` (cookie `locale`, lido no servidor, sem segmento de rota para não arriscar quebrar os ~30 links absolutos já existentes). Cobre o essencial partilhado por todo o site — cabeçalho, rodapé e homepage; as restantes páginas (produtos, conta, checkout) continuam só em português e podem ser estendidas ao dicionário em `lib/i18n.ts` conforme necessário
- [x] **API documentada** — SpringDoc OpenAPI em `/swagger-ui/index.html` (`/v3/api-docs`), com esquema JWT bearer para testar endpoints autenticados diretamente na UI

---

## 🟡 Recomendado

_Melhora significativamente a experiência; implementar na próxima iteração. Nenhum destes precisa de conta externa nova._

- [ ] **Entregas — Nível 2** — múltiplos "providers" simulados (CTT, Uber Direct) que geram nºs de rastreio fake e simulam a progressão de estado via job agendado, para testar o fluxo completo sem custos nem contas
- [ ] **Marketing — Nível 2** — banners promocionais dedicados na homepage, códigos de referência/afiliados, sugestões de cross-sell na ficha do produto/carrinho
- [ ] **Pesquisa melhorada** — full-text search com filtros combinados (categoria + preço + avaliação), a substituir o `LIKE` simples atual
- [ ] **CI automatizado** — pipeline (GitHub Actions) a correr a suite Gradle e os builds Next.js em cada PR, sem depender de correr tudo manualmente
- [ ] **Robustez de autenticação** — refresh token / renovação do JWT (hoje expira sem renovação); avaliar 2FA opcional para admin

---

## 🔵 Backlog

_Bom ter no futuro; implementar quando a base estiver estável. Estes precisam de conta(s) externa(s)._

- [ ] **Pagamento real** — integrar gateway de pagamento (Stripe para cartão; Multibanco/MB Way via SIBS ou suporte Stripe para o mercado português). Lacuna mais crítica: hoje o `Payment` fica sempre `PENDING`, não há nada a confirmá-lo
- [ ] **Entregas — Nível 3** — `CttShippingProvider` / `UberDirectShippingProvider` reais, a chamar as APIs verdadeiras (API keys, webhooks de atualização de estado)
- [ ] **Marketing — Nível 3** — SMTP real (Resend/SendGrid) a substituir o `LoggingEmailService`; Google Analytics/Meta Pixel; SMS/WhatsApp para notificações

---

## ✅ Concluído

_Itens finalizados e em produção._

- ✅ Autenticação JWT com Spring Security (login, registo, `/api/auth/me`)
- ✅ CRUD de produtos com upload de imagens (resize + WebP via Sharp)
- ✅ CRUD de categorias no admin
- ✅ Gestão de encomendas com atualização de estado no admin
- ✅ Checkout com seleção de morada e método de pagamento
- ✅ Sistema de reviews por produto
- ✅ Conta do cliente com sidebar: encomendas, moradas, perfil, alterar password
- ✅ Dashboard admin com KPIs, alertas de stock baixo e encomendas recentes
- ✅ Auto-refresh de dados a cada 5 s (configurável)
- ✅ Proteção de rotas com proxy (Next.js 16)
- ✅ Pesquisa de produtos por nome
- ✅ Filtragem por categoria com sidebar na listagem
- ✅ Paginação em produtos, encomendas e pesquisa
- ✅ Imagens de seed copiadas para o volume Docker no arranque
- ✅ Acesso LAN com IP dinâmico (`start.sh`)
- ✅ Segurança: removido cookie `user-info` httpOnly:false, substituído por `/api/auth/me`
